import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  ENVIRONMENTS,
  MOTIVATIONAL_QUOTES,
} from '../config/defaults';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTheme } from '../hooks/useTheme';
import { useTimer } from '../hooks/useTimer';
import { useAudio } from '../hooks/useAudio';
import { useStreak } from '../hooks/useStreak';
import { getDateKey } from '../utils/date';
import { audioEngine } from '../utils/audioEngine';
import type {
  AppSettings,
  EnvironmentConfig,
  EnvironmentId,
  PageId,
  ProfileData,
  StudySession,
  StudyTask,
  TimerMode,
} from '../types';

interface ToastState {
  id: number;
  message: string;
}

interface StudioContextValue {
  page: PageId;
  setPage: (p: PageId) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
  profile: ProfileData;
  updateProfile: (patch: Partial<ProfileData>) => void;
  environment: EnvironmentConfig;
  setEnvironment: (id: EnvironmentId, applyDefaultAudio?: boolean) => void;
  tasks: StudyTask[];
  activeTaskId: string | null;
  activeTask: StudyTask | null;
  setActiveTaskId: (id: string | null) => void;
  addTask: (task: Omit<StudyTask, 'id' | 'completed' | 'completedRounds' | 'createdAt'>) => void;
  updateTask: (id: string, patch: Partial<StudyTask>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  sessions: StudySession[];
  clearAllData: () => void;
  timer: ReturnType<typeof useTimer>;
  audio: ReturnType<typeof useAudio>;
  streak: ReturnType<typeof useStreak>;
  quote: string;
  nextQuote: () => void;
  toast: ToastState | null;
  showToast: (msg: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export const StudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [page, setPage] = useState<PageId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage<boolean>('bss_sidebar_collapsed', false);
  const [settings, setSettings, resetSettings] = useLocalStorage<AppSettings>('bss_settings_v1', DEFAULT_SETTINGS);
  const [profile, setProfile] = useLocalStorage<ProfileData>('bss_profile_v1', DEFAULT_PROFILE);
  const [tasks, setTasks] = useLocalStorage<StudyTask[]>('bss_tasks_v1', []);
  const [activeTaskId, setActiveTaskId] = useLocalStorage<string | null>('bss_active_task', null);
  const [sessions, setSessions] = useLocalStorage<StudySession[]>('bss_sessions_v1', []);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [toast, setToast] = useState<ToastState | null>(null);

  const { theme, toggleTheme } = useTheme(settings.accent);
  const audio = useAudio();
  const streak = useStreak(sessions, tasks);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3600);
  }, []);

  const activeTask = tasks.find((t) => t.id === activeTaskId) || null;
  const environment =
    ENVIRONMENTS.find((e) => e.id === settings.environmentId) || ENVIRONMENTS[0];

  const handleSessionComplete = useCallback(
    (completedMode: TimerMode, durationMinutes: number) => {
      if (settings.soundNotifications) {
        audioEngine.playNotificationChime(completedMode === 'focus' ? 'focus' : 'break');
      }

      if (completedMode === 'focus') {
        const newSession: StudySession = {
          id: `ses-${Date.now()}`,
          dateKey: getDateKey(),
          startedAt: new Date().toISOString(),
          durationMinutes,
          mode: 'focus',
          subject: activeTask?.subject || 'General',
          taskId: activeTask?.id,
          taskTitle: activeTask?.title,
          environmentId: settings.environmentId,
        };
        setSessions((prev) => [newSession, ...prev]);

        if (activeTask) {
          setTasks((prev) =>
            prev.map((t) =>
              t.id === activeTask.id ? { ...t, completedRounds: t.completedRounds + 1 } : t
            )
          );
        }

        if (settings.animationsEnabled) {
          confetti({
            particleCount: 68,
            spread: 70,
            origin: { y: 0.62 },
            colors: ['#A855F7', '#C4F135', '#C4B5FD', '#FFFFFF'],
          });
        }
        showToast(`Focus round complete (+${durationMinutes}m logged)`);
      } else {
        showToast('Break finished — ready when you are.');
      }
    },
    [settings.soundNotifications, settings.environmentId, settings.animationsEnabled, activeTask, setSessions, setTasks, showToast]
  );

  const timer = useTimer({
    focusMinutes: settings.focusMinutes,
    shortBreakMinutes: settings.shortBreakMinutes,
    longBreakMinutes: settings.longBreakMinutes,
    roundsBeforeLongBreak: settings.roundsBeforeLongBreak,
    autoStartNext: settings.autoStartNext,
    onSessionComplete: handleSessionComplete,
  });

  // Update browser tab title while timer runs
  useEffect(() => {
    if (timer.isRunning) {
      const m = Math.floor(Math.ceil(timer.secondsLeft) / 60);
      const s = Math.ceil(timer.secondsLeft) % 60;
      const clock = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      document.title = `${clock} • ${timer.mode === 'focus' ? 'Focus' : 'Break'} — ${profile.name}'s Study Space`;
    } else {
      document.title = `${profile.name}'s Study Space — Lo-Fi Focus & Productivity`;
    }
  }, [timer.isRunning, timer.secondsLeft, timer.mode, profile.name]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        timer.toggle();
      } else if (e.key.toLowerCase() === 'r') {
        timer.reset();
      } else if (e.key.toLowerCase() === 'm') {
        audio.toggleMuteAll();
      } else if (e.key.toLowerCase() === 'f') {
        setPage((p) => (p === 'focus' ? 'dashboard' : 'focus'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [timer, audio]);

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => setSettings((prev) => ({ ...prev, ...patch })),
    [setSettings]
  );

  const updateProfile = useCallback(
    (patch: Partial<ProfileData>) => setProfile((prev) => ({ ...prev, ...patch })),
    [setProfile]
  );

  const setEnvironment = useCallback(
    (id: EnvironmentId, applyDefaultAudio = false) => {
      updateSettings({ environmentId: id });
      const env = ENVIRONMENTS.find((e) => e.id === id);
      if (env && applyDefaultAudio) {
        audio.applyMix(env.defaultMix, null);
        showToast(`Switched to ${env.name}`);
      }
    },
    [updateSettings, audio, showToast]
  );

  const addTask = useCallback(
    (task: Omit<StudyTask, 'id' | 'completed' | 'completedRounds' | 'createdAt'>) => {
      const newTask: StudyTask = {
        ...task,
        id: `task-${Date.now()}`,
        completed: false,
        completedRounds: 0,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
      if (!activeTaskId) setActiveTaskId(newTask.id);
      showToast('Task added to your study queue');
    },
    [setTasks, activeTaskId, setActiveTaskId, showToast]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<StudyTask>) => {
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    },
    [setTasks]
  );

  const deleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      if (activeTaskId === id) setActiveTaskId(null);
      showToast('Task removed');
    },
    [setTasks, activeTaskId, setActiveTaskId, showToast]
  );

  const toggleTaskComplete = useCallback(
    (id: string) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
      );
    },
    [setTasks]
  );

  const clearAllData = useCallback(() => {
    setSessions([]);
    setTasks([]);
    setActiveTaskId(null);
    resetSettings();
    showToast('Study history and tasks cleared');
  }, [setSessions, setTasks, setActiveTaskId, resetSettings, showToast]);

  const nextQuote = useCallback(
    () => setQuoteIdx((i) => (i + 1) % MOTIVATIONAL_QUOTES.length),
    []
  );

  return (
    <StudioContext.Provider
      value={{
        page,
        setPage,
        theme,
        toggleTheme,
        settings,
        updateSettings,
        resetSettings,
        profile,
        updateProfile,
        environment,
        setEnvironment,
        tasks,
        activeTaskId,
        activeTask,
        setActiveTaskId,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        sessions,
        clearAllData,
        timer,
        audio,
        streak,
        quote: MOTIVATIONAL_QUOTES[quoteIdx],
        nextQuote,
        toast,
        showToast,
        sidebarCollapsed,
        setSidebarCollapsed,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
};

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
