import { LANGUAGES } from '../data/civicData';
import { CitizenProfile, LanguageCode, Mission, MissionCategory } from '../types/civic';

export interface VoiceIntentResult {
  transcript?: string;
  replyText: string;
  englishSpokenText: string;
  recommendedMission?: Mission;
  detectedCategory?: MissionCategory | 'status';
  isCompletionReport?: boolean;
  audioWavBase64?: string | null;
}

export interface VoiceCapability {
  hasNativeVoice: boolean;
  voice: SpeechSynthesisVoice | null;
}

const ROBOTIC_VOICE_PATTERN =
  /espeak|festival|mbrola|zarvox|albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|good news|hysterical|pipe organ|trinoids|whisper|wobble|fred|kathy|junior|ralph|superstar|organ/i;

const PREFERRED_VOICE_PATTERN =
  /google|microsoft|natural|neural|online|enhanced|premium|lekha|veena|rishi|swara|heera|neerja|prabhat|valluvar|shruti|mohan|sapna|tanvi|priya|aditi|raveena|samantha|daniel|karen/i;

const WASTE_KEYWORDS = [
  'waste',
  'garbage',
  'trash',
  'bin',
  'segregat',
  'plastic',
  'compost',
  'wet',
  'dry',
  'recycle',
  'ewaste',
  'battery',
  'कचरा',
  'गीला',
  'सूखा',
  'குப்பை',
  'மக்கும்',
  'చెత్త',
  'తడి',
  'పొడి',
  'ಕಸ',
  'ಹಸಿ',
  'ಒಣ',
  'বর্জ্য',
  'ময়লা',
  'ओला',
  'सुका',
];

const WATER_KEYWORDS = [
  'water',
  'tap',
  'leak',
  'drain',
  'rain',
  'save',
  'pipe',
  'drip',
  'पानी',
  'जल',
  'नल',
  'लीक',
  'தண்ணீர்',
  'நீர்',
  'குழாய்',
  'నీరు',
  'నీటి',
  'కుళాయి',
  'ನೀರು',
  'ನಲ್ಲಿ',
  'জল',
  'ট্যাপ',
  'पाणी',
  'नळ',
];

const PUBLIC_SPACE_KEYWORDS = [
  'park',
  'bench',
  'street',
  'bus',
  'footpath',
  'clean',
  'litter',
  'sweep',
  'पार्क',
  'बेंच',
  'सफाई',
  'फुटपाथ',
  'பூங்கா',
  'தூய்மை',
  'பேருந்து',
  'పార్క్',
  'శుభ్రత',
  'ఉద్యాన',
  'ಉದ್ಯಾನ',
  'ಸ್ವಚ್ಛತೆ',
  'পার্ক',
  'পরিচ্ছন্নতা',
  'उद्यान',
  'स्वच्छता',
];

const ENERGY_KEYWORDS = [
  'light',
  'energy',
  'power',
  'lamp',
  'corridor',
  'switch',
  'बिजली',
  'लाइट',
  'மின்சார',
  'విద్యుత్',
  'ದೀಪ',
  'আলো',
  'दिवे',
];

const STATUS_KEYWORDS = [
  'rank',
  'xp',
  'score',
  'streak',
  'level',
  'leaderboard',
  'badge',
  'progress',
  'स्टेटस',
  'स्कोर',
  'रैंक',
  'स्ट्रीक',
  'மதிப்பெண்',
  'தரவரிசை',
  'ర్యాంక్',
  'స్కోర్',
  'ಶ್ರೇಣಿ',
  'ಅಂಕ',
  'র‍্যাংক',
  'স্ট্রিক',
  'रँक',
];

const COMPLETION_KEYWORDS = [
  'i sorted',
  'i fixed',
  'i cleaned',
  'i cleared',
  'i did',
  'i completed',
  'finished',
  'done',
  'already',
  'logged',
  'अलग किया',
  'साफ किया',
  'ठीक किया',
  'பிரித்தேன்',
  'சுத்தம் செய்தேன்',
  'వేరు చేశాను',
  'ಬೇರ್ಪಡಿಸಿದ್ದೇನೆ',
  'আলাদা করেছি',
  'वेगळा केला',
];

