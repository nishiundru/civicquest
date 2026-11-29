import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { INITIAL_CITIZEN } from '../data/civicData';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { CitizenProfile, EvidenceSubmission, LanguageCode } from '../types/civic';

function sanitizeId(raw: string, maxLen = 64): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, maxLen);
  return cleaned || 'ward-custom';
}

function sanitizeText(raw: string, fallback: string, maxLen: number): string {
  const trimmed = raw.trim().slice(0, maxLen);
  return trimmed || fallback;
}

function sanitizeLanguage(lang: unknown): LanguageCode {
  if (lang === 'hi-IN' || lang === 'te-IN') return lang;
  return 'en-IN';
}

function sanitizeDailyHistory(history: CitizenProfile['dailyHistory']) {
  const base = history.length > 0 ? history : INITIAL_CITIZEN.dailyHistory;
  return base.slice(0, 14).map((pt) => ({
    dayLabel: sanitizeText(String(pt.dayLabel ?? 'Day'), 'Day', 24),
    actionsCount: Math.max(0, Math.min(500, Math.round(Number(pt.actionsCount) || 0))),
    xpEarned: Math.max(0, Math.min(100000, Math.round(Number(pt.xpEarned) || 0))),
  }));
}

function resolveAuthDisplayName(user: User): string {
  const display = user.displayName?.trim();
  if (display) return display;
  const emailLocal = user.email?.split('@')[0]?.trim();
  return emailLocal || '';
}

