import React from 'react';
import { motion } from 'framer-motion';
import { Award, CheckCircle2, Clock, Crown, Flame, Sparkles, Target, Zap } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { formatHours } from '../../utils/date';

const BADGE_ICONS: Record<string, React.FC<{ className?: string }>> = {
  sparkles: Sparkles,
  target: Target,
  flame: Flame,
  crown: Crown,
  clock: Clock,
  'check-circle': CheckCircle2,
  zap: Zap,
  award: Award,
};

const LEVEL_CLASSES = [
  'bg-black/10 dark:bg-white/[0.06]',
  'bg-[var(--accent)]/25',
  'bg-[var(--accent)]/45',
  'bg-[var(--accent)]/70',
  'bg-[var(--accent)] shadow-[0_0_8px_var(--accent-glow)]',
];

export const StreakWidget: React.FC<{ showBadges?: boolean }> = ({ showBadges = false }) => {
  const { streak, settings } = useStudio();
  const { stats, heatmapDays, unlockedAchievements, allAchievements } = streak;

  const dailyPct = Math.min(100, Math.round((stats.todaySessions / Math.max(1, settings.dailyGoalSessions)) * 100));
  const challengePct = Math.min(100, Math.round((stats.todayMinutes / Math.max(1, settings.challengeMinutes)) * 100));

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-12">
        {/* Main Streak Card */}
        <div className="glass-card relative overflow-hidden rounded-3xl p-6 md:col-span-5">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[var(--accent)]/20 blur-3xl" />

          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest">
              <Flame className={`h-3.5 w-3.5 text-[var(--accent)] ${stats.currentStreak > 0 ? 'animate-flame' : ''}`} />
              Daily Streak
            </span>
            <span className="font-mono text-xs text-[var(--ink-muted)]">
              Best: {stats.longestStreak}d
            </span>
          </div>

          <div className="relative z-10 mt-5 flex items-baseline gap-2.5">
            <motion.span
              key={stats.currentStreak}
              initial={{ scale: 0.85, opacity: 0.4 }}
              animate={{ scale: 1, opacity: 1 }}
              className="font-display text-6xl font-extrabold tracking-tighter tabular-nums"
            >
              {stats.currentStreak}
            </motion.span>
            <span className="font-mono text-sm uppercase tracking-wider text-[var(--ink-muted)]">
              day{stats.currentStreak === 1 ? '' : 's'}
            </span>
          </div>

          <div className="relative z-10 mt-5 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
              <p className="text-[var(--ink-muted)]">Sessions</p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums">{stats.totalSessions}</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
              <p className="text-[var(--ink-muted)]">Study time</p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums">{formatHours(stats.totalMinutes)}</p>
            </div>
          </div>

          {/* Daily Goal bar */}
          <div className="relative z-10 mt-5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium">Daily Goal</span>
              <span className="font-mono text-[var(--ink-muted)]">
                {stats.todaySessions} / {settings.dailyGoalSessions} rounds
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-black/15 dark:bg-white/10">
              <motion.div
                className="h-full rounded-full bg-[var(--accent)]"
                initial={{ width: 0 }}
                animate={{ width: `${dailyPct}%` }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
            </div>
          </div>
        </div>

        {/* GitHub-style Activity Heatmap */}
        <div className="glass-card flex flex-col justify-between rounded-3xl p-6 md:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold">Study Consistency</h3>
              <p className="text-xs text-[var(--ink-muted)]">
                Last 12 weeks of recorded focus sessions
              </p>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-[var(--ink-muted)]">
              <span>Less</span>
              {LEVEL_CLASSES.map((cls, i) => (
                <span key={i} className={`h-3 w-3 rounded-[4px] ${cls}`} />
              ))}
              <span>More</span>
            </div>
          </div>

          <div className="no-scrollbar overflow-x-auto pb-1">
            <div className="grid min-w-[300px] grid-flow-col grid-rows-7 gap-1.5">
              {heatmapDays.map((day) => (
                <div
                  key={day.dateKey}
                  title={`${day.label}: ${day.minutes} min`}
                  className={`h-3.5 w-3.5 rounded-[4px] transition-transform hover:scale-125 sm:h-4 sm:w-4 ${LEVEL_CLASSES[day.level]}`}
                />
              ))}
            </div>
          </div>

          {/* Daily challenge strip */}
          <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
                Daily Challenge
              </p>
              <p className="truncate text-xs font-semibold">
                Study {settings.challengeMinutes} minutes today ({stats.todayMinutes}/{settings.challengeMinutes}m)
              </p>
            </div>
            <span className="shrink-0 font-display text-sm font-bold tabular-nums">
              {challengePct}%
            </span>
          </div>
        </div>
      </div>

      {/* Achievements */}
      {showBadges && (
        <div className="glass-card rounded-3xl p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-bold">Achievement Badges</h3>
            <span className="font-mono text-xs text-[var(--ink-muted)]">
              {unlockedAchievements.length} / {allAchievements.length} unlocked
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {allAchievements.map((badge) => {
              const Icon = BADGE_ICONS[badge.icon] || Sparkles;
              const unlocked = unlockedAchievements.some((u) => u.id === badge.id);
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl border p-3.5 transition-all ${
                    unlocked
                      ? 'glow-border border-[var(--accent)]/50 bg-[var(--accent-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] opacity-55'
                  }`}
                >
                  <Icon
                    className={`mb-2 h-5 w-5 ${
                      unlocked ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                    }`}
                  />
                  <p className="font-display text-xs font-bold">{badge.title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[var(--ink-muted)]">
                    {badge.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
