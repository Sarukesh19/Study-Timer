import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { getGreeting } from '../../utils/date';
import { Avatar } from '../UI/Avatar';

export const Header: React.FC = () => {
  const { profile, theme, toggleTheme, streak, setPage, audio } = useStudio();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg)]/80 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="min-w-0">
        <p className="truncate font-display text-sm font-bold tracking-tight sm:text-base">
          {getGreeting(profile.name)}
        </p>
        <p className="hidden truncate text-xs text-[var(--ink-muted)] sm:block">
          {profile.name}&apos;s Study Space · Level {streak.stats.level} · {streak.stats.todaySessions} rounds today
        </p>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Streak pill */}
        <button
          type="button"
          onClick={() => setPage('analytics')}
          title="View study streak & analytics"
          className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs font-semibold transition-all hover:border-[var(--accent)]"
        >
          <Flame
            className={`h-3.5 w-3.5 ${
              streak.stats.currentStreak > 0
                ? 'animate-flame text-[var(--accent)]'
                : 'text-[var(--ink-muted)]'
            }`}
          />
          <span className="font-mono tabular-nums">{streak.stats.currentStreak}</span>
          <span className="hidden text-[var(--ink-muted)] sm:inline">day</span>
        </button>

        {/* Quick mute */}
        <button
          type="button"
          onClick={() => (audio.activeCount > 0 ? audio.toggleMuteAll() : setPage('sounds'))}
          title={audio.muted ? 'Unmute ambient mix (M)' : 'Ambient sounds (M)'}
          aria-label="Toggle ambient sound"
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
            audio.activeCount > 0 && !audio.muted
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
          }`}
        >
          {audio.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        {/* Animated Sun / Moon Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          role="switch"
          aria-checked={theme === 'dark'}
          aria-label="Toggle light and dark theme"
          className="relative flex h-9 w-[62px] items-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] p-1 transition-colors hover:border-[var(--border-strong)]"
        >
          <Sun className="ml-1 h-3.5 w-3.5 text-[var(--ink-muted)]" />
          <Moon className="ml-auto mr-1 h-3.5 w-3.5 text-[var(--ink-muted)]" />
          <motion.span
            layout
            transition={{ type: 'spring', stiffness: 500, damping: 32 }}
            className="absolute top-1 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--bg)] shadow-md"
            style={{ left: theme === 'dark' ? 'calc(100% - 32px)' : '4px' }}
          >
            {theme === 'dark' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
          </motion.span>
        </button>

        {/* Profile Avatar */}
        <button
          type="button"
          onClick={() => setPage('profile')}
          aria-label="Open profile"
          className="rounded-full transition-transform hover:scale-105"
        >
          <Avatar profile={profile} size="sm" glow={pageGlow(streak.stats.currentStreak)} />
        </button>
      </div>
    </header>
  );
};

function pageGlow(streak: number) {
  return streak > 0;
}