export function interpretCivicSpeechLocal(
  utterance: string,
  language: LanguageCode,
  missions: Mission[],
  citizen: CitizenProfile,
  wardRank: number,
  explicitHint?: MissionCategory | 'status'
): VoiceIntentResult {
  const normalized = utterance.toLowerCase();
  const langConfig = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  const enConfig = LANGUAGES[0];

  const isCompletionReport = COMPLETION_KEYWORDS.some((kw) => normalized.includes(kw));

  let intent: MissionCategory | 'status' | undefined = explicitHint;

  if (!intent) {
    if (STATUS_KEYWORDS.some((kw) => normalized.includes(kw))) {
      intent = 'status';
    } else if (WATER_KEYWORDS.some((kw) => normalized.includes(kw))) {
      intent = 'water';
    } else if (WASTE_KEYWORDS.some((kw) => normalized.includes(kw))) {
      intent = 'waste';
    } else if (PUBLIC_SPACE_KEYWORDS.some((kw) => normalized.includes(kw))) {
      intent = 'public_space';
    } else if (ENERGY_KEYWORDS.some((kw) => normalized.includes(kw))) {
      intent = 'energy';
    }
  }

  if (intent === 'status') {
    const replyText = langConfig.replyTemplates.statusSummary
      .replace('{xp}', String(citizen.xp))
      .replace('{streak}', String(citizen.streakDays))
      .replace('{rank}', String(wardRank));

    const englishSpokenText = enConfig.replyTemplates.statusSummary
      .replace('{xp}', String(citizen.xp))
      .replace('{streak}', String(citizen.streakDays))
      .replace('{rank}', String(wardRank));

    return { replyText, englishSpokenText, detectedCategory: 'status' };
  }

  if (intent === 'waste' || intent === 'water' || intent === 'public_space' || intent === 'energy') {
    const categoryMissions = missions.filter((m) => m.category === intent);
    const uncompleted = categoryMissions.find((m) => !citizen.completedMissionIds.includes(m.id));
    const recommendedMission = uncompleted ?? categoryMissions[0];

    const templateMap: Record<MissionCategory, string> = {
      waste: langConfig.replyTemplates.wasteMission,
      water: langConfig.replyTemplates.waterMission,
      public_space: langConfig.replyTemplates.publicSpaceMission,
      energy: langConfig.replyTemplates.energyMission,
    };

    const enTemplateMap: Record<MissionCategory, string> = {
      waste: enConfig.replyTemplates.wasteMission,
      water: enConfig.replyTemplates.waterMission,
      public_space: enConfig.replyTemplates.publicSpaceMission,
      energy: enConfig.replyTemplates.energyMission,
    };

    const replyText =
      isCompletionReport && language === 'en-IN'
        ? `Well done. Upload a quick photo for "${recommendedMission.title}" below to claim ${recommendedMission.xpReward} XP.`
        : templateMap[intent];

    return {
      replyText,
      englishSpokenText: enTemplateMap[intent],
      recommendedMission,
      detectedCategory: intent,
      isCompletionReport,
    };
  }

  const nextRecommended =
    missions.find((m) => !citizen.completedMissionIds.includes(m.id)) ?? missions[0];

  return {
    replyText: langConfig.replyTemplates.fallback,
    englishSpokenText: `${enConfig.replyTemplates.fallback} Recommended mission: ${nextRecommended.title}.`,
    recommendedMission: nextRecommended,
  };
}

export async function encodeAudioBlobToWav(blob: Blob): Promise<Blob> {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return blob;

    const arrayBuffer = await blob.arrayBuffer();
    const ctx = new AudioCtx();
    try {
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      const targetRate = 16000;
      const numSamples = Math.max(1, Math.floor(audioBuffer.duration * targetRate));
      const offline = new OfflineAudioContext(1, numSamples, targetRate);
      const source = offline.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(offline.destination);
      source.start(0);
      const rendered = await offline.startRendering();
      const samples = rendered.getChannelData(0);

      const buffer = new ArrayBuffer(44 + samples.length * 2);
      const view = new DataView(buffer);

      const writeStr = (offset: number, str: string) => {
        for (let i = 0; i < str.length; i++) {
          view.setUint8(offset + i, str.charCodeAt(i));
        }
      };

      writeStr(0, 'RIFF');
      view.setUint32(4, 36 + samples.length * 2, true);
      writeStr(8, 'WAVE');
      writeStr(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, targetRate, true);
      view.setUint32(28, targetRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeStr(36, 'data');
      view.setUint32(40, samples.length * 2, true);

      let offset = 44;
      for (let i = 0; i < samples.length; i++) {
        const s = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }

      return new Blob([buffer], { type: 'audio/wav' });
    } finally {
      await ctx.close().catch(() => {});
    }
  } catch {
    return blob;
  }
}

