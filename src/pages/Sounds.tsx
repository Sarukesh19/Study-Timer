import React from 'react';
import { motion } from 'framer-motion';
import { Headphones, Sparkles } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { SoundMixerPanel } from '../components/SoundMixer/SoundMixerPanel';

export const Sounds: React.FC = () => {
  const { environment, audio } = useStudio();

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 pb-24 md:pb-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
            <Headphones className="h-3.5 w-3.5" />
            Ambient Studio
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Lo-Fi Sound Mixer
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Layer 9 real-time synthesized soundscapes and save your favourite combinations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => audio.applyMix(environment.defaultMix)}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold transition-colors hover:border-[var(--accent)]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>Load {environment.name} Mix</span>
        </button>
      </div>

      <SoundMixerPanel />
    </motion.div>
  );
};
