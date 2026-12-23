import rainyNightImg from '../assets/images/rainy-night.jpg';
import cozyCafeImg from '../assets/images/cozy-cafe.jpg';
import midnightLibraryImg from '../assets/images/midnight-library.jpg';
import sunsetStudioImg from '../assets/images/sunset-studio.jpg';
import forestCabinImg from '../assets/images/forest-cabin.jpg';
import spaceStationImg from '../assets/images/space-station.jpg';
import benPhotoImg from '../assets/images/ben-photo.jpg';

import type {
  AccentId,
  AchievementDef,
  AppSettings,
  EnvironmentConfig,
  ProfileData,
  SoundConfig,
  SoundPreset,
} from '../types';

export const APP_META = {
  brandName: "Ben's Study Space",
  shortName: 'Ben',
  tagline: 'Calm focus, kinetic craft.',
};

export const DEFAULT_PROFILE_PHOTO = benPhotoImg;

export const DEFAULT_PROFILE: ProfileData = {
  name: 'Ben',
  title: 'Student & Lifelong Learner',
  bio: '',
  photoDataUrl: null,
  useDefaultPhoto: true,
  studyGoals: ['Stay consistent every day', 'Master core fundamentals'],
  interests: ['Lo-Fi Beats', 'Deep Work', 'Clean Design'],
  favouriteSubjects: ['Data Structures', 'Python', 'Software Engineering'],
  motto: 'Small focused rounds build big results.',
};

export const DEFAULT_SETTINGS: AppSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  roundsBeforeLongBreak: 4,
  dailyGoalSessions: 6,
  autoStartNext: false,
  soundNotifications: true,
  animationsEnabled: true,
  accent: 'purple',
  environmentId: 'rainy-night',
  dayNightOverride: 'auto',
  challengeMinutes: 90,
};

export const ACCENT_OPTIONS: Array<{
  id: AccentId;
  label: string;
  hex: string;
  description: string;
}> = [
  { id: 'purple', label: 'Electric Purple', hex: '#A855F7', description: 'Midnight studio glow' },
  { id: 'lime', label: 'Neon Lime', hex: '#C4F135', description: 'High-contrast energy' },
  { id: 'lavender', label: 'Soft Lavender', hex: '#C4B5FD', description: 'Calm twilight tint' },
];

export const ENVIRONMENTS: EnvironmentConfig[] = [
  {
    id: 'rainy-night',
    name: 'Rainy Night',
    tagline: 'City skyline glow behind streaked glass',
    image: rainyNightImg,
    overlayGradient:
      'linear-gradient(135deg, rgba(10,10,10,0.78) 0%, rgba(24,18,36,0.48) 55%, rgba(10,10,10,0.82) 100%)',
    glowColor: '#A855F7',
    effects: ['rain', 'steam', 'clouds'],
    defaultMix: { lofi: 0.55, rain: 0.65, thunder: 0.28 },
    ambientNote: 'Lo-fi chords + window drizzle',
    isNight: true,
  },
  {
    id: 'cozy-cafe',
    name: 'Cozy Café',
    tagline: 'Corner booth, warm pendant lamps & espresso',
    image: cozyCafeImg,
    overlayGradient:
      'linear-gradient(135deg, rgba(10,10,10,0.76) 0%, rgba(30,24,22,0.45) 55%, rgba(10,10,10,0.82) 100%)',
    glowColor: '#C4B5FD',
    effects: ['rain', 'steam'],
    defaultMix: { lofi: 0.48, cafe: 0.58, rain: 0.35 },
    ambientNote: 'Soft murmur + warm latte steam',
    isNight: true,
  },
  {
    id: 'midnight-library',
    name: 'Midnight Library',
    tagline: 'Quiet stacks & moonlit arched windows',
    image: midnightLibraryImg,
    overlayGradient:
      'linear-gradient(135deg, rgba(10,10,10,0.8) 0%, rgba(22,18,38,0.48) 55%, rgba(10,10,10,0.84) 100%)',
    glowColor: '#C4B5FD',
    effects: ['stars', 'steam', 'clouds'],
    defaultMix: { typing: 0.32, 'white-noise': 0.28, lofi: 0.38 },
    ambientNote: 'Pages, gentle keys & hush',
    isNight: true,
  },
  {
    id: 'sunset-studio',
    name: 'Sunset Studio',
    tagline: 'Drifting dusk clouds over rooftops',
    image: sunsetStudioImg,
    overlayGradient:
      'linear-gradient(135deg, rgba(10,10,10,0.68) 0%, rgba(44,24,62,0.38) 55%, rgba(10,10,10,0.76) 100%)',
    glowColor: '#A855F7',
    effects: ['clouds', 'steam'],
    defaultMix: { lofi: 0.62, ocean: 0.32 },
    ambientNote: 'Twilight chords + breezy calm',
    isNight: false,
  },
  {
    id: 'forest-cabin',
    name: 'Forest Cabin',
    tagline: 'Misty pines, soft rain & warm lantern light',
    image: forestCabinImg,
    overlayGradient:
      'linear-gradient(135deg, rgba(10,10,10,0.74) 0%, rgba(20,28,22,0.45) 55%, rgba(10,10,10,0.82) 100%)',
    glowColor: '#C4F135',
    effects: ['rain', 'fireflies', 'steam'],
    defaultMix: { forest: 0.65, fireplace: 0.45, rain: 0.4 },
    ambientNote: 'Crackling fire + pine breeze',
    isNight: true,
  },
  {
    id: 'space-station',
    name: 'Space Station',
    tagline: 'Orbital study nook overlooking Earth',
    image: spaceStationImg,
    overlayGradient:
      'linear-gradient(135deg, rgba(10,10,10,0.78) 0%, rgba(20,16,42,0.48) 55%, rgba(10,10,10,0.86) 100%)',
    glowColor: '#C4F135',
    effects: ['stars', 'clouds'],
    defaultMix: { 'white-noise': 0.42, lofi: 0.5 },
    ambientNote: 'Velvet cabin hum + cosmic calm',
    isNight: true,
  },
];