let cachedServerVoiceSupport: boolean | null =
  typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io') ? false : null;
let pendingServerCheck: Promise<boolean> | null = null;

export function getCachedServerVoiceSupport(): boolean | null {
  return cachedServerVoiceSupport;
}

export async function checkServerVoiceSupport(): Promise<boolean> {
  if (cachedServerVoiceSupport !== null) {
    return cachedServerVoiceSupport;
  }
  if (pendingServerCheck) {
    return pendingServerCheck;
  }

  pendingServerCheck = (async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);
    try {
      const response = await fetch('./api/health', {
        method: 'GET',
        signal: controller.signal,
      });
      const contentType = response.headers.get('content-type') ?? '';
      if (!response.ok || !contentType.includes('application/json')) {
        cachedServerVoiceSupport = false;
        return false;
      }
      const data = (await response.json()) as { ok?: boolean; geminiConfigured?: boolean };
      cachedServerVoiceSupport = Boolean(data.ok && data.geminiConfigured);
      return cachedServerVoiceSupport;
    } catch {
      cachedServerVoiceSupport = false;
      return false;
    } finally {
      window.clearTimeout(timer);
      pendingServerCheck = null;
    }
  })();

  return pendingServerCheck;
}

export async function processVoiceTurnWithServer(params: {
  audioBlob?: Blob;
  text?: string;
  language: LanguageCode;
  missions: Mission[];
  citizen: CitizenProfile;
  wardRank: number;
  includeAudio: boolean;
  explicitHint?: MissionCategory | 'status';
}): Promise<VoiceIntentResult> {
  const langConfig = LANGUAGES.find((l) => l.code === params.language) ?? LANGUAGES[0];
  const serverAvailable = await checkServerVoiceSupport();

  if (serverAvailable) {
    let audioBase64: string | undefined;
    let mimeType: string | undefined;

    if (params.audioBlob && params.audioBlob.size > 0) {
      const cleanBlob = await encodeAudioBlobToWav(params.audioBlob);
      mimeType = cleanBlob.type || 'audio/wav';
      audioBase64 = await blobToBase64(cleanBlob);
    }

    try {
      const response = await fetch('./api/voice-turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType,
          text: params.text,
          language: params.language,
          languageName: langConfig.englishName,
          includeAudio: params.includeAudio,
          citizenSummary: {
            name: params.citizen.name,
            wardLabel: params.citizen.wardLabel,
            xp: params.citizen.xp,
            streakDays: params.citizen.streakDays,
            wardRank: params.wardRank,
            completedMissionIds: params.citizen.completedMissionIds,
          },
          missions: params.missions.map((m) => ({
            id: m.id,
            title: m.title,
            category: m.category,
            xpReward: m.xpReward,
            durationMinutes: m.durationMinutes,
          })),
        }),
      });

      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        throw new Error('FALLBACK_LOCAL');
      }

      const data = (await response.json()) as {
        error?: string;
        transcript?: string;
        replyText?: string;
        recommendedMissionId?: string;
        isCompletionReport?: boolean;
        audioWavBase64?: string | null;
      };

      if (!response.ok) {
        if ((response.status === 503 || response.status >= 500) && params.text?.trim()) {
          throw new Error('FALLBACK_LOCAL');
        }
        throw new Error(data.error || 'Voice request could not be completed.');
      }

      const recommendedMission = params.missions.find((m) => m.id === data.recommendedMissionId);
      const replyText = data.replyText ?? langConfig.replyTemplates.fallback;

      return {
        transcript: data.transcript ?? params.text,
        replyText,
        englishSpokenText: replyText,
        recommendedMission,
        isCompletionReport: data.isCompletionReport,
        audioWavBase64: data.audioWavBase64,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      const hasCapturedText = Boolean(params.text?.trim());
      const canFallbackLocally =
        hasCapturedText && (message === 'FALLBACK_LOCAL' || message.includes('Failed to fetch'));

      if (!canFallbackLocally) {
        throw err instanceof Error
          ? err
          : new Error('Unable to transcribe speech right now. Please try again.');
      }
    }
  }

  const cleanText = params.text?.trim();
  if (!cleanText) {
    throw new Error('No speech was captured. Tap the microphone and speak clearly, or type below.');
  }

  const localResult = interpretCivicSpeechLocal(
    cleanText,
    params.language,
    params.missions,
    params.citizen,
    params.wardRank,
    params.explicitHint
  );

  return {
    ...localResult,
    transcript: cleanText,
  };
}

