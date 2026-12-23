import React from 'react';
import { motion } from 'framer-motion';
import { Check, Volume2 } from 'lucide-react';
import { ENVIRONMENTS } from '../../config/defaults';
import { useStudio } from '../../context/StudioContext';

interface EnvironmentSelectorProps {
  compact?: boolean;
  syncAudioOnClick?: boolean;
}

export const EnvironmentSelector: React.FC<EnvironmentSelectorProps> = ({
  compact = false,
  syncAudioOnClick = false,
}) => {
  const { environment, setEnvironment } = useStudio();

  return (
    <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
      {ENVIRONMENTS.map((env) => {
        const active = env.id === environment.id;
        return (
          <motion.button
            key={env.id}
            type="button"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setEnvironment(env.id, syncAudioOnClick)}
            className={`group relative shrink-0 snap-start overflow-hidden rounded-2xl border text-left transition-all ${
              compact ? 'w-36 h-20' : 'w-44 h-28 sm:w-48'
            } ${
              active
                ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/40 shadow-glow'
                : 'border-[var(--border)] opacity-80 hover:opacity-100 hover:border-[var(--border-strong)]'
            }`}
          >
            <img
              src={env.image}
              alt={env.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />

            {active && (
              <span className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)]">
                <Check className="h-3 w-3 stroke-[3]" />
              </span>
            )}

            <div className="absolute inset-x-0 bottom-0 p-2.5">
              <p className="font-display text-xs font-semibold text-white">{env.name}</p>
              {!compact && (
                <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-white/70">
                  <Volume2 className="h-2.5 w-2.5 shrink-0" />
                  <span className="truncate">{env.ambientNote}</span>
                </p>
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
};
