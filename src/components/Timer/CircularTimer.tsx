import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { formatClock } from '../../utils/date';
import type { TimerMode } from '../../types';

interface CircularTimerProps {
  immersive?: boolean;
  onToggleFullscreen?: () => void;
}

const MODE_LABELS: Array<{ id: TimerMode; label: string }> = [
  { id: 'focus', label: 'Focus' },
  { id: 'short', label: 'Short Break' },
  { id: 'long', label: 'Long Break' },
];

export const CircularTimer: React.FC<CircularTimerProps> = ({
  immersive = false,
  onToggleFullscreen,
}) => {
  const { timer, settings, updateSettings, activeTask, setPage } = useStudio();
  const [showCustom, setShowCustom] = useState(false);

  const size = immersive ? 340 : 284;
  const strokeWidth = immersive ? 12 : 10;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - timer.progress);

  const statusText = timer.isRunning
    ? timer.mode === 'focus'
      ? 'Deep Focus Active'
      : 'Recharging'
    : timer.hasStarted
      ? 'Paused'
      : timer.mode === 'focus'
        ? 'Ready to Focus'
        : 'Ready for Break';

  return (
    <div className="flex flex-col items-center">
      {/* Mode Switcher Pills */}
      <div
        role="tablist"
        aria-label="Pomodoro timer modes"
        className={`mb-6 inline-flex items-center gap-1 rounded-full border p-1 backdrop-blur-md ${
          immersive
            ? 'border-white/20 bg-black/35'
            : 'border-white/15 bg-black/40'
        }`}
      >
        {MODE_LABELS.map((m) => {
          const active = timer.mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => timer.selectMode(m.id)}
              className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                active ? 'text-[var(--accent-ink)]' : 'text-white/75 hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={immersive ? 'immersiveModePill' : 'heroModePill'}
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[var(--accent)] shadow-glow"
                />
              )}
              <span className="relative z-10">{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Circular Glowing Progress Ring */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: `min(${size}px, 78vw)`, height: `min(${size}px, 78vw)` }}
      >
        {/* Outer soft radial glow */}
        <motion.div
          animate={{
            opacity: timer.isRunning ? [0.22, 0.42, 0.22] : 0.16,
            scale: timer.isRunning ? [0.96, 1.04, 0.96] : 1,
          }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-4 rounded-full blur-2xl"
          style={{ background: 'var(--accent)' }}
        />

        <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 h-full w-full -rotate-90">
          <defs>
            <filter id="timerGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="rgba(10,10,10,0.42)"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.35, ease: 'linear' }}
            filter="url(#timerGlow)"
          />
        </svg>

        {/* Inside digits */}
        <div className="relative z-10 flex flex-col items-center px-4 text-center text-white">
          <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-white/80">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                timer.isRunning ? 'animate-pulse bg-[var(--accent)]' : 'bg-white/40'
              }`}
            />
            {statusText}
          </span>

          <span
            className={`font-display font-bold tracking-tight tabular-nums leading-none ${
              immersive ? 'text-6xl sm:text-7xl' : 'text-5xl sm:text-6xl'
            }`}
            aria-live="polite"
          >
            {formatClock(timer.secondsLeft)}
          </span>

          {/* Cycle round indicator dots */}
          <div className="mt-3.5 flex items-center gap-2" aria-label="Completed rounds in cycle">
            {Array.from({ length: settings.roundsBeforeLongBreak }).map((_, idx) => {
              const done = idx < timer.completedRoundsInCycle;
              const current = idx === timer.completedRoundsInCycle && timer.mode === 'focus';
              return (
                <span
                  key={idx}
                  className={`h-2 w-2 rounded-full transition-all ${
                    done
                      ? 'bg-[var(--accent)] shadow-[0_0_8px_var(--accent-glow)]'
                      : current
                        ? 'scale-125 border border-[var(--accent)] bg-white/30'
                        : 'bg-white/25'
                  }`}
                />
              );
            })}
          </div>

          {activeTask && (
            <p className="mt-2.5 max-w-[190px] truncate text-[11px] text-white/75">
              <Sparkles className="mr-1 inline h-3 w-3 text-[var(--accent)]" />
              {activeTask.title}
            </p>
          )}
        </div>
      </div>

      {/* Main Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={timer.reset}
          title="Reset (R)"
          aria-label="Reset timer"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-colors hover:border-white/45 hover:bg-black/60"
        >
          <RotateCcw className="h-4 w-4" />
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={timer.toggle}
          className="flex h-14 min-w-[164px] items-center justify-center gap-2.5 rounded-full bg-[var(--accent)] px-7 font-display text-sm font-bold text-[var(--accent-ink)] shadow-glow transition-all"
        >
          {timer.isRunning ? (
            <>
              <Pause className="h-4 w-4 fill-current" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>{timer.hasStarted ? 'Resume' : 'Start Session'}</span>
            </>
          )}
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={timer.skip}
          title="Skip session"
          aria-label="Skip session"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-colors hover:border-white/45 hover:bg-black/60"
        >
          <SkipForward className="h-4 w-4" />
        </motion.button>

        {!immersive && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setPage('focus')}
            title="Full-screen Focus Mode (F)"
            aria-label="Enter focus mode"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-colors hover:border-[var(--accent)]"
          >
            <Maximize2 className="h-4 w-4" />
          </motion.button>
        )}

        {immersive && onToggleFullscreen && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={onToggleFullscreen}
            title="Exit Focus Mode"
            aria-label="Exit focus mode"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-colors hover:border-[var(--accent)]"
          >
            <Minimize2 className="h-4 w-4" />
          </motion.button>
        )}
      </div>

      {/* Quick toggles row */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-white/80">
        <button
          type="button"
          onClick={() => updateSettings({ autoStartNext: !settings.autoStartNext })}
          className={`rounded-full border px-3 py-1 backdrop-blur-md transition-colors ${
            settings.autoStartNext
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-white'
              : 'border-white/15 bg-black/30 hover:border-white/35'
          }`}
        >
          Auto-start: {settings.autoStartNext ? 'On' : 'Off'}
        </button>

        <button
          type="button"
          onClick={() => setShowCustom((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-3 py-1 backdrop-blur-md transition-colors hover:border-white/35"
        >
          <SlidersHorizontal className="h-3 w-3" />
          <span>Custom mins</span>
        </button>
      </div>

      {showCustom && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 grid w-full max-w-sm grid-cols-3 gap-2 rounded-2xl border border-white/15 bg-black/60 p-3 backdrop-blur-xl"
        >
          {[
            { label: 'Focus', key: 'focusMinutes' as const, val: settings.focusMinutes },
            { label: 'Short', key: 'shortBreakMinutes' as const, val: settings.shortBreakMinutes },
            { label: 'Long', key: 'longBreakMinutes' as const, val: settings.longBreakMinutes },
          ].map((item) => (
            <label key={item.key} className="flex flex-col gap-1 text-center text-[11px] text-white/75">
              <span>{item.label}</span>
              <input
                type="number"
                min={1}
                max={120}
                value={item.val}
                onChange={(e) =>
                  updateSettings({
                    [item.key]: Math.max(1, Math.min(120, Number(e.target.value) || 1)),
                  })
                }
                className="w-full rounded-xl border border-white/15 bg-white/10 px-2 py-1.5 text-center font-mono text-sm font-bold text-white outline-none focus:border-[var(--accent)]"
              />
            </label>
          ))}
        </motion.div>
      )}
    </div>
  );
};