export const SOUNDS: SoundConfig[] = [
  { id: 'lofi', name: 'Lo-fi Beats', description: 'Warm Rhodes chords & soft kick', defaultVolume: 0.55 },
  { id: 'rain', name: 'Rain', description: 'Gentle window-pane drizzle', defaultVolume: 0.6 },
  { id: 'thunder', name: 'Thunder', description: 'Distant rolling storm clouds', defaultVolume: 0.35 },
  { id: 'cafe', name: 'Café Ambience', description: 'Cozy soft room murmur', defaultVolume: 0.5 },
  { id: 'fireplace', name: 'Fireplace', description: 'Warm hearth & light crackle', defaultVolume: 0.48 },
  { id: 'forest', name: 'Forest Sounds', description: 'Evening breeze through pines', defaultVolume: 0.52 },
  { id: 'ocean', name: 'Ocean Waves', description: 'Slow rhythmic coastal surf', defaultVolume: 0.5 },
  { id: 'typing', name: 'Keyboard Typing', description: 'Soft mechanical focus cadence', defaultVolume: 0.35 },
  { id: 'white-noise', name: 'White Noise', description: 'Smooth high-rolled focus bed', defaultVolume: 0.32 },
];

export const DEFAULT_SOUND_PRESETS: SoundPreset[] = [
  {
    id: 'rainy-cafe',
    name: 'Rainy Café',
    description: 'Cozy afternoon drizzle & espresso room tone',
    levels: { lofi: 0.45, rain: 0.62, cafe: 0.55 },
  },
  {
    id: 'deep-focus',
    name: 'Deep Focus',
    description: 'Minimal texture for algorithmic flow',
    levels: { 'white-noise': 0.36, typing: 0.25, lofi: 0.32 },
  },
  {
    id: 'midnight-study',
    name: 'Midnight Study',
    description: 'Late-night chords, rain & distant thunder',
    levels: { lofi: 0.6, rain: 0.58, thunder: 0.34, fireplace: 0.28 },
  },
  {
    id: 'cabin-retreat',
    name: 'Cabin Retreat',
    description: 'Pines, hearth & soft rain',
    levels: { forest: 0.62, fireplace: 0.54, rain: 0.3 },
  },
];

export const SUBJECT_PRESETS = [
  'Data Structures',
  'Python',
  'Java',
  'Software Engineering',
  'Mathematics',
  'Design',
  'Reading',
];

export const MOTIVATIONAL_QUOTES = [
  'Focus is a superpower you train one quiet round at a time.',
  'Momentum loves consistency more than intensity.',
  'Clear desk, calm mind, steady progress.',
  'Do the next small step cleanly — the rest follows.',
  'Deep work feels slow for five minutes, then effortless.',
  'Your future self is grateful for the focus you protect today.',
  'Quiet hours compound into loud results.',
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-round',
    title: 'First Spark',
    description: 'Complete your first focus session',
    icon: 'sparkles',
    check: (s) => s.totalSessions >= 1,
  },
  {
    id: 'five-sessions',
    title: 'Getting Locked In',
    description: 'Finish 5 total focus sessions',
    icon: 'target',
    check: (s) => s.totalSessions >= 5,
  },
  {
    id: 'three-day-streak',
    title: '3-Day Rhythm',
    description: 'Maintain a 3-day study streak',
    icon: 'flame',
    check: (s) => s.longestStreak >= 3,
  },
  {
    id: 'seven-day-streak',
    title: 'Unstoppable Week',
    description: 'Keep a 7-day study streak alive',
    icon: 'crown',
    check: (s) => s.longestStreak >= 7,
  },
  {
    id: 'ten-hours',
    title: 'Deep Work Scholar',
    description: 'Record 10 total study hours',
    icon: 'clock',
    check: (s) => s.totalMinutes >= 600,
  },
  {
    id: 'task-finisher',
    title: 'Checklist Closer',
    description: 'Complete 5 study tasks',
    icon: 'check-circle',
    check: (s) => s.completedTasks >= 5,
  },
  {
    id: 'daily-six',
    title: 'Power Day',
    description: 'Finish 6 rounds in a single day',
    icon: 'zap',
    check: (s) => s.todaySessions >= 6,
  },
  {
    id: 'level-five',
    title: 'Level 5 Scholar',
    description: 'Reach Study Level 5',
    icon: 'award',
    check: (s) => s.level >= 5,
  },
];