export async function fetchServerTtsAudio(text: string): Promise<string | null> {
  if (!(await checkServerVoiceSupport())) {
    return null;
  }

  try {
    const response = await fetch('./api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    const contentType = response.headers.get('content-type') ?? '';
    if (!response.ok || !contentType.includes('application/json')) {
      return null;
    }
    const data = (await response.json()) as { audioWavBase64?: string };
    return data.audioWavBase64 ?? null;
  } catch {
    return null;
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Failed to read audio stream.'));
        return;
      }
      const commaIdx = reader.result.indexOf(',');
      resolve(commaIdx >= 0 ? reader.result.slice(commaIdx + 1) : reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to encode audio.'));
    reader.readAsDataURL(blob);
  });
}

let activeAudioElement: HTMLAudioElement | null = null;

export function playWavBase64Audio(
  base64Wav: string,
  onSpeakingChange?: (speaking: boolean) => void
): boolean {
  try {
    stopAllVoicePlayback();
    const audio = new Audio(`data:audio/wav;base64,${base64Wav}`);
    activeAudioElement = audio;
    audio.onplay = () => onSpeakingChange?.(true);
    audio.onended = () => {
      if (activeAudioElement === audio) activeAudioElement = null;
      onSpeakingChange?.(false);
    };
    audio.onerror = () => {
      if (activeAudioElement === audio) activeAudioElement = null;
      onSpeakingChange?.(false);
    };
    void audio.play();
    return true;
  } catch {
    onSpeakingChange?.(false);
    return false;
  }
}

export function stopAllVoicePlayback(): void {
  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
    } catch {
      // Ignore
    }
    activeAudioElement = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function isMediaRecorderSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

export function getVoiceCapability(language: LanguageCode): VoiceCapability {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { hasNativeVoice: false, voice: null };
  }
  const voices = window.speechSynthesis.getVoices();
  const targetLower = language.toLowerCase();
  const targetBase = targetLower.split('-')[0];

  const ranked = voices
    .filter((v) => !ROBOTIC_VOICE_PATTERN.test(v.name))
    .map((v) => {
      const vl = v.lang.toLowerCase();
      let score = -1;
      if (vl === targetLower) score = 50;
      else if (vl.startsWith(`${targetBase}-`) || vl === targetBase) score = 35;
      if (score > 0 && PREFERRED_VOICE_PATTERN.test(v.name)) score += 25;
      return { voice: v, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return ranked.length > 0
    ? { hasNativeVoice: true, voice: ranked[0].voice }
    : { hasNativeVoice: false, voice: null };
}

export function speakBrowserFallback(
  text: string,
  language: LanguageCode,
  englishFallbackText?: string,
  onSpeakingChange?: (speaking: boolean) => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onSpeakingChange?.(false);
    return;
  }
  const cap = getVoiceCapability(language);
  let speechText = text;
  let speechLang: string = language;
  let voice = cap.voice;

  if (!cap.hasNativeVoice && language !== 'en-IN') {
    const enCap = getVoiceCapability('en-IN');
    if (!enCap.voice || !englishFallbackText) {
      onSpeakingChange?.(false);
      return;
    }
    speechText = englishFallbackText;
    speechLang = enCap.voice.lang;
    voice = enCap.voice;
  }

  try {
    stopAllVoicePlayback();
    const formatted = speechText
      .replace(/·/g, ', ')
      .replace(/"/g, '')
      .replace(/#(\d+)/g, 'rank $1')
      .replace(/\bXP\b/g, 'points');

    const utterance = new SpeechSynthesisUtterance(formatted);
    utterance.lang = speechLang;
    utterance.rate = 0.96;
    if (voice) utterance.voice = voice;
    utterance.onstart = () => onSpeakingChange?.(true);
    utterance.onend = () => onSpeakingChange?.(false);
    utterance.onerror = () => onSpeakingChange?.(false);
    window.speechSynthesis.speak(utterance);
  } catch {
    onSpeakingChange?.(false);
  }
}
