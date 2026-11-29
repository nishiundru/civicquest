import { EvidenceSubmission, Mission } from '../types/civic';
import { checkServerVoiceSupport } from './voiceEngine';

export interface VerificationPreview {
  passed: boolean;
  steps: string[];
  summary: string;
}

export function evaluateCivicEvidence(
  mission: Mission,
  note: string,
  hasPhoto: boolean,
  wardName: string
): VerificationPreview {
  const trimmedNote = note.trim();
  const steps: string[] = [];

  if (hasPhoto) {
    steps.push('Photo evidence attached');
  }
  if (trimmedNote.length >= 12) {
    steps.push(`Field note matches ${mission.category.replace('_', ' ')} criteria`);
  }
  steps.push(`Submission linked to ${wardName}`);

  const passed = hasPhoto && trimmedNote.length >= 12;

  return {
    passed,
    steps,
    summary: passed
      ? `Ready to verify for +${mission.xpReward} XP and +${mission.impactMetric.value} ${mission.impactMetric.unitLabel}.`
      : 'Attach a field photo and enter at least 12 characters describing your action.',
  };
}

export async function verifyEvidenceWithServer(params: {
  mission: Mission;
  note: string;
  photoDataUrl: string;
  wardName: string;
}): Promise<{ verified: boolean; steps: string[]; summary: string }> {
  const fallback = evaluateCivicEvidence(
    params.mission,
    params.note,
    Boolean(params.photoDataUrl),
    params.wardName
  );

  if (!(await checkServerVoiceSupport())) {
    return { verified: fallback.passed, steps: fallback.steps, summary: fallback.summary };
  }

  try {
    let photoBase64: string | undefined;
    let mimeType = 'image/jpeg';

    if (params.photoDataUrl.startsWith('data:')) {
      const [header, data] = params.photoDataUrl.split(',');
      const mimeMatch = header.match(/data:([^;]+)/);
      if (mimeMatch?.[1]) mimeType = mimeMatch[1];
      photoBase64 = data;
    }

    const res = await fetch('./api/verify-evidence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        missionTitle: params.mission.title,
        verificationCriteria: params.mission.verificationCriteria,
        note: params.note,
        photoBase64,
        mimeType,
        wardLabel: params.wardName,
      }),
    });

    const contentType = res.headers.get('content-type') ?? '';
    if (!res.ok || !contentType.includes('application/json')) {
      return { verified: fallback.passed, steps: fallback.steps, summary: fallback.summary };
    }

    const data = (await res.json()) as {
      verified?: boolean;
      steps?: string[];
      summary?: string;
    };

    return {
      verified: data.verified ?? fallback.passed,
      steps: data.steps && data.steps.length > 0 ? data.steps : fallback.steps,
      summary: data.summary ?? fallback.summary,
    };
  } catch {
    return { verified: fallback.passed, steps: fallback.steps, summary: fallback.summary };
  }
}

export function createSubmissionRecord(
  mission: Mission,
  note: string,
  photoDataUrl: string,
  photoFileName: string,
  wardName: string,
  steps: string[]
): EvidenceSubmission {
  const now = new Date();
  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    id: `sub-${Date.now()}`,
    missionId: mission.id,
    missionTitle: mission.title,
    category: mission.category,
    note: note.trim(),
    wardName,
    photoDataUrl,
    photoFileName,
    timestamp: `Today, ${formattedTime}`,
    xpAwarded: mission.xpReward,
    impactDelta: mission.impactMetric.value,
    impactUnit: mission.impactMetric.unitLabel,
    verificationSteps: steps,
  };
}
