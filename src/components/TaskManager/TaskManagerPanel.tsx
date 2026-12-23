import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Edit3,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { SUBJECT_PRESETS } from '../../config/defaults';
import { useStudio } from '../../context/StudioContext';
import type { StudyTask, TaskPriority } from '../../types';

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  high: 'border-red-500/35 bg-red-500/10 text-red-400',
  medium: 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]',
  low: 'border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]',
};

export const TaskManagerPanel: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { tasks, activeTaskId, setActiveTaskId, addTask, updateTask, deleteTask, toggleTaskComplete } =
    useStudio();

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState(SUBJECT_PRESETS[0]);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [estimatedRounds, setEstimatedRounds] = useState(2);
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      subject: subject.trim() || 'General',
      priority,
      estimatedRounds: Math.max(1, Math.min(20, estimatedRounds)),
    });
    setTitle('');
    setEstimatedRounds(2);
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const pct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const filtered = tasks.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'done') return t.completed;
    return true;
  });

  const visibleTasks = compact ? filtered.slice(0, 5) : filtered;

  const startEdit = (task: StudyTask) => {
    setEditingId(task.id);
    setEditTitle(task.title);
  };

  const commitEdit = (id: string) => {
    if (editTitle.trim()) {
      updateTask(id, { title: editTitle.trim() });
    }
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      {/* Progress bar header */}
      <div className="glass-card rounded-3xl p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold">Study Queue</h3>
            <p className="text-xs text-[var(--ink-muted)]">
              {tasks.length === 0
                ? 'Add a task to track Pomodoro rounds per subject'
                : `${completedCount} of ${tasks.length} completed (${pct}%)`}
            </p>
          </div>
          {!compact && (
            <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5 text-xs">
              {(['all', 'active', 'done'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-full px-3 py-1 font-medium capitalize transition-colors ${
                    filter === tab
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-black/15 dark:bg-white/10">
          <motion.div
            className="h-full rounded-full bg-[var(--accent)]"
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.45 }}
          />
        </div>

        {/* Add Task Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add a study task..."
              className="min-w-0 flex-1 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
            />
            <button
              type="submit"
              aria-label="Add task"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-[var(--accent)] px-4 py-2.5 font-display text-xs font-bold text-[var(--accent-ink)] shadow-glow transition-transform hover:scale-[1.02] active:scale-95"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              aria-label="Subject"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 outline-none focus:border-[var(--accent)]"
            >
              {SUBJECT_PRESETS.map((sub) => (
                <option key={sub} value={sub} className="bg-charcoal text-white">
                  {sub}
                </option>
              ))}
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              aria-label="Priority"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5 capitalize outline-none focus:border-[var(--accent)]"
            >
              <option value="high" className="bg-charcoal text-white">High Priority</option>
              <option value="medium" className="bg-charcoal text-white">Medium</option>
              <option value="low" className="bg-charcoal text-white">Low</option>
            </select>

            <label className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1.5">
              <span className="text-[var(--ink-muted)]">Rounds:</span>
              <input
                type="number"
                min={1}
                max={20}
                value={estimatedRounds}
                onChange={(e) => setEstimatedRounds(Number(e.target.value) || 1)}
                className="w-10 bg-transparent text-center font-mono font-bold outline-none"
              />
            </label>
          </div>
        </form>
      </div>

      {/* Task Cards */}
      <div className="space-y-2.5">
        <AnimatePresence mode="popLayout">
          {visibleTasks.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card rounded-3xl border-dashed p-8 text-center"
            >
              <p className="font-display text-sm font-semibold">Your queue is clear</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Add a task above and select it to link your Pomodoro sessions.
              </p>
            </motion.div>
          ) : (
            visibleTasks.map((task) => {
              const isActive = task.id === activeTaskId;
              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  className={`glass-card flex items-start gap-3 rounded-2xl p-4 transition-all ${
                    isActive ? 'glow-border border-[var(--accent)]/60' : ''
                  } ${task.completed ? 'opacity-65' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => toggleTaskComplete(task.id)}
                    aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      task.completed
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-strong)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {task.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    {editingId === task.id ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit(task.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          className="flex-1 rounded-lg border border-[var(--accent)] bg-[var(--surface-subtle)] px-2.5 py-1 text-sm outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => commitEdit(task.id)}
                          className="rounded-lg bg-[var(--accent)] px-2 text-xs font-bold text-[var(--accent-ink)]"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="p-1 text-[var(--ink-muted)]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTaskId(isActive ? null : task.id)}
                        className="w-full text-left"
                      >
                        <p
                          className={`text-sm font-semibold ${
                            task.completed ? 'line-through text-[var(--ink-muted)]' : ''
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[var(--ink-muted)]">
                            {task.subject}
                          </span>
                          <span className={`rounded-full border px-2 py-0.5 capitalize ${PRIORITY_STYLES[task.priority]}`}>
                            {task.priority}
                          </span>
                          <span className="font-mono text-[var(--ink-muted)]">
                            {task.completedRounds}/{task.estimatedRounds} rounds
                          </span>
                          {isActive && (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-[var(--accent)]">
                              <Sparkles className="h-2.5 w-2.5" />
                              Active
                            </span>
                          )}
                        </div>
                      </button>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(task)}
                      aria-label="Edit task"
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      aria-label="Delete task"
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] transition-colors hover:bg-red-500/15 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
