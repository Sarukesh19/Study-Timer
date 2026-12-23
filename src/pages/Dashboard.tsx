import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Headphones, Moon, Quote, RefreshCw, Sparkles, Sun } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { EnvironmentScene } from '../components/Environment/EnvironmentScene';
import { EnvironmentSelector } from '../components/Environment/EnvironmentSelector';
import { CircularTimer } from '../components/Timer/CircularTimer';
import { StreakWidget } from '../components/Streak/StreakWidget';
import { TaskManagerPanel } from '../components/TaskManager/TaskManagerPanel';

export const Dashboard: React.FC = () => {
  const { environment, settings, updateSettings, audio, quote, nextQuote, setPage } = useStudio();

  return (
    <div className="space-y-6 pb-24 md:pb-10">
      {/* Hero Immersive Study Scene + Circular Timer */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <EnvironmentScene
          environment={environment}
          dayNightOverride={settings.dayNightOverride}
          animationsEnabled={settings.animationsEnabled}
          className="min-h-[540px] sm:min-h-[560px]"
        >
          <div className="flex h-full min-h-[540px] flex-col justify-between p-5 sm:min-h-[560px] sm:p-8">
            {/* Top floating scene badges */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{environment.name}</span>
                <span className="hidden text-white/50 sm:inline">· {environment.tagline}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateSettings({
                      dayNightOverride: settings.dayNightOverride === 'day' ? 'night' : 'day',
                    })
                  }
                  title="Switch day/night lighting"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md transition-colors hover:border-[var(--accent)]"
                >
                  {settings.dayNightOverride === 'day' ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>Day Tint</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-[var(--accent)]" />
                      <span>Night Tint</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => audio.applyMix(environment.defaultMix)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md transition-colors hover:border-[var(--accent)]"
                >
                  <Headphones className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span className="hidden sm:inline">Match Audio</span>
                </button>
              </div>
            </div>

            {/* Center Timer */}
            <div className="my-6">
              <CircularTimer />
            </div>

            {/* Bottom rotating motivational quote */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-4 sm:flex-row">
              <button
                type="button"
                onClick={nextQuote}
                className="group flex max-w-xl items-center gap-2 text-left text-xs text-white/75 transition-colors hover:text-white"
              >
                <Quote className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>{quote}</span>
                <RefreshCw className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
              </button>

              <button
                type="button"
                onClick={() => setPage('sounds')}
                className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white/80 transition-colors hover:text-[var(--accent)]"
              >
                <span>Open Sound Mixer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </EnvironmentScene>
      </motion.section>

      {/* Environment Switcher Strip */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold">Study Environments</h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Switch scenes and ambient lighting anytime
            </p>
          </div>
          <span className="hidden font-mono text-[11px] text-[var(--ink-muted)] sm:inline">
            6 live rooms
          </span>
        </div>
        <EnvironmentSelector syncAudioOnClick />
      </motion.section>

      {/* Streak & Consistency Heatmap */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
      >
        <StreakWidget />
      </motion.section>

      {/* Quick Study Queue Preview */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45 }}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-bold">Active Tasks</h2>
          <button
            type="button"
            onClick={() => setPage('tasks')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            <span>Manage all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <TaskManagerPanel compact />
      </motion.section>
    </div>
  );
};
