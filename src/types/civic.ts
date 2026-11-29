export type LanguageCode =
  | 'en-IN'
  | 'hi-IN'
  | 'ta-IN'
  | 'te-IN'
  | 'kn-IN'
  | 'bn-IN'
  | 'mr-IN';

export type MissionCategory = 'waste' | 'water' | 'public_space' | 'energy';

export type MissionDifficulty = 'Quick Action' | 'Daily Habit' | 'Neighbourhood Drive';

export type ActiveSection = 'missions' | 'voice' | 'neighbourhoods' | 'impact';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  greeting: string;
  voicePromptHint: string;
  sampleCommands: Array<{
    label: string;
    spokenText: string;
    intentHint: MissionCategory | 'status';
  }>;
  replyTemplates: {
    wasteMission: string;
    waterMission: string;
    publicSpaceMission: string;
    energyMission: string;
    statusSummary: string;
    fallback: string;
  };
}

export interface Mission {
  id: string;
  title: string;
  localizedTitle: Partial<Record<LanguageCode, string>>;
  category: MissionCategory;
  difficulty: MissionDifficulty;
  durationMinutes: number;
  xpReward: number;
  impactMetric: {
    type: 'waste_kg' | 'water_litres' | 'public_sqm' | 'energy_kwh';
    value: number;
    unitLabel: string;
  };
  wardTag: string;
  description: string;
  verificationCriteria: string[];
  imageKey: 'waste' | 'water' | 'public_space' | 'park';
  completedCount: number;
}

export interface EvidenceSubmission {
  id: string;
  missionId: string;
  missionTitle: string;
  category: MissionCategory;
  note: string;
  wardName: string;
  photoDataUrl: string;
  photoFileName: string;
  timestamp: string;
  xpAwarded: number;
  impactDelta: number;
  impactUnit: string;
  verificationSteps: string[];
}

export interface BadgeItem {
  id: string;
  name: string;
  criteria: string;
  category: MissionCategory | 'streak' | 'community';
  targetValue: number;
  metricKey: 'missionsCompleted' | 'streakDays' | 'wasteKg' | 'waterLitres' | 'publicSqm' | 'drivesJoined';
  emblemType: 'segregation' | 'water' | 'streak' | 'park' | 'voice' | 'warden';
}

export interface CollaborativeDrive {
  id: string;
  title: string;
  ward: string;
  city: string;
  category: MissionCategory;
  summary: string;
  currentProgress: number;
  targetGoal: number;
  unit: string;
  participants: number;
  deadlineLabel: string;
  joined: boolean;
}

export interface NeighbourhoodWard {
  id: string;
  wardName: string;
  city: string;
  activeCitizens: number;
  weeklyXp: number;
  wasteDivertedKg: number;
  waterSavedLitres: number;
  avgStreakDays: number;
  isUserWard?: boolean;
}

export interface DailyActivityPoint {
  dayLabel: string;
  actionsCount: number;
  xpEarned: number;
}

export interface CitizenProfile {
  name: string;
  wardId: string;
  wardLabel: string;
  city: string;
  preferredLanguage: LanguageCode;
  xp: number;
  streakDays: number;
  missionsCompleted: number;
  wasteKg: number;
  waterLitres: number;
  publicSqm: number;
  energyKwh: number;
  voiceQueriesCount: number;
  drivesJoined: string[];
  completedMissionIds: string[];
  submissions: EvidenceSubmission[];
  dailyHistory: DailyActivityPoint[];
}

export interface VoiceTranscriptEntry {
  id: string;
  speaker: 'citizen' | 'assistant';
  language: LanguageCode;
  text: string;
  timestamp: string;
  recommendedMissionId?: string;
}
