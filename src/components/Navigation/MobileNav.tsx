import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, CheckSquare, Headphones, Home, Maximize2 } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import type { PageId } from '../../types';

const MOBILE_ITEMS: Array<{ id: PageId; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'focus', label: 'Focus', icon: Maximize2 },
  { id: 'sounds', label: 'Sounds', icon: Headphones },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'analytics', label: 'Stats', icon: BarChart3 },
];

export const MobileNav: React.FC = () => {
  const { page, setPage } = useStudio();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--bg-elevated)]/92 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around">
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPage(item.id)}
              className={`relative flex flex-1 flex-col items-center gap-1 rounded-2xl py-1.5 text-[11px] font-medium transition-colors ${
                active ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobileNavPill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-x-1.5 inset-y-0 rounded-2xl bg-[var(--accent)]"
                />
              )}
              <Icon className="relative z-10 h-4 w-4" />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
