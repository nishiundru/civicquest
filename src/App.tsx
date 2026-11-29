import { useEffect, useMemo, useState } from 'react';
import { EvidenceModal } from './components/EvidenceModal';
import { HeroOverview } from './components/HeroOverview';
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
} from './data/civicData';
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

interface PersistedState {
  citizen: CitizenProfile;
  missions: Mission[];
  drives: CollaborativeDrive[];
  wards: NeighbourhoodWard[];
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

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeSection, setActiveSection] = useState<ActiveSection>('voice');
  const [isProfileView, setIsProfileView] = useState(false);
  const [activeEvidenceMission, setActiveEvidenceMission] = useState<Mission | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [state]);

  useEffect(() => {
    if (isProfileView) return;

    const sectionIds: ActiveSection[] = ['voice', 'missions', 'neighbourhoods', 'impact'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target?.id) {
          setActiveSection(visible.target.id as ActiveSection);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.4] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isProfileView]);

  const wardRank = useMemo(() => {
    const sorted = [...state.wards].sort((a, b) => b.weeklyXp - a.weeklyXp);
    const idx = sorted.findIndex((w) => w.id === state.citizen.wardId);
    return idx >= 0 ? idx + 1 : 2;
  }, [state.wards, state.citizen.wardId]);

  function handleNavigate(section: ActiveSection) {
    if (section === 'profile') {
      setIsProfileView(true);
      setActiveSection('profile');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const wasProfile = isProfileView;
    setIsProfileView(false);
    setActiveSection(section);

    if (wasProfile) {
      window.setTimeout(() => {
        const target = document.getElementById(section);
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      const target = document.getElementById(section);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleGoHome() {
    setIsProfileView(false);
    setActiveSection('voice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleStartVoiceQuest() {
    handleNavigate('voice');
    window.setTimeout(() => {
      document.getElementById('voice-mic-button')?.focus({ preventScroll: true });
    }, 350);
  }

  function handleSelectLanguage(lang: LanguageCode) {
    setState((prev) => ({
      ...prev,
      citizen: {
        ...prev.citizen,
        preferredLanguage: lang,
      },
    }));
  }

  function handleRecordVoiceQuery() {
    setState((prev) => ({
      ...prev,
      citizen: {
        ...prev.citizen,
        voiceQueriesCount: prev.citizen.voiceQueriesCount + 1,
      },
    }));
  }

  function handleVerifiedSubmission(submission: EvidenceSubmission) {
    setState((prev) => {
      const mission = prev.missions.find((m) => m.id === submission.missionId);
      const alreadyLoggedToday = (prev.citizen.dailyHistory.at(-1)?.actionsCount ?? 0) > 0;

      const updatedHistory = prev.citizen.dailyHistory.map((pt, idx) =>
        idx === prev.citizen.dailyHistory.length - 1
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

      const completedSet = new Set(prev.citizen.completedMissionIds);
      completedSet.add(submission.missionId);

      return {
        ...prev,
        citizen: {
          ...prev.citizen,
          xp: prev.citizen.xp + submission.xpAwarded,
          streakDays: alreadyLoggedToday
            ? prev.citizen.streakDays
            : prev.citizen.streakDays + 1,
          missionsCompleted: prev.citizen.missionsCompleted + 1,
          wasteKg: Number((prev.citizen.wasteKg + wasteDelta).toFixed(1)),
          waterLitres: prev.citizen.waterLitres + waterDelta,
          publicSqm: prev.citizen.publicSqm + publicDelta,
          energyKwh: Number((prev.citizen.energyKwh + energyDelta).toFixed(1)),
          completedMissionIds: Array.from(completedSet),
          submissions: [submission, ...prev.citizen.submissions],
          dailyHistory: updatedHistory,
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
      };
    });
  }

  function handleToggleJoinDrive(driveId: string) {
    setState((prev) => {
      const targetDrive = prev.drives.find((d) => d.id === driveId);
      if (!targetDrive) return prev;
      const nextJoined = !targetDrive.joined;

      const drivesJoinedSet = new Set(prev.citizen.drivesJoined);
      if (nextJoined) {
        drivesJoinedSet.add(driveId);
      } else {
        drivesJoinedSet.delete(driveId);
      }

      return {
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
          drivesJoined: Array.from(drivesJoinedSet),
        },
      };
    });
  }

  function handleContributeDrive(driveId: string) {
    setState((prev) => {
      const drive = prev.drives.find((d) => d.id === driveId);
      if (!drive) return prev;
      const increment = drive.category === 'water' ? 40 : drive.category === 'public_space' ? 12 : 1;
      const bonusXp = 45;

      return {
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
      };
    });
  }

  function handleSaveProfile(updates: {
    name: string;
    wardId: string;
    wardLabel: string;
    city: string;
    preferredLanguage: LanguageCode;
  }) {
    setState((prev) => {
      const baseWards = prev.wards
        .filter((w) => w.id !== 'ward-custom')
        .map((w) => ({
          ...w,
          isUserWard: w.id === updates.wardId,
        }));

      const nextWards =
        updates.wardId === 'ward-custom'
          ? [
              ...baseWards,
              {
                id: 'ward-custom',
                wardName: updates.wardLabel,
                city: updates.city,
                activeCitizens: 1,
                weeklyXp: prev.citizen.xp,
                wasteDivertedKg: prev.citizen.wasteKg,
                waterSavedLitres: prev.citizen.waterLitres,
                avgStreakDays: prev.citizen.streakDays,
                isUserWard: true,
              },
            ]
          : baseWards;

      return {
        ...prev,
        citizen: {
          ...prev.citizen,
          name: updates.name,
          wardId: updates.wardId,
          wardLabel: updates.wardLabel,
          city: updates.city,
          preferredLanguage: updates.preferredLanguage,
        },
        wards: nextWards,
      };
    });
  }

  function handleResetPrototype() {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      citizen: INITIAL_CITIZEN,
      missions: INITIAL_MISSIONS,
      drives: INITIAL_DRIVES,
      wards: INITIAL_WARDS,
    });
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#18181B]">
      <TopBar
        activeSection={isProfileView ? 'profile' : activeSection}
        onNavigate={handleNavigate}
        onGoHome={handleGoHome}
        onStartVoiceQuest={handleStartVoiceQuest}
      />

      {isProfileView ? (
        <main>
          <ProfilePage
            citizen={state.citizen}
            wards={state.wards}
            wardRank={wardRank}
            onSaveProfile={handleSaveProfile}
            onBackToDashboard={handleGoHome}
            onResetPrototype={handleResetPrototype}
          />
        </main>
      ) : (
        <main>
          <HeroOverview
            citizen={state.citizen}
            selectedLanguage={state.citizen.preferredLanguage}
            wardRank={wardRank}
            onSelectLanguage={handleSelectLanguage}
            onStartVoiceQuest={handleStartVoiceQuest}
            onBrowseMissions={() => handleNavigate('missions')}
            onOpenProfile={() => handleNavigate('profile')}
          />

          <VoiceStudio
            citizen={state.citizen}
            selectedLanguage={state.citizen.preferredLanguage}
            missions={state.missions}
            wardRank={wardRank}
            onSelectLanguage={handleSelectLanguage}
            onOpenMission={(mission) => setActiveEvidenceMission(mission)}
            onRecordVoiceQuery={handleRecordVoiceQuery}
          />

          <MissionBoard
            missions={state.missions}
            completedMissionIds={state.citizen.completedMissionIds}
            selectedLanguage={state.citizen.preferredLanguage}
            onSelectMission={(mission) => setActiveEvidenceMission(mission)}
          />

          <NeighbourhoodHub
            drives={state.drives}
            wards={state.wards}
            onToggleJoinDrive={handleToggleJoinDrive}
            onContributeDrive={handleContributeDrive}
          />

          <ImpactAndBadges citizen={state.citizen} onResetPrototype={handleResetPrototype} />
        </main>
      )}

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
