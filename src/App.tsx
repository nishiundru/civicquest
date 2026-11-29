import { useEffect, useMemo, useRef, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { LogIn, MapPin } from 'lucide-react';
import { EvidenceModal } from './components/EvidenceModal';
import { ImpactAndBadges } from './components/ImpactAndBadges';
import { MissionBoard } from './components/MissionBoard';
import { NeighbourhoodHub } from './components/NeighbourhoodHub';
import { ProfilePage } from './components/ProfilePage';
import { TopBar } from './components/TopBar';
import { VoiceStudio } from './components/VoiceStudio';
import {
  INITIAL_CITIZEN,
  INITIAL_DRIVES,
  INITIAL_MISSIONS,
  INITIAL_WARDS,
  getCitizenLevel,
} from './data/civicData';
import { auth, googleProvider } from './firebase';
import {
  ensureCitizenDocument,
  recordMissionSubmissionInFirestore,
  resetCitizenAccountInFirestore,
  subscribeToCitizenProfile,
  subscribeToCitizenSubmissions,
  updateCitizenDrivesInFirestore,
  updateCitizenIdentityInFirestore,
  updateCitizenVoiceCountInFirestore,
  updateCitizenXpInFirestore,
} from './services/citizenStore';
import {
  ActiveSection,
  CitizenProfile,
  CollaborativeDrive,
  EvidenceSubmission,
  LanguageCode,
  Mission,
  NeighbourhoodWard,
} from './types/civic';

const STORAGE_KEY = 'civicquest_prototype_v1';
const CUSTOM_NAME_KEY_PREFIX = 'civicquest_custom_name_';

interface PersistedState {
  citizen: CitizenProfile;
  missions: Mission[];
  drives: CollaborativeDrive[];
  wards: NeighbourhoodWard[];
}

function buildWardsForCitizen(
  wards: NeighbourhoodWard[],
  citizen: Pick<CitizenProfile, 'wardId' | 'wardLabel' | 'city' | 'xp' | 'wasteKg' | 'waterLitres' | 'streakDays'>
): NeighbourhoodWard[] {
  const baseWards = wards
    .filter((w) => w.id !== 'ward-custom')
    .map((w) => ({
      ...w,
      isUserWard: w.id === citizen.wardId,
    }));

  if (citizen.wardId !== 'ward-custom') {
    return baseWards;
  }

  return [
    ...baseWards,
    {
      id: 'ward-custom',
      wardName: citizen.wardLabel,
      city: citizen.city,
      activeCitizens: 1,
      weeklyXp: citizen.xp,
      wasteDivertedKg: citizen.wasteKg,
      waterSavedLitres: citizen.waterLitres,
      avgStreakDays: citizen.streakDays,
      isUserWard: true,
    },
  ];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        citizen: INITIAL_CITIZEN,
        missions: INITIAL_MISSIONS,
        drives: INITIAL_DRIVES,
        wards: INITIAL_WARDS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const loadedCitizen = parsed.citizen ?? INITIAL_CITIZEN;
    const validLanguage: LanguageCode =
      loadedCitizen.preferredLanguage === 'hi-IN' || loadedCitizen.preferredLanguage === 'te-IN'
        ? loadedCitizen.preferredLanguage
        : 'en-IN';
    const cleanedCitizen = {
      ...loadedCitizen,
      name:
        loadedCitizen.name === 'Ananya Sharma'
          ? INITIAL_CITIZEN.name
          : loadedCitizen.name,
      preferredLanguage: validLanguage,
    };

    return {
      citizen: cleanedCitizen,
      missions: parsed.missions ?? INITIAL_MISSIONS,
      drives: parsed.drives ?? INITIAL_DRIVES,
      wards: parsed.wards ?? INITIAL_WARDS,
    };
  } catch {
    return {
      citizen: INITIAL_CITIZEN,
      missions: INITIAL_MISSIONS,
      drives: INITIAL_DRIVES,
      wards: INITIAL_WARDS,
    };
  }
}

