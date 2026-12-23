export type PageId =
  | 'dashboard'
  | 'focus'
  | 'sounds'
  | 'tasks'
  | 'analytics'
  | 'profile'
  | 'settings';

export type TimerMode = 'focus' | 'short' | 'long';

export type EnvironmentId =
  | 'rainy-night'
  | 'cozy-cafe'
  | 'midnight-library'
  | 'sunset-studio'
  | 'forest-cabin'
  | 'space-station';

export type AccentId = 'purple' | 'lime' | 'lavender';

export type ThemeMode = 'dark' | 'light';

export type SoundId =
  | 'lofi'
  | 'rain'
  | 'thunder'
  | 'cafe'
  | 'fireplace'
  | 'forest'
  | 'ocean'
  | 'typing'
  | 'white-noise';

export interface EnvironmentConfig {
  id: EnvironmentId;
  name: string;
  tagline: string;
  image: string;
  overlayGradient: string;
  glowColor: string;
  effects: Array<'rain' | 'steam' | 'stars' | 'clouds' | 'fireflies'>;
  defaultMix: Partial<Record<SoundId, number>>;
  ambientNote: string;
  isNight: boolean;
}

export interface SoundConfig {
  id: SoundId;
  name: string;
  description: string;
  defaultVolume: number;
}

export interface SoundPreset {
  id: string;
  name: string;
  description: string;
  levels: Partial<Record<SoundId, number>>;
  isCustom?: boolean;
}

export type TaskPriority = 'high' | 'medium' | 'low';

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  estimatedRounds: number;
  completedRounds: number;
  completed: boolean;
  createdAt: string;
}

export interface StudySession {
  id: string;
  dateKey: string; // YYYY-MM-DD
  startedAt: string;
  durationMinutes: number;
  mode: TimerMode;
  subject: string;
  taskId?: string;
  taskTitle?: string;
  environmentId: EnvironmentId;
}

export interface ProfileData {
  name: string;
  title: string;
  bio: string;
  photoDataUrl: string | null;
  useDefaultPhoto: boolean;
  studyGoals: string[];
  interests: string[];
  favouriteSubjects: string[];
  motto: string;
}

export interface AppSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  roundsBeforeLongBreak: number;
  dailyGoalSessions: number;
  autoStartNext: boolean;
  soundNotifications: boolean;
  animationsEnabled: boolean;
  accent: AccentId;
  environmentId: EnvironmentId;
  dayNightOverride: 'auto' | 'day' | 'night';
  challengeMinutes: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  check: (stats: ComputedStats) => boolean;
}

export interface ComputedStats {
  currentStreak: number;
  longestStreak: number;
  totalSessions: number;
  totalMinutes: number;
  todaySessions: number;
  todayMinutes: number;
  completedTasks: number;
  mostStudiedSubject: string;
  avgSessionMinutes: number;
  xp: number;
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
}
