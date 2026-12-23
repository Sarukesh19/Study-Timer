import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Clock, Flame, Layers, Target } from 'lucide-react';
import { ACCENT_OPTIONS } from '../config/defaults';
import { useStudio } from '../context/StudioContext';
import { StreakWidget } from '../components/Streak/StreakWidget';
import { formatHours, getOffsetDateKey } from '../utils/date';

export const Analytics: React.FC = () => {
  const { sessions, streak, settings } = useStudio();
  const { stats } = streak;
  const accentHex =
    ACCENT_OPTIONS.find((a) => a.id === settings.accent)?.hex || '#A855F7';

  const focusSessions = useMemo(
    () => sessions.filter((s) => s.mode === 'focus'),
    [sessions]
  );

  // Weekly chart data (last 7 days from REAL recorded sessions)
  const weeklyData = useMemo(() => {
    const byDate: Record<string, number> = {};
    focusSessions.forEach((s) => {
      byDate[s.dateKey] = (byDate[s.dateKey] || 0) + s.durationMinutes;
    });
    return Array.from({ length: 7 }, (_, i) => {
      const offset = i - 6;
      const key = getOffsetDateKey(offset);
      const d = new Date();
      d.setDate(d.getDate() + offset);
      return {
        day: d.toLocaleDateString(undefined, { weekday: 'short' }),
        minutes: byDate[key] || 0,
      };
    });
  }, [focusSessions]);

  // 30-day trend data
  const monthlyTrend = useMemo(() => {
    const byDate: Record<string, number> = {};
    focusSessions.forEach((s) => {
      byDate[s.dateKey] = (byDate[s.dateKey] || 0) + s.durationMinutes;
    });
    return Array.from({ length: 30 }, (_, i) => {
      const offset = i - 29;
      const key = getOffsetDateKey(offset);
      const d = new Date();
      d.setDate(d.getDate() + offset);
      return {
        date: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        minutes: byDate[key] || 0,
      };
    });
  }, [focusSessions]);

  // Subject distribution
  const subjectData = useMemo(() => {
    const totals: Record<string, number> = {};
    focusSessions.forEach((s) => {
      const key = s.subject || 'General';
      totals[key] = (totals[key] || 0) + s.durationMinutes;
    });
    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, minutes]) => ({ name, minutes }));
  }, [focusSessions]);

  const weeklyMinutes = weeklyData.reduce((acc, d) => acc + d.minutes, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 pb-24 md:pb-10"
    >
      <div>
        <p className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
          <BarChart3 className="h-3.5 w-3.5" />
          Real Session Metrics
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Productivity Analytics
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Every chart below is computed live from your completed Pomodoro sessions.
        </p>
      </div>

      {/* KPI Trio + Streak */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          { label: 'Today Focus', value: `${stats.todayMinutes}m`, icon: Clock },
          { label: 'Weekly Total', value: formatHours(weeklyMinutes), icon: Layers },
          { label: 'Avg Session', value: stats.avgSessionMinutes > 0 ? `${stats.avgSessionMinutes}m` : '—', icon: Target },
          { label: 'Top Subject', value: stats.mostStudiedSubject, icon: Flame },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="glass-card rounded-3xl p-5">
              <Icon className="mb-3 h-4 w-4 text-[var(--accent)]" />
              <p className="truncate font-display text-xl font-extrabold tracking-tight sm:text-2xl">
                {kpi.value}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                {kpi.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Empty state note if no sessions recorded yet */}
      {focusSessions.length === 0 && (
        <div className="glass-card rounded-3xl border-dashed p-6 text-center">
          <p className="font-display text-base font-bold">No recorded sessions yet</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Complete your first Pomodoro focus round on the Dashboard or Focus Room to populate your charts and streaks. Zero fake data is shown.
          </p>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Weekly Bar Chart */}
        <div className="glass-card rounded-3xl p-6">
          <h3 className="font-display text-base font-bold">Last 7 Days</h3>
          <p className="mb-4 text-xs text-[var(--ink-muted)]">Focus minutes recorded per day</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="var(--ink-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--ink-muted)" fontSize={11} tickLine={false} axisLine={false} width={32} />
                <Tooltip
                  contentStyle={{
                    background: '#181818',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 12,
                    color: '#F5F5F5',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="minutes" radius={[8, 8, 0, 0]}>
                  {weeklyData.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={idx === weeklyData.length - 1 ? 'var(--accent)' : 'var(--ink-muted)'}
                      fillOpacity={idx === weeklyData.length - 1 ? 1 : 0.45}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 30-Day Trend Area Chart */}
        <div className="glass-card rounded-3xl p-6">
          <h3 className="font-display text-base font-bold">30-Day Activity Trend</h3>
          <p className="mb-4 text-xs text-[var(--ink-muted)]">Rolling monthly focus consistency</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="accentArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accentHex} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={accentHex} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" stroke="var(--ink-muted)" fontSize={10} interval={6} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--ink-muted)" fontSize={11} tickLine={false} axisLine={false} width={32} />
                <Tooltip
                  contentStyle={{
                    background: '#181818',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: 12,
                    color: '#F5F5F5',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="minutes"
                  stroke={accentHex}
                  strokeWidth={2.5}
                  fill="url(#accentArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Subject Breakdown */}
      {subjectData.length > 0 && (
        <div className="glass-card rounded-3xl p-6">
          <h3 className="mb-4 font-display text-base font-bold">Focus Time by Subject</h3>
          <div className="space-y-3">
            {subjectData.map((sub) => {
              const pct = Math.round((sub.minutes / Math.max(1, stats.totalMinutes)) * 100);
              return (
                <div key={sub.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">{sub.name}</span>
                    <span className="font-mono text-[var(--ink-muted)]">
                      {sub.minutes}m ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-black/15 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Streak Heatmap & Achievement Badges */}
      <StreakWidget showBadges />

      {/* Recent Session History */}
      {focusSessions.length > 0 && (
        <div className="glass-card rounded-3xl p-6">
          <h3 className="mb-4 font-display text-base font-bold">Recent Focus Sessions</h3>
          <div className="divide-y divide-[var(--border)]">
            {focusSessions.slice(0, 8).map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{s.taskTitle || 'Focused Study Session'}</p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {s.subject} · {s.dateKey}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 font-mono text-xs font-bold">
                  {s.durationMinutes}m
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};