function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Google sign-in popup was closed before completing.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Sign-in popup was blocked by your browser. Allow popups for this site and try again.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not yet authorized in Firebase Authentication settings.';
  }
  return 'Could not complete Google sign-in. Please try again.';
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activePage, setActivePage] = useState<ActiveSection>('voice');
  const [activeEvidenceMission, setActiveEvidenceMission] = useState<Mission | null>(null);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [firestoreError, setFirestoreError] = useState<Error | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  if (firestoreError) {
    throw firestoreError;
  }

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [state]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady || !authUser) return;

    let cancelled = false;
    let unsubProfile = () => {};
    let unsubSubmissions = () => {};

    async function connectCloudCitizen(user: User) {
      let preserveCustomName = false;
      try {
        preserveCustomName = localStorage.getItem(`${CUSTOM_NAME_KEY_PREFIX}${user.uid}`) === '1';
      } catch {
        preserveCustomName = false;
      }

      const authDisplayName =
        user.displayName?.trim() || user.email?.split('@')[0]?.trim() || '';
      if (!preserveCustomName && authDisplayName) {
        setState((prev) => ({
          ...prev,
          citizen: {
            ...prev.citizen,
            name: authDisplayName,
          },
        }));
      }

      try {
        await ensureCitizenDocument(user, stateRef.current.citizen, { preserveCustomName });
      } catch (err) {
        if (!cancelled) {
          setFirestoreError(err instanceof Error ? err : new Error(String(err)));
        }
        return;
      }

      if (cancelled) return;

      unsubProfile = subscribeToCitizenProfile(
        user.uid,
        (cloudProfile) => {
          setState((prev) => ({
            ...prev,
            citizen: {
              ...cloudProfile,
              submissions: prev.citizen.submissions,
            },
            drives: prev.drives.map((d) => ({
              ...d,
              joined: cloudProfile.drivesJoined.includes(d.id),
            })),
            wards: buildWardsForCitizen(prev.wards, cloudProfile),
          }));
        },
        (err) => {
          if (!cancelled) setFirestoreError(err);
        }
      );

      unsubSubmissions = subscribeToCitizenSubmissions(
        user.uid,
        (cloudSubmissions) => {
          setState((prev) => {
            const cachedPhotos = new Map(
              prev.citizen.submissions
                .filter((s) => Boolean(s.photoDataUrl))
                .map((s) => [s.id, s.photoDataUrl])
            );
            return {
              ...prev,
              citizen: {
                ...prev.citizen,
                submissions: cloudSubmissions.map((s) => ({
                  ...s,
                  photoDataUrl: cachedPhotos.get(s.id) ?? s.photoDataUrl,
                })),
              },
            };
          });
        },
        (err) => {
          if (!cancelled) setFirestoreError(err);
        }
      );
    }

    void connectCloudCitizen(authUser);

    return () => {
      cancelled = true;
      unsubProfile();
      unsubSubmissions();
    };
  }, [authReady, authUser]);

  const wardRank = useMemo(() => {
    const sorted = [...state.wards].sort((a, b) => b.weeklyXp - a.weeklyXp);
    const idx = sorted.findIndex((w) => w.id === state.citizen.wardId);
    return idx >= 0 ? idx + 1 : 2;
  }, [state.wards, state.citizen.wardId]);

  function handleCloudSyncError(err: unknown) {
    setFirestoreError(err instanceof Error ? err : new Error(String(err)));
  }

  async function handleSignIn() {
    if (authBusy) return;
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    if (authBusy) return;
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      setState({
        citizen: INITIAL_CITIZEN,
        missions: INITIAL_MISSIONS,
        drives: INITIAL_DRIVES,
        wards: INITIAL_WARDS,
      });
    } catch {
      setAuthError('Could not sign out right now. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  }

  function handleNavigate(section: ActiveSection) {
    setActivePage(section);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleGoHome() {
    handleNavigate('voice');
  }

  function handleStartVoiceQuest() {
    handleNavigate('voice');
    window.setTimeout(() => {
      document.getElementById('voice-mic-button')?.focus({ preventScroll: true });
    }, 80);
  }

  function handleSelectLanguage(lang: LanguageCode) {
    setState((prev) => ({
      ...prev,
      citizen: {
        ...prev.citizen,
        preferredLanguage: lang,
      },
    }));

    if (authUser) {
      void updateCitizenIdentityInFirestore(authUser.uid, { preferredLanguage: lang }).catch(
        handleCloudSyncError
      );
    }
  }

  function handleRecordVoiceQuery() {
    const nextCount = stateRef.current.citizen.voiceQueriesCount + 1;
    setState((prev) => ({
      ...prev,
      citizen: {
        ...prev.citizen,
        voiceQueriesCount: prev.citizen.voiceQueriesCount + 1,
      },
    }));

    if (authUser) {
      void updateCitizenVoiceCountInFirestore(authUser.uid, nextCount).catch(handleCloudSyncError);
    }
  }

  function handleVerifiedSubmission(submission: EvidenceSubmission) {
    const current = stateRef.current;
    const mission = current.missions.find((m) => m.id === submission.missionId);
    const alreadyLoggedToday = (current.citizen.dailyHistory.at(-1)?.actionsCount ?? 0) > 0;

    const updatedHistory = current.citizen.dailyHistory.map((pt, idx) =>
      idx === current.citizen.dailyHistory.length - 1
        ? {
            ...pt,
            actionsCount: pt.actionsCount + 1,
            xpEarned: pt.xpEarned + submission.xpAwarded,
          }
        : pt
    );

    const wasteDelta = mission?.impactMetric.type === 'waste_kg' ? mission.impactMetric.value : 0;
    const waterDelta =
      mission?.impactMetric.type === 'water_litres' ? mission.impactMetric.value : 0;
    const publicDelta =
      mission?.impactMetric.type === 'public_sqm' ? mission.impactMetric.value : 0;
    const energyDelta =
      mission?.impactMetric.type === 'energy_kwh' ? mission.impactMetric.value : 0;

    const completedSet = new Set(current.citizen.completedMissionIds);
    completedSet.add(submission.missionId);

    const nextStats = {
      xp: current.citizen.xp + submission.xpAwarded,
      streakDays: alreadyLoggedToday
        ? current.citizen.streakDays
        : current.citizen.streakDays + 1,
      missionsCompleted: current.citizen.missionsCompleted + 1,
      wasteKg: Number((current.citizen.wasteKg + wasteDelta).toFixed(1)),
      waterLitres: current.citizen.waterLitres + waterDelta,
      publicSqm: current.citizen.publicSqm + publicDelta,
      energyKwh: Number((current.citizen.energyKwh + energyDelta).toFixed(1)),
      completedMissionIds: Array.from(completedSet),
      dailyHistory: updatedHistory,
    };

    setState((prev) => ({
      ...prev,
      citizen: {
        ...prev.citizen,
        ...nextStats,
        submissions: [submission, ...prev.citizen.submissions],
      },
      missions: prev.missions.map((m) =>
        m.id === submission.missionId ? { ...m, completedCount: m.completedCount + 1 } : m
      ),
      wards: prev.wards.map((w) =>
        w.id === prev.citizen.wardId
          ? {
              ...w,
              weeklyXp: w.weeklyXp + submission.xpAwarded,
              wasteDivertedKg: Number((w.wasteDivertedKg + wasteDelta).toFixed(1)),
              waterSavedLitres: w.waterSavedLitres + waterDelta,
            }
          : w
      ),
    }));

    if (authUser) {
      void recordMissionSubmissionInFirestore(authUser.uid, submission, nextStats).catch(
        handleCloudSyncError
      );
    }
  }

  function handleToggleJoinDrive(driveId: string) {
    const current = stateRef.current;
    const targetDrive = current.drives.find((d) => d.id === driveId);
    if (!targetDrive) return;
    const nextJoined = !targetDrive.joined;

    const drivesJoinedSet = new Set(current.citizen.drivesJoined);
    if (nextJoined) {
      drivesJoinedSet.add(driveId);
    } else {
      drivesJoinedSet.delete(driveId);
    }
    const nextDrivesJoined = Array.from(drivesJoinedSet);

    setState((prev) => ({
      ...prev,
      drives: prev.drives.map((d) =>
        d.id === driveId
          ? {
              ...d,
              joined: nextJoined,
              participants: Math.max(1, d.participants + (nextJoined ? 1 : -1)),
            }
          : d
      ),
      citizen: {
        ...prev.citizen,
        drivesJoined: nextDrivesJoined,
      },
    }));

    if (authUser) {
      void updateCitizenDrivesInFirestore(authUser.uid, nextDrivesJoined).catch(
        handleCloudSyncError
      );
    }
  }

  function handleContributeDrive(driveId: string) {
    const current = stateRef.current;
    const drive = current.drives.find((d) => d.id === driveId);
    if (!drive) return;
    const increment = drive.category === 'water' ? 40 : drive.category === 'public_space' ? 12 : 1;
    const bonusXp = 45;
    const nextXp = current.citizen.xp + bonusXp;

    setState((prev) => ({
      ...prev,
      drives: prev.drives.map((d) =>
        d.id === driveId
          ? {
              ...d,
              currentProgress: Math.min(d.targetGoal, d.currentProgress + increment),
            }
          : d
      ),
      citizen: {
        ...prev.citizen,
        xp: prev.citizen.xp + bonusXp,
      },
      wards: prev.wards.map((w) =>
        w.id === prev.citizen.wardId ? { ...w, weeklyXp: w.weeklyXp + bonusXp } : w
      ),
    }));

    if (authUser) {
      void updateCitizenXpInFirestore(authUser.uid, nextXp).catch(handleCloudSyncError);
    }
  }

  function handleSaveProfile(updates: {
    name: string;
    wardId: string;
    wardLabel: string;
    city: string;
    preferredLanguage: LanguageCode;
  }) {
    setState((prev) => {
      const nextCitizen = {
        ...prev.citizen,
        name: updates.name,
        wardId: updates.wardId,
        wardLabel: updates.wardLabel,
        city: updates.city,
        preferredLanguage: updates.preferredLanguage,
      };
      return {
        ...prev,
        citizen: nextCitizen,
        wards: buildWardsForCitizen(prev.wards, nextCitizen),
      };
    });

    if (authUser) {
      try {
        const authDisplayName =
          authUser.displayName?.trim() || authUser.email?.split('@')[0]?.trim() || '';
        if (updates.name.trim() && updates.name.trim() !== authDisplayName) {
          localStorage.setItem(`${CUSTOM_NAME_KEY_PREFIX}${authUser.uid}`, '1');
        } else {
          localStorage.removeItem(`${CUSTOM_NAME_KEY_PREFIX}${authUser.uid}`);
        }
      } catch {
        // Ignore storage errors
      }
      void updateCitizenIdentityInFirestore(authUser.uid, updates).catch(handleCloudSyncError);
    }
  }

  function handleResetPrototype() {
    localStorage.removeItem(STORAGE_KEY);
    if (authUser) {
      try {
        localStorage.removeItem(`${CUSTOM_NAME_KEY_PREFIX}${authUser.uid}`);
      } catch {
        // Ignore storage errors
      }
    }
    setState({
      citizen: INITIAL_CITIZEN,
      missions: INITIAL_MISSIONS,
      drives: INITIAL_DRIVES,
      wards: INITIAL_WARDS,
    });

    if (authUser) {
      void resetCitizenAccountInFirestore(authUser.uid).catch(handleCloudSyncError);
    }
  }

  const authSummary = authUser
    ? {
        uid: authUser.uid,
        email: authUser.email,
        displayName: authUser.displayName,
        photoURL: authUser.photoURL,
      }
    : null;

  const levelInfo = getCitizenLevel(state.citizen.xp);

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#18181B]">
      <TopBar
        activeSection={activePage}
        onNavigate={handleNavigate}
        onGoHome={handleGoHome}
        onStartVoiceQuest={handleStartVoiceQuest}
      />

      {activePage !== 'profile' && (
        <div className="border-b border-[#E4E4E7] bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => handleNavigate('profile')}
              className="group flex min-w-0 items-center gap-2.5 text-left cursor-pointer"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#FAFAF9] text-[#0F766E]">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="truncate text-xs font-semibold text-[#18181B] group-hover:text-[#0F766E]">
                {state.citizen.name}
              </span>
              <span className="hidden sm:inline truncate text-xs text-[#52525B] tabular-nums">
                · {state.citizen.wardLabel}, {state.citizen.city} · Rank #{wardRank}
              </span>
            </button>

            <div className="flex items-center gap-3 shrink-0">
              <span className="font-mono text-xs text-[#52525B] tabular-nums">
                Lv.{levelInfo.level} · {state.citizen.xp.toLocaleString()} XP ·{' '}
                {state.citizen.streakDays}d streak
              </span>
              {!authUser && (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void handleSignIn()}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] px-2.5 py-1 text-xs font-semibold text-[#18181B] transition-colors duration-150 ease-out hover:bg-[#F4F4F5] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#0F766E]" strokeWidth={1.5} aria-hidden="true" />
                  <span>{authBusy ? 'Signing in...' : 'Sign in'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {authError && activePage !== 'profile' && (
        <div
          role="alert"
          className="mx-auto mt-4 flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        >
          <p className="w-full rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2.5 text-xs font-medium text-[#B91C1C]">
            {authError}
          </p>
        </div>
      )}

      <main>
        {activePage === 'voice' && (
          <VoiceStudio
            citizen={state.citizen}
            selectedLanguage={state.citizen.preferredLanguage}
            missions={state.missions}
            wardRank={wardRank}
            onSelectLanguage={handleSelectLanguage}
            onOpenMission={(mission) => setActiveEvidenceMission(mission)}
            onRecordVoiceQuery={handleRecordVoiceQuery}
          />
        )}

        {activePage === 'missions' && (
          <MissionBoard
            missions={state.missions}
            completedMissionIds={state.citizen.completedMissionIds}
            selectedLanguage={state.citizen.preferredLanguage}
            wardLabel={state.citizen.wardLabel}
            onSelectMission={(mission) => setActiveEvidenceMission(mission)}
          />
        )}

        {activePage === 'neighbourhoods' && (
          <NeighbourhoodHub
            drives={state.drives}
            wards={state.wards}
            onToggleJoinDrive={handleToggleJoinDrive}
            onContributeDrive={handleContributeDrive}
          />
        )}

        {activePage === 'impact' && (
          <ImpactAndBadges citizen={state.citizen} onResetPrototype={handleResetPrototype} />
        )}

        {activePage === 'profile' && (
          <ProfilePage
            citizen={state.citizen}
            wards={state.wards}
            wardRank={wardRank}
            authUser={authSummary}
            authBusy={authBusy}
            authError={authError}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onSaveProfile={handleSaveProfile}
            onBackToDashboard={handleGoHome}
            onResetPrototype={handleResetPrototype}
          />
        )}
      </main>

      {activeEvidenceMission && (
        <EvidenceModal
          key={activeEvidenceMission.id}
          mission={activeEvidenceMission}
          wardLabel={state.citizen.wardLabel}
          selectedLanguage={state.citizen.preferredLanguage}
          onClose={() => setActiveEvidenceMission(null)}
          onVerifiedSubmit={handleVerifiedSubmission}
        />
      )}
    </div>
  );
}