export async function ensureCitizenDocument(
  user: User,
  seedProfile: CitizenProfile,
  options?: { preserveCustomName?: boolean }
): Promise<void> {
  const path = `citizens/${user.uid}`;
  const ref = doc(db, 'citizens', user.uid);
  const authDisplayName = resolveAuthDisplayName(user);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existingData = snap.data();
      const existingName = typeof existingData.name === 'string' ? existingData.name.trim() : '';
      const isPlaceholderName =
        !existingName ||
        existingName === INITIAL_CITIZEN.name ||
        existingName === 'Ananya Sharma';
      const shouldSyncAuthName =
        Boolean(authDisplayName) &&
        existingName !== authDisplayName &&
        (!options?.preserveCustomName || isPlaceholderName);

      if (shouldSyncAuthName) {
        await updateDoc(ref, {
          name: sanitizeText(authDisplayName, 'Citizen', 60),
          updatedAt: serverTimestamp(),
        });
      }
      return;
    }

    const initialName = authDisplayName || seedProfile.name || INITIAL_CITIZEN.name;

    await setDoc(ref, {
      uid: user.uid,
      name: sanitizeText(initialName, 'Citizen', 60),
      wardId: sanitizeId(seedProfile.wardId || INITIAL_CITIZEN.wardId, 64),
      wardLabel: sanitizeText(seedProfile.wardLabel || INITIAL_CITIZEN.wardLabel, 'Ward 14', 64),
      city: sanitizeText(seedProfile.city || INITIAL_CITIZEN.city, 'Bengaluru', 48),
      preferredLanguage: sanitizeLanguage(seedProfile.preferredLanguage),
      xp: Math.max(0, Math.min(1000000, Number(seedProfile.xp) || 0)),
      streakDays: Math.max(0, Math.min(10000, Number(seedProfile.streakDays) || 0)),
      missionsCompleted: Math.max(0, Math.min(100000, Number(seedProfile.missionsCompleted) || 0)),
      wasteKg: Math.max(0, Math.min(100000, Number(seedProfile.wasteKg) || 0)),
      waterLitres: Math.max(0, Math.min(10000000, Number(seedProfile.waterLitres) || 0)),
      publicSqm: Math.max(0, Math.min(1000000, Number(seedProfile.publicSqm) || 0)),
      energyKwh: Math.max(0, Math.min(1000000, Number(seedProfile.energyKwh) || 0)),
      voiceQueriesCount: Math.max(0, Math.min(100000, Number(seedProfile.voiceQueriesCount) || 0)),
      drivesJoined: seedProfile.drivesJoined.slice(0, 20).map((d) => sanitizeId(d, 64)),
      completedMissionIds: seedProfile.completedMissionIds
        .slice(0, 50)
        .map((m) => sanitizeId(m, 64)),
      dailyHistory: sanitizeDailyHistory(seedProfile.dailyHistory),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeToCitizenProfile(
  uid: string,
  onData: (profile: Omit<CitizenProfile, 'submissions'>) => void,
  onError: (err: Error) => void
): () => void {
  const path = `citizens/${uid}`;
  const ref = doc(db, 'citizens', uid);

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const d = snap.data();
      onData({
        name: typeof d.name === 'string' ? d.name : INITIAL_CITIZEN.name,
        wardId: typeof d.wardId === 'string' ? d.wardId : INITIAL_CITIZEN.wardId,
        wardLabel: typeof d.wardLabel === 'string' ? d.wardLabel : INITIAL_CITIZEN.wardLabel,
        city: typeof d.city === 'string' ? d.city : INITIAL_CITIZEN.city,
        preferredLanguage: sanitizeLanguage(d.preferredLanguage),
        xp: typeof d.xp === 'number' ? d.xp : 0,
        streakDays: typeof d.streakDays === 'number' ? d.streakDays : 0,
        missionsCompleted: typeof d.missionsCompleted === 'number' ? d.missionsCompleted : 0,
        wasteKg: typeof d.wasteKg === 'number' ? d.wasteKg : 0,
        waterLitres: typeof d.waterLitres === 'number' ? d.waterLitres : 0,
        publicSqm: typeof d.publicSqm === 'number' ? d.publicSqm : 0,
        energyKwh: typeof d.energyKwh === 'number' ? d.energyKwh : 0,
        voiceQueriesCount: typeof d.voiceQueriesCount === 'number' ? d.voiceQueriesCount : 0,
        drivesJoined: Array.isArray(d.drivesJoined) ? d.drivesJoined : [],
        completedMissionIds: Array.isArray(d.completedMissionIds) ? d.completedMissionIds : [],
        dailyHistory: Array.isArray(d.dailyHistory) ? d.dailyHistory : INITIAL_CITIZEN.dailyHistory,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeToCitizenSubmissions(
  uid: string,
  onData: (submissions: EvidenceSubmission[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `citizens/${uid}/submissions`;
  const q = query(
    collection(db, 'citizens', uid, 'submissions'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(25)
  );

  return onSnapshot(
    q,
    (snap) => {
      const items: EvidenceSubmission[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: typeof d.id === 'string' ? d.id : docSnap.id,
          missionId: typeof d.missionId === 'string' ? d.missionId : '',
          missionTitle: typeof d.missionTitle === 'string' ? d.missionTitle : 'Civic Mission',
          category: d.category ?? 'waste',
          note: typeof d.note === 'string' ? d.note : '',
          wardName: typeof d.wardName === 'string' ? d.wardName : INITIAL_CITIZEN.wardLabel,
          photoDataUrl: '',
          photoFileName: typeof d.photoFileName === 'string' ? d.photoFileName : 'evidence.jpg',
          timestamp: typeof d.timestamp === 'string' ? d.timestamp : 'Logged',
          xpAwarded: typeof d.xpAwarded === 'number' ? d.xpAwarded : 0,
          impactDelta: typeof d.impactDelta === 'number' ? d.impactDelta : 0,
          impactUnit: typeof d.impactUnit === 'string' ? d.impactUnit : 'units',
          verificationSteps: Array.isArray(d.verificationSteps) ? d.verificationSteps : [],
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateCitizenIdentityInFirestore(
  uid: string,
  updates: {
    name?: string;
    wardId?: string;
    wardLabel?: string;
    city?: string;
    preferredLanguage?: LanguageCode;
  }
): Promise<void> {
  const path = `citizens/${uid}`;
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.name !== undefined) payload.name = sanitizeText(updates.name, 'Citizen', 60);
  if (updates.wardId !== undefined) payload.wardId = sanitizeId(updates.wardId, 64);
  if (updates.wardLabel !== undefined)
    payload.wardLabel = sanitizeText(updates.wardLabel, 'Ward 14', 64);
  if (updates.city !== undefined) payload.city = sanitizeText(updates.city, 'Bengaluru', 48);
  if (updates.preferredLanguage !== undefined)
    payload.preferredLanguage = sanitizeLanguage(updates.preferredLanguage);

  try {
    await updateDoc(doc(db, 'citizens', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCitizenVoiceCountInFirestore(
  uid: string,
  voiceQueriesCount: number
): Promise<void> {
  const path = `citizens/${uid}`;
  try {
    await updateDoc(doc(db, 'citizens', uid), {
      voiceQueriesCount: Math.max(0, Math.min(100000, Math.round(voiceQueriesCount))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCitizenDrivesInFirestore(
  uid: string,
  drivesJoined: string[]
): Promise<void> {
  const path = `citizens/${uid}`;
  try {
    await updateDoc(doc(db, 'citizens', uid), {
      drivesJoined: drivesJoined.slice(0, 20).map((d) => sanitizeId(d, 64)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCitizenXpInFirestore(uid: string, xp: number): Promise<void> {
  const path = `citizens/${uid}`;
  try {
    await updateDoc(doc(db, 'citizens', uid), {
      xp: Math.max(0, Math.min(1000000, Math.round(xp))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordMissionSubmissionInFirestore(
  uid: string,
  submission: EvidenceSubmission,
  nextStats: {
    xp: number;
    streakDays: number;
    missionsCompleted: number;
    wasteKg: number;
    waterLitres: number;
    publicSqm: number;
    energyKwh: number;
    completedMissionIds: string[];
    dailyHistory: CitizenProfile['dailyHistory'];
  }
): Promise<void> {
  const submissionId = sanitizeId(submission.id, 64);
  const path = `citizens/${uid}/submissions/${submissionId}`;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'citizens', uid), {
      xp: Math.max(0, Math.min(1000000, Math.round(nextStats.xp))),
      streakDays: Math.max(0, Math.min(10000, Math.round(nextStats.streakDays))),
      missionsCompleted: Math.max(0, Math.min(100000, Math.round(nextStats.missionsCompleted))),
      wasteKg: Math.max(0, Math.min(100000, Number(nextStats.wasteKg.toFixed(1)))),
      waterLitres: Math.max(0, Math.min(10000000, Math.round(nextStats.waterLitres))),
      publicSqm: Math.max(0, Math.min(1000000, Math.round(nextStats.publicSqm))),
      energyKwh: Math.max(0, Math.min(1000000, Number(nextStats.energyKwh.toFixed(1)))),
      completedMissionIds: nextStats.completedMissionIds
        .slice(0, 50)
        .map((id) => sanitizeId(id, 64)),
      dailyHistory: sanitizeDailyHistory(nextStats.dailyHistory),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'citizens', uid, 'submissions', submissionId), {
      id: submissionId,
      userId: uid,
      missionId: sanitizeText(submission.missionId, 'mission', 64),
      missionTitle: sanitizeText(submission.missionTitle, 'Civic Mission', 120),
      category: submission.category,
      note: sanitizeText(submission.note, 'Verified civic action logged.', 600),
      wardName: sanitizeText(submission.wardName, 'Ward 14', 64),
      photoFileName: sanitizeText(submission.photoFileName || 'evidence.jpg', 'evidence.jpg', 128),
      timestamp: sanitizeText(submission.timestamp, 'Today', 64),
      xpAwarded: Math.max(0, Math.min(10000, Math.round(submission.xpAwarded))),
      impactDelta: Math.max(0, Math.min(100000, Number(submission.impactDelta))),
      impactUnit: sanitizeText(submission.impactUnit, 'units', 64),
      verificationSteps: (submission.verificationSteps.length > 0
        ? submission.verificationSteps
        : ['Evidence verified']
      )
        .slice(0, 10)
        .map((step) => sanitizeText(step, 'Verified', 128)),
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetCitizenAccountInFirestore(uid: string): Promise<void> {
  const path = `citizens/${uid}`;
  const ref = doc(db, 'citizens', uid);

  try {
    await updateDoc(ref, {
      name: INITIAL_CITIZEN.name,
      wardId: INITIAL_CITIZEN.wardId,
      wardLabel: INITIAL_CITIZEN.wardLabel,
      city: INITIAL_CITIZEN.city,
      preferredLanguage: INITIAL_CITIZEN.preferredLanguage,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(ref, {
      voiceQueriesCount: INITIAL_CITIZEN.voiceQueriesCount,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(ref, {
      drivesJoined: INITIAL_CITIZEN.drivesJoined,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(ref, {
      xp: INITIAL_CITIZEN.xp,
      streakDays: INITIAL_CITIZEN.streakDays,
      missionsCompleted: INITIAL_CITIZEN.missionsCompleted,
      wasteKg: INITIAL_CITIZEN.wasteKg,
      waterLitres: INITIAL_CITIZEN.waterLitres,
      publicSqm: INITIAL_CITIZEN.publicSqm,
      energyKwh: INITIAL_CITIZEN.energyKwh,
      completedMissionIds: INITIAL_CITIZEN.completedMissionIds,
      dailyHistory: sanitizeDailyHistory(INITIAL_CITIZEN.dailyHistory),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
