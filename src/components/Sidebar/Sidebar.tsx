import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Headphones,
  LayoutDashboard,
  Maximize2,
  Settings,
  User,
} from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import type { PageId } from '../../types';

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'focus', label: 'Focus Mode', icon: Maximize2 },
  { id: 'sounds', label: 'Sound Mixer', icon: Headphones },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'profile', label: 'About Me', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const { page, setPage, sidebarCollapsed, setSidebarCollapsed, profile, streak, audio } =
    useStudio();

  const xpPct = Math.round((streak.stats.xpIntoLevel / streak.stats.xpForNextLevel) * 100);

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg-elevated)]/80 backdrop-blur-xl transition-all duration-300 md:flex ${
        sidebarCollapsed ? 'w-[80px] px-3' : 'w-[248px] px-4'
      } py-5`}
    >
      {/* Brand Logo */}
      <button
        type="button"
        onClick={() => setPage('dashboard')}
        className={`mb-7 flex items-center gap-3 rounded-2xl px-2 py-1.5 text-left transition-transform hover:scale-[1.02] ${
          sidebarCollapsed ? 'justify-center' : ''
        }`}
      >
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-midnight border border-[var(--border-strong)] shadow-glow">
          <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none">
            <circle cx="18" cy="18" r="11" stroke="white" strokeOpacity="0.2" strokeWidth="2.8" />
            <motion.path
              d="M18 7 A11 11 0 1 1 8.5 23.5"
              stroke="var(--accent)"
              strokeWidth="3"
              strokeLinecap="round"
              animate={{ rotate: 360 }}
              transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '18px 18px' }}
            />
            <circle cx="18" cy="18" r="3" fill="var(--accent)" />
          </svg>
        </div>
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold tracking-tight">
              {profile.name}&apos;s Study Space
            </p>
            <p className="truncate font-mono text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
              Focus Studio
            </p>
          </div>
        )}
      </button>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1.5" aria-label="Sidebar navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPage(item.id)}
              title={sidebarCollapsed ? item.label : undefined}
              className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                sidebarCollapsed ? 'justify-center' : ''
              } ${
                active
                  ? 'text-[var(--accent-ink)]'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebarActivePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[var(--accent)] shadow-glow"
                />
              )}
              <Icon className="relative z-10 h-4 w-4 shrink-0" />
              {!sidebarCollapsed && (
                <span className="relative z-10 truncate">{item.label}</span>
              )}
              {!sidebarCollapsed && item.id === 'sounds' && audio.activeCount > 0 && (
                <span
                  className={`relative z-10 ml-auto rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                    active
                      ? 'bg-black/20 text-[var(--accent-ink)]'
                      : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  }`}
                >
                  {audio.activeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Study Level & XP mini card */}
      {!sidebarCollapsed && (
        <div className="mb-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-display font-semibold">Level {streak.stats.level}</span>
            <span className="font-mono text-[10px] text-[var(--ink-muted)]">
              {streak.stats.xp} XP
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-black/15 dark:bg-white/10">
            <motion.div
              className="h-full rounded-full bg-[var(--accent)]"
              initial={{ width: 0 }}
              animate={{ width: `${xpPct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
        </div>
      )}

      {/* Collapse Toggle */}
      <button
        type="button"
        onClick={() => setSidebarCollapsed((c) => !c)}
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] py-2 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
      >
        {sidebarCollapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <>
            <ChevronLeft className="h-4 w-4" />
            <span>Collapse</span>
          </>
        )}
      </button>
    </aside>
  );
};
