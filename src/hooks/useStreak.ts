import { useMemo } from 'react';
import { ACHIEVEMENTS } from '../config/defaults';
import { buildHeatmapDays, computeStats } from '../utils/date';
import type { StudySession, StudyTask } from '../types';

export function useStreak(sessions: StudySession[], tasks: StudyTask[]) {
  const stats = useMemo(() => computeStats(sessions, tasks), [sessions, tasks]);
  const heatmapDays = useMemo(() => buildHeatmapDays(sessions, 12), [sessions]);

  const unlockedAchievements = useMemo(
    () => ACHIEVEMENTS.filter((a) => a.check(stats)),
    [stats]
  );

  return { stats, heatmapDays, unlockedAchievements, allAchievements: ACHIEVEMENTS };
}
