import type { ComputedStats, StudySession, StudyTask } from '../types';

export function getDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getOffsetDateKey(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return getDateKey(d);
}

export function getGreeting(name: string): string {
  const hour = new Date().getHours();
  if (hour < 5) return `Late night focus, ${name}`;
  if (hour < 12) return `Good morning, ${name}`;
  if (hour < 17) return `Good afternoon, ${name}`;
  if (hour < 21) return `Good evening, ${name}`;
  return `Calm night ahead, ${name}`;
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatHours(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)}m`;
  const hrs = minutes / 60;
  return `${hrs.toFixed(hrs >= 10 ? 0 : 1)}h`;
}

export function computeStreaks(focusSessions: StudySession[]): {
  currentStreak: number;
  longestStreak: number;
} {
  const activeDates = Array.from(new Set(focusSessions.map((s) => s.dateKey))).sort();
  if (activeDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  let longest = 1;
  let run = 1;
  for (let i = 1; i < activeDates.length; i++) {
    const prev = new Date(`${activeDates[i - 1]}T00:00:00`);
    const cur = new Date(`${activeDates[i]}T00:00:00`);
    const diffDays = Math.round((cur.getTime() - prev.getTime()) / 86_400_000);
    if (diffDays === 1) {
      run += 1;
      if (run > longest) longest = run;
    } else if (diffDays > 1) {
      run = 1;
    }
  }

  const dateSet = new Set(activeDates);
  const today = getDateKey();
  const yesterday = getOffsetDateKey(-1);

  let current = 0;
  let anchor = dateSet.has(today) ? 0 : dateSet.has(yesterday) ? -1 : null;
  if (anchor !== null) {
    while (dateSet.has(getOffsetDateKey(anchor))) {
      current += 1;
      anchor -= 1;
    }
  }

  return { currentStreak: current, longestStreak: longest };
}

export function computeStats(sessions: StudySession[], tasks: StudyTask[]): ComputedStats {
  const focusSessions = sessions.filter((s) => s.mode === 'focus');
  const today = getDateKey();
  const todayFocus = focusSessions.filter((s) => s.dateKey === today);

  const totalSessions = focusSessions.length;
  const totalMinutes = focusSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const todaySessions = todayFocus.length;
  const todayMinutes = todayFocus.reduce((acc, s) => acc + s.durationMinutes, 0);
  const avgSessionMinutes = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;

  const subjectTotals: Record<string, number> = {};
  focusSessions.forEach((s) => {
    const key = s.subject?.trim() || 'General';
    subjectTotals[key] = (subjectTotals[key] || 0) + s.durationMinutes;
  });

  const mostStudiedSubject =
    Object.entries(subjectTotals).sort((a, b) => b[1] - a[1])[0]?.[0] || 'No data yet';

  const { currentStreak, longestStreak } = computeStreaks(focusSessions);
  const completedTasks = tasks.filter((t) => t.completed).length;

  // XP & Study Level: 100 XP per focus session + 2 XP per focus minute + 30 XP per completed task
  const xp = totalSessions * 100 + totalMinutes * 2 + completedTasks * 30;
  const xpPerLevel = 400;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const xpIntoLevel = xp % xpPerLevel;

  return {
    currentStreak,
    longestStreak,
    totalSessions,
    totalMinutes,
    todaySessions,
    todayMinutes,
    completedTasks,
    mostStudiedSubject,
    avgSessionMinutes,
    xp,
    level,
    xpIntoLevel,
    xpForNextLevel: xpPerLevel,
  };
}

export function buildHeatmapDays(sessions: StudySession[], weeks = 12) {
  const focusSessions = sessions.filter((s) => s.mode === 'focus');
  const byDate: Record<string, number> = {};
  focusSessions.forEach((s) => {
    byDate[s.dateKey] = (byDate[s.dateKey] || 0) + s.durationMinutes;
  });

  const totalDays = weeks * 7;
  const days: Array<{ dateKey: string; label: string; minutes: number; level: number }> = [];
  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = getDateKey(d);
    const minutes = byDate[key] || 0;
    let level = 0;
    if (minutes > 0) level = 1;
    if (minutes >= 25) level = 2;
    if (minutes >= 60) level = 3;
    if (minutes >= 120) level = 4;
    days.push({
      dateKey: key,
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      minutes,
      level,
    });
  }
  return days;
}
