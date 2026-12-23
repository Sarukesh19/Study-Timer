import React from 'react';
import { motion } from 'framer-motion';
import { CheckSquare } from 'lucide-react';
import { TaskManagerPanel } from '../components/TaskManager/TaskManagerPanel';

export const Tasks: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 pb-24 md:pb-10"
    >
      <div>
        <p className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
          <CheckSquare className="h-3.5 w-3.5" />
          Focus Queue
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Study Task Manager
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Organize assignments by subject, priority, and estimated Pomodoro rounds. Click any task to track your active focus timer on it.
        </p>
      </div>

      <TaskManagerPanel />
    </motion.div>
  );
};
