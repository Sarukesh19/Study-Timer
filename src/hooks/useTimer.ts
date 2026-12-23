import { useCallback, useEffect, useRef, useState } from 'react';
import type { TimerMode } from '../types';

interface UseTimerOptions {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  roundsBeforeLongBreak: number;
  autoStartNext: boolean;
  onSessionComplete: (mode: TimerMode, durationMinutes: number) => void;
}

export function useTimer({
  focusMinutes,
  shortBreakMinutes,
  longBreakMinutes,
  roundsBeforeLongBreak,
  autoStartNext,
  onSessionComplete,
}: UseTimerOptions) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [isRunning, setIsRunning] = useState(false);
  const [completedRoundsInCycle, setCompletedRoundsInCycle] = useState(0);

  const getDurationForMode = useCallback(
    (m: TimerMode) => {
      if (m === 'focus') return Math.max(1, focusMinutes) * 60;
      if (m === 'short') return Math.max(1, shortBreakMinutes) * 60;
      return Math.max(1, longBreakMinutes) * 60;
    },
    [focusMinutes, shortBreakMinutes, longBreakMinutes]
  );

  const [secondsLeft, setSecondsLeft] = useState(() => getDurationForMode('focus'));
  const [hasStarted, setHasStarted] = useState(false);
  const endTimeRef = useRef<number | null>(null);
  const callbackRef = useRef(onSessionComplete);
  callbackRef.current = onSessionComplete;

  const totalSeconds = getDurationForMode(mode);

  // Sync duration when user updates settings while idle
  useEffect(() => {
    if (!isRunning && !hasStarted) {
      setSecondsLeft(getDurationForMode(mode));
    }
  }, [mode, focusMinutes, shortBreakMinutes, longBreakMinutes, isRunning, hasStarted, getDurationForMode]);

  const advanceMode = useCallback(
    (completed: boolean) => {
      setIsRunning(false);
      setHasStarted(false);
      endTimeRef.current = null;

      if (completed) {
        callbackRef.current(mode, Math.round(getDurationForMode(mode) / 60));
      }

      let nextMode: TimerMode = 'focus';
      let nextCycleCount = completedRoundsInCycle;

      if (mode === 'focus') {
        const incremented = completedRoundsInCycle + 1;
        if (incremented >= roundsBeforeLongBreak) {
          nextMode = 'long';
          nextCycleCount = 0;
        } else {
          nextMode = 'short';
          nextCycleCount = incremented;
        }
      } else {
        nextMode = 'focus';
      }

      setCompletedRoundsInCycle(nextCycleCount);
      setMode(nextMode);
      const nextDuration = getDurationForMode(nextMode);
      setSecondsLeft(nextDuration);

      if (completed && autoStartNext) {
        endTimeRef.current = Date.now() + nextDuration * 1000;
        setHasStarted(true);
        setIsRunning(true);
      }
    },
    [mode, completedRoundsInCycle, roundsBeforeLongBreak, autoStartNext, getDurationForMode]
  );

  // Drift-resistant interval using wall-clock timestamp (accurate across tab switches!)
  useEffect(() => {
    if (!isRunning) return;
    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    const tick = () => {
      if (!endTimeRef.current) return;
      const remaining = Math.max(0, (endTimeRef.current - Date.now()) / 1000);
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        advanceMode(true);
      }
    };

    const id = window.setInterval(tick, 200);
    const onVisibility = () => tick();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isRunning, advanceMode]);

  const start = useCallback(() => {
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setHasStarted(true);
    setIsRunning(true);
  }, [secondsLeft]);

  const pause = useCallback(() => {
    if (endTimeRef.current) {
      const remaining = Math.max(0, (endTimeRef.current - Date.now()) / 1000);
      setSecondsLeft(remaining);
    }
    endTimeRef.current = null;
    setIsRunning(false);
  }, []);

  const toggle = useCallback(() => {
    if (isRunning) pause();
    else start();
  }, [isRunning, pause, start]);

  const reset = useCallback(() => {
    endTimeRef.current = null;
    setIsRunning(false);
    setHasStarted(false);
    setSecondsLeft(getDurationForMode(mode));
  }, [mode, getDurationForMode]);

  const selectMode = useCallback(
    (next: TimerMode) => {
      endTimeRef.current = null;
      setIsRunning(false);
      setHasStarted(false);
      setMode(next);
      setSecondsLeft(getDurationForMode(next));
    },
    [getDurationForMode]
  );

  const skip = useCallback(() => advanceMode(false), [advanceMode]);

  const progress = totalSeconds > 0 ? Math.min(1, Math.max(0, 1 - secondsLeft / totalSeconds)) : 0;

  return {
    mode,
    secondsLeft,
    totalSeconds,
    progress,
    isRunning,
    hasStarted,
    completedRoundsInCycle,
    start,
    pause,
    toggle,
    reset,
    skip,
    selectMode,
  };
}
