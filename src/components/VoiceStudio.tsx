import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Mic, Send, Square, Volume2, VolumeX } from 'lucide-react';
import { LANGUAGES } from '../data/civicData';
import {
  CitizenProfile,
  LanguageCode,
  Mission,
  VoiceTranscriptEntry,
} from '../types/civic';
import {
  fetchServerTtsAudio,
  isMediaRecorderSupported,
  isSpeechRecognitionSupported,
  playWavBase64Audio,
  processVoiceTurnWithServer,
  speakBrowserFallback,
  stopAllVoicePlayback,
} from '../utils/voiceEngine';

interface VoiceStudioProps {
  citizen: CitizenProfile;
  selectedLanguage: LanguageCode;
  missions: Mission[];
  wardRank: number;
  onSelectLanguage: (lang: LanguageCode) => void;
  onOpenMission: (mission: Mission) => void;
  onRecordVoiceQuery: () => void;
}

interface ExtendedTranscriptEntry extends VoiceTranscriptEntry {
  englishSpokenText?: string;
  isCompletionReport?: boolean;
  audioWavBase64?: string | null;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: (ev: {
    results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }>;
  }) => void;
  onerror: () => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
}

export function VoiceStudio({
  citizen,
  selectedLanguage,
  missions,
  wardRank,
  onSelectLanguage,
  onOpenMission,
  onRecordVoiceQuery,
}: VoiceStudioProps) {
  const activeLang = LANGUAGES.find((l) => l.code === selectedLanguage) ?? LANGUAGES[0];

  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [audioLevels, setAudioLevels] = useState<number[]>([20, 20, 20, 20, 20]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechOutputEnabled, setSpeechOutputEnabled] = useState(true);
  const [typedInput, setTypedInput] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<ExtendedTranscriptEntry[]>([
    {
      id: 'seed-welcome',
      speaker: 'assistant',
      language: selectedLanguage,
      text: activeLang.greeting,
      englishSpokenText: LANGUAGES[0].greeting,
      timestamp: 'Ready',
    },
  ]);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const browserSttRef = useRef<string>('');
  const isFinishingRef = useRef<boolean>(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setTranscript((prev) => {
      const last = prev.at(-1);
      if (prev.length === 1 && prev[0].id === 'seed-welcome') {
        return [
          {
            id: 'seed-welcome',
            speaker: 'assistant',
            language: selectedLanguage,
            text: activeLang.greeting,
            englishSpokenText: LANGUAGES[0].greeting,
            timestamp: 'Ready',
          },
        ];
      }
      if (last?.language === selectedLanguage) return prev;
      return [
        ...prev,
        {
          id: `lang-switch-${Date.now()}`,
          speaker: 'assistant',
          language: selectedLanguage,
          text: activeLang.greeting,
          englishSpokenText: LANGUAGES[0].greeting,
          timestamp: activeLang.nativeName,
        },
      ];
    });
  }, [selectedLanguage, activeLang.greeting, activeLang.nativeName]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [transcript]);

  useEffect(() => {
    return () => {
      cleanupRecordingHardware();
      stopAllVoicePlayback();
    };
  }, []);

  function cleanupRecordingHardware() {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    recognitionRef.current = null;

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
    mediaRecorderRef.current = null;

    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    mediaStreamRef.current = null;

    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
    }
    audioCtxRef.current = null;
  }

  async function playAssistantMessage(entry: ExtendedTranscriptEntry) {
    if (entry.audioWavBase64) {
      playWavBase64Audio(entry.audioWavBase64, setIsSpeaking);
      return;
    }
    const serverWav = await fetchServerTtsAudio(entry.text);
    if (serverWav) {
      playWavBase64Audio(serverWav, setIsSpeaking);
      return;
    }
    speakBrowserFallback(entry.text, entry.language, entry.englishSpokenText, setIsSpeaking);
  }

  async function submitVoiceOrText(options: {
    audioBlob?: Blob;
    text?: string;
    hint?: Mission['category'] | 'status';
  }) {
    setStatusError(null);
    setIsProcessing(true);

    try {
      const result = await processVoiceTurnWithServer({
        audioBlob: options.audioBlob,
        text: options.text,
        language: selectedLanguage,
        missions,
        citizen,
        wardRank,
        includeAudio: speechOutputEnabled,
        explicitHint: options.hint,
      });

      const nowLabel = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const spokenText = (result.transcript ?? options.text ?? '').trim();

      const citizenEntry: ExtendedTranscriptEntry = {
        id: `c-${Date.now()}`,
        speaker: 'citizen',
        language: selectedLanguage,
        text: spokenText,
        timestamp: nowLabel,
      };

      const assistantEntry: ExtendedTranscriptEntry = {
        id: `a-${Date.now() + 1}`,
        speaker: 'assistant',
        language: selectedLanguage,
        text: result.replyText,
        englishSpokenText: result.englishSpokenText,
        timestamp: nowLabel,
        recommendedMissionId: result.recommendedMission?.id,
        isCompletionReport: result.isCompletionReport,
        audioWavBase64: result.audioWavBase64,
      };

      setTranscript((prev) => [...prev, citizenEntry, assistantEntry]);
      onRecordVoiceQuery();

      if (speechOutputEnabled) {
        if (result.audioWavBase64) {
          playWavBase64Audio(result.audioWavBase64, setIsSpeaking);
        } else {
          speakBrowserFallback(
            result.replyText,
            selectedLanguage,
            result.englishSpokenText,
            setIsSpeaking
          );
        }
      }
    } catch (err) {
      setStatusError(
        err instanceof Error ? err.message : 'Unable to process your spoken request right now.'
      );
    } finally {
      setIsProcessing(false);
    }
  }

  function finishRecordingAndSubmit() {
    if (isFinishingRef.current) return;
    isFinishingRef.current = true;
    setIsRecording(false);
    const capturedBrowserText = browserSttRef.current.trim();
    setInterimTranscript('');

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        cleanupRecordingHardware();
        if (blob.size > 0 || capturedBrowserText) {
          void submitVoiceOrText({
            audioBlob: blob.size > 0 ? blob : undefined,
            text: capturedBrowserText || undefined,
          });
        } else {
          setStatusError('No speech detected. Hold or speak clearly and try again.');
        }
      };
      recorder.stop();
    } else {
      cleanupRecordingHardware();
      if (capturedBrowserText) {
        void submitVoiceOrText({ text: capturedBrowserText });
      }
    }
  }

  async function handleToggleMicrophone() {
    if (isProcessing) return;

    if (isRecording) {
      finishRecordingAndSubmit();
      return;
    }

    stopAllVoicePlayback();
    setIsSpeaking(false);
    setStatusError(null);
    isFinishingRef.current = false;
    browserSttRef.current = '';
    setInterimTranscript('');

    const hasMediaRecorder = isMediaRecorderSupported();
    const hasSpeechRec = isSpeechRecognitionSupported();

    if (!hasMediaRecorder && !hasSpeechRec) {
      setStatusError(
        'Microphone capture is unavailable in this browser. Select a prompt or type below.'
      );
      return;
    }

    let stream: MediaStream | null = null;
    if (hasMediaRecorder) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        stream = null;
      }
    }

    if (!stream && !hasSpeechRec) {
      setStatusError(
        'Microphone permission was denied. Allow mic access in your browser bar or use a prompt below.'
      );
      return;
    }

    setIsRecording(true);

    if (stream) {
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      try {
        const recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunksRef.current.push(ev.data);
        };
        recorder.start(250);
        mediaRecorderRef.current = recorder;
      } catch {
        // Continue with SpeechRecognition / audio visualizer
      }

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 32;
        source.connect(analyser);
        audioCtxRef.current = ctx;

        const data = new Uint8Array(analyser.frequencyBinCount);
        const updateMeter = () => {
          analyser.getByteFrequencyData(data);
          const nextBars = [2, 4, 6, 8, 10].map((idx) =>
            Math.max(18, Math.min(100, Math.round(((data[idx] ?? 0) / 255) * 100)))
          );
          setAudioLevels(nextBars);
          rafRef.current = requestAnimationFrame(updateMeter);
        };
        rafRef.current = requestAnimationFrame(updateMeter);
      } catch {
        // Ignore visualizer failure
      }
    }

    if (hasSpeechRec) {
      try {
        const w = window as unknown as Record<string, new () => BrowserSpeechRecognition>;
        const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
        const recognition = new SpeechRec();
        recognition.lang = selectedLanguage;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
          let combined = '';
          let isFinal = false;
          for (let i = 0; i < event.results.length; i++) {
            combined += event.results[i]?.[0]?.transcript ?? '';
            if (event.results[i]?.isFinal) {
              isFinal = true;
            }
          }
          browserSttRef.current = combined;
          setInterimTranscript(combined);
          if (isFinal && combined.trim()) {
            finishRecordingAndSubmit();
          }
        };

        recognition.onerror = () => {
          recognitionRef.current = null;
        };

        recognition.onend = () => {
          recognitionRef.current = null;
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        // MediaRecorder continues cleanly
      }
    }
  }

  function handleSubmitTyped(e: React.FormEvent) {
    e.preventDefault();
    if (!typedInput.trim() || isProcessing) return;
    const text = typedInput.trim();
    setTypedInput('');
    void submitVoiceOrText({ text });
  }

  return (
    <section
      id="voice"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      aria-labelledby="voice-studio-heading"
    >
      <div className="flex flex-col gap-4 border-b border-[#E4E4E7] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2
            id="voice-studio-heading"
            className="font-display text-2xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-3xl"
          >
            Voice Desk
          </h2>
          <p className="mt-1 text-sm text-[#52525B]">{activeLang.voicePromptHint}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSpeaking && (
            <button
              type="button"
              onClick={() => {
                stopAllVoicePlayback();
                setIsSpeaking(false);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-semibold text-[#18181B] transition-colors duration-150 ease-out hover:bg-[#F4F4F5] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square
                className="h-3.5 w-3.5 fill-current text-[#0F766E]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>Stop Audio</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const next = !speechOutputEnabled;
              setSpeechOutputEnabled(next);
              if (!next) {
                stopAllVoicePlayback();
                setIsSpeaking(false);
              }
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-semibold text-[#18181B] transition-colors duration-150 ease-out hover:bg-[#F4F4F5] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {speechOutputEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-[#0F766E]" strokeWidth={1.5} aria-hidden="true" />
                <span>Audio Reply On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-[#52525B]" strokeWidth={1.5} aria-hidden="true" />
                <span>Audio Reply Muted</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Select spoken language">
        {LANGUAGES.map((lang) => {
          const active = lang.code === selectedLanguage;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => {
                stopAllVoicePlayback();
                setIsSpeaking(false);
                onSelectLanguage(lang.code);
              }}
              className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ease-out whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#18181B] text-white'
                  : 'border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F4F5]'
              }`}
            >
              {lang.nativeName} · {lang.englishName.split(' ')[0]}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white lg:grid-cols-12 divide-y divide-[#E4E4E7] lg:divide-y-0 lg:divide-x">
        <div className="flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#18181B]">
                Voice Input · {activeLang.nativeName}
              </span>
              <span className="font-mono text-xs text-[#52525B] tabular-nums">
                {citizen.voiceQueriesCount} queries
              </span>
            </div>

            <div className="mt-6 flex flex-col items-center py-4 text-center">
              <button
                id="voice-mic-button"
                type="button"
                disabled={isProcessing}
                onClick={handleToggleMicrophone}
                aria-label={isRecording ? 'Stop recording and process speech' : 'Record voice request'}
                className={`flex h-16 w-16 items-center justify-center rounded-full transition-colors duration-150 ease-out cursor-pointer disabled:opacity-60 ${
                  isRecording
                    ? 'bg-[#18181B] text-white hover:bg-[#27272A]'
                    : 'bg-[#0F766E] text-white hover:bg-[#115E59] active:bg-[#134E4A]'
                }`}
              >
                {isRecording ? (
                  <Square className="h-5 w-5 fill-current" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Mic className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
                )}
              </button>

              <p className="mt-3 text-sm font-semibold text-[#18181B]">
                {isProcessing
                  ? `Processing speech in ${activeLang.nativeName}...`
                  : isRecording
                    ? `Listening in ${activeLang.nativeName} — tap stop when done`
                    : `Tap microphone to speak (${activeLang.nativeName})`}
              </p>

              {interimTranscript && (
                <p className="mt-2 text-xs text-[#0F766E]">“{interimTranscript}”</p>
              )}

              {isRecording && (
                <div
                  className="mt-3 flex h-7 items-end justify-center gap-1.5"
                  aria-label="Live microphone input level"
                >
                  {audioLevels.map((lvl, idx) => (
                    <span
                      key={idx}
                      className="w-1.5 rounded-full bg-[#0F766E] transition-all duration-75"
                      style={{ height: `${Math.max(20, lvl)}%` }}
                    />
                  ))}
                </div>
              )}

              {statusError && (
                <p className="mt-3 text-xs leading-relaxed text-[#52525B]">{statusError}</p>
              )}
            </div>

            <div className="mt-6 border-t border-[#E4E4E7] pt-4">
              <p className="text-xs font-semibold text-[#52525B]">
                Sample prompts ({activeLang.nativeName})
              </p>
              <div className="mt-2.5 divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
                {activeLang.sampleCommands.map((cmd) => (
                  <button
                    key={cmd.label}
                    type="button"
                    disabled={isProcessing || isRecording}
                    onClick={() =>
                      void submitVoiceOrText({ text: cmd.spokenText, hint: cmd.intentHint })
                    }
                    className="flex min-h-[44px] w-full items-center justify-between gap-3 py-2.5 px-2 text-left transition-colors duration-150 ease-out hover:bg-[#FAFAF9] disabled:opacity-60 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#18181B]">{cmd.label}</p>
                      <p className="text-xs text-[#52525B] truncate">“{cmd.spokenText}”</p>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#0F766E]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmitTyped} className="mt-5 flex gap-2">
            <label htmlFor="voice-text-fallback" className="sr-only">
              Type a civic request in your language
            </label>
            <input
              id="voice-text-fallback"
              type="text"
              value={typedInput}
              onChange={(e) => setTypedInput(e.target.value)}
              disabled={isProcessing}
              placeholder={`Type in ${activeLang.nativeName} or English...`}
              className="min-h-[44px] flex-1 rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] px-3.5 text-sm text-[#18181B] placeholder:text-[#71717A]"
            />
            <button
              type="submit"
              disabled={isProcessing || !typedInput.trim()}
              aria-label="Send message"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-[#18181B] px-3.5 text-white transition-colors duration-150 ease-out hover:bg-[#27272A] disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </form>
        </div>

        <div className="flex flex-col p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
            <h3 className="font-display text-base font-semibold tracking-[-0.025em] text-[#18181B]">
              Transcript & Mission Guidance
            </h3>
            <button
              type="button"
              onClick={() => {
                stopAllVoicePlayback();
                setIsSpeaking(false);
                setTranscript([
                  {
                    id: 'seed-welcome',
                    speaker: 'assistant',
                    language: selectedLanguage,
                    text: activeLang.greeting,
                    englishSpokenText: LANGUAGES[0].greeting,
                    timestamp: 'Ready',
                  },
                ]);
              }}
              className="text-xs font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] cursor-pointer"
            >
              Clear Log
            </button>
          </div>

          <div className="mt-4 flex max-h-[440px] flex-1 flex-col gap-4 overflow-y-auto pr-1">
            {transcript.map((entry) => {
              const matchedMission = entry.recommendedMissionId
                ? missions.find((m) => m.id === entry.recommendedMissionId)
                : undefined;

              return (
                <div
                  key={entry.id}
                  className={`flex flex-col ${
                    entry.speaker === 'citizen' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-lg px-4 py-3 text-sm leading-relaxed ${
                      entry.speaker === 'citizen'
                        ? 'bg-[#18181B] text-white'
                        : 'border border-[#E4E4E7] bg-[#FAFAF9] text-[#18181B]'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-4">
                      <p className="text-[11px] font-medium opacity-75">
                        {entry.speaker === 'citizen' ? citizen.name : 'CivicQuest'} ·{' '}
                        {entry.timestamp}
                      </p>
                      {entry.speaker === 'assistant' && (
                        <button
                          type="button"
                          onClick={() => void playAssistantMessage(entry)}
                          aria-label="Listen to response"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E] hover:underline cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                          <span>Listen</span>
                        </button>
                      )}
                    </div>

                    <p>{entry.text}</p>

                    {matchedMission && (
                      <div className="mt-3 border-t border-[#E4E4E7] pt-3">
                        <p className="text-xs font-semibold text-[#18181B]">
                          {matchedMission.localizedTitle[selectedLanguage] ?? matchedMission.title}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#52525B] tabular-nums">
                          {matchedMission.difficulty} · {matchedMission.durationMinutes} min · +
                          {matchedMission.xpReward} XP
                        </p>
                        <button
                          type="button"
                          onClick={() => onOpenMission(matchedMission)}
                          className="mt-2.5 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-150 ease-out hover:bg-[#115E59] whitespace-nowrap cursor-pointer"
                        >
                          <span>
                            {entry.isCompletionReport
                              ? 'Verify & Claim Reward'
                              : 'Submit Evidence'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={transcriptEndRef} />
          </div>
        </div>
      </div>
    </section>
  );
}
