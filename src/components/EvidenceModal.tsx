import { useEffect, useState } from 'react';
import { Camera, CheckCircle2, ImagePlus, ShieldCheck, X } from 'lucide-react';
import { CIVIC_IMAGES } from '../data/assets';
import { EvidenceSubmission, LanguageCode, Mission } from '../types/civic';
import {
  createSubmissionRecord,
  evaluateCivicEvidence,
  verifyEvidenceWithServer,
} from '../utils/verificationEngine';

interface EvidenceModalProps {
  mission: Mission;
  wardLabel: string;
  selectedLanguage: LanguageCode;
  onClose: () => void;
  onVerifiedSubmit: (submission: EvidenceSubmission) => void;
}

export function EvidenceModal({
  mission,
  wardLabel,
  selectedLanguage,
  onClose,
  onVerifiedSubmit,
}: EvidenceModalProps) {
  const [note, setNote] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [photoFileName, setPhotoFileName] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<EvidenceSubmission | null>(null);

  const localizedTitle = mission.localizedTitle[selectedLanguage];
  const evaluation = evaluateCivicEvidence(mission, note, Boolean(photoDataUrl), wardLabel);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleUseFieldSnapshot() {
    setPhotoDataUrl(CIVIC_IMAGES[mission.imageKey]);
    setPhotoFileName(`${mission.id}_field_snapshot.jpg`);
    if (!note.trim()) {
      setNote(
        `Completed ${mission.title.toLowerCase()} in ${wardLabel} and verified surrounding bins and infrastructure.`
      );
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!evaluation.passed || isVerifying) return;
    setIsVerifying(true);
    try {
      const serverCheck = await verifyEvidenceWithServer({
        mission,
        note,
        photoDataUrl,
        wardName: wardLabel,
      });

      const record = createSubmissionRecord(
        mission,
        note,
        photoDataUrl,
        photoFileName || 'civic_evidence.jpg',
        wardLabel,
        serverCheck.steps
      );
      setSubmittedRecord(record);
      onVerifiedSubmit(record);
    } finally {
      setIsVerifying(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="evidence-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-xl border border-[#E4E4E7] bg-white p-6 sm:rounded-lg sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] pb-4">
          <div>
            <p className="font-mono text-xs font-medium text-[#0F766E] tabular-nums">
              Evidence Verification · +{mission.xpReward} XP
            </p>
            <h2
              id="evidence-modal-title"
              className="mt-1 font-display text-xl font-bold tracking-[-0.025em] text-[#18181B]"
            >
              {mission.title}
            </h2>
            {localizedTitle && selectedLanguage !== 'en-IN' && (
              <p className="mt-0.5 text-xs font-medium text-[#52525B]">{localizedTitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#18181B] cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        {submittedRecord ? (
          <div className="py-6">
            <div className="rounded-lg border border-[#99F6E4] bg-[#F0FDFA] p-5">
              <div className="flex items-center gap-2.5 text-[#0F766E]">
                <CheckCircle2 className="h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="font-display text-lg font-bold tracking-[-0.025em] text-[#18181B]">
                  Civic Action Verified
                </h3>
              </div>
              <p className="mt-2 text-sm text-[#18181B]">
                Earned <span className="font-mono font-semibold">+{submittedRecord.xpAwarded} XP</span>{' '}
                and logged{' '}
                <span className="font-mono font-semibold">
                  +{submittedRecord.impactDelta} {submittedRecord.impactUnit}
                </span>{' '}
                for {submittedRecord.wardName}.
              </p>

              <ul className="mt-4 space-y-1.5 text-xs text-[#52525B]">
                {submittedRecord.verificationSteps.map((step) => (
                  <li key={step} className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#0F766E] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#18181B] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#27272A] cursor-pointer"
            >
              Return to Missions
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#18181B]">Verification Criteria</p>
              <ul className="mt-2 space-y-1.5 text-xs text-[#52525B]">
                {mission.verificationCriteria.map((criterion) => (
                  <li key={criterion} className="flex items-start gap-2">
                    <span aria-hidden="true" className="text-[#0F766E] font-bold">
                      •
                    </span>
                    <span>{criterion}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-[#18181B]">
                  1. Field Photo Evidence
                </label>
                <button
                  type="button"
                  onClick={handleUseFieldSnapshot}
                  className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  Use Sample Field Photo
                </button>
              </div>

              {photoDataUrl ? (
                <div className="mt-1.5 overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#FAFAF9]">
                  <img
                    src={photoDataUrl}
                    alt="Uploaded civic evidence preview"
                    className="h-48 w-full object-cover"
                  />
                  <div className="flex items-center justify-between px-3.5 py-2 text-xs text-[#52525B]">
                    <span className="truncate">{photoFileName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoDataUrl('');
                        setPhotoFileName('');
                      }}
                      className="font-semibold text-[#18181B] hover:underline cursor-pointer"
                    >
                      Replace
                    </button>
                  </div>
                </div>
              ) : (
                <label className="mt-1.5 flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#D4D4D8] bg-[#FAFAF9] px-4 py-6 text-center transition-colors duration-150 hover:border-[#0F766E]">
                  <ImagePlus className="h-5 w-5 text-[#0F766E]" strokeWidth={1.5} aria-hidden="true" />
                  <span className="text-sm font-medium text-[#18181B]">
                    Upload or capture field photo
                  </span>
                  <span className="text-xs text-[#52525B]">
                    Supports JPG, PNG, or mobile camera capture
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="evidence-note-input"
                className="block text-xs font-semibold text-[#18181B]"
              >
                2. Field Note ({wardLabel})
              </label>
              <textarea
                id="evidence-note-input"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Describe what you sorted, fixed, or cleaned (at least 12 characters)..."
                className="w-full rounded-lg border border-[#E4E4E7] bg-white p-3 text-sm text-[#18181B] placeholder:text-[#71717A]"
              />
            </div>

            <div className="border-t border-[#E4E4E7] pt-3 text-xs text-[#52525B]">
              <p className="font-semibold text-[#18181B]">Verification Readiness</p>
              <p className="mt-1">{evaluation.summary}</p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-lg border border-[#E4E4E7] px-4 py-2 text-sm font-semibold text-[#18181B] transition-colors duration-150 hover:bg-[#F4F4F5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!evaluation.passed || isVerifying}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#115E59] disabled:cursor-not-allowed disabled:bg-[#D4D4D8] cursor-pointer"
              >
                <Camera className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {isVerifying ? 'Verifying...' : `Verify & Claim +${mission.xpReward} XP`}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
