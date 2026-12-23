import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Headphones, Quote, RefreshCw, Sparkles } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { EnvironmentScene } from '../components/Environment/EnvironmentScene';
import { EnvironmentSelector } from '../components/Environment/EnvironmentSelector';
import { CircularTimer } from '../components/Timer/CircularTimer';

export const Focus: React.FC = () => {
  const { environment, settings, activeTask, quote, nextQuote, audio, setPage } = useStudio();

  return (
    <EnvironmentScene
      environment={environment}
      dayNightOverride={settings.dayNightOverride}
      animationsEnabled={settings.animationsEnabled}
      fullscreen
    >
      <div className="flex min-h-screen flex-col justify-between px-4 py-5 sm:px-8 sm:py-7">
        {/* Top minimal exit bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPage('dashboard')}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:border-[var(--accent)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Exit Focus Room</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                audio.activeCount > 0 ? audio.toggleMuteAll() : audio.applyMix(environment.defaultMix)
              }
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold backdrop-blur-md transition-colors ${
                audio.activeCount > 0 && !audio.muted
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-white'
                  : 'border-white/20 bg-black/45 text-white/85 hover:border-white/40'
              }`}
            >
              <Headphones className="h-3.5 w-3.5" />
              <span>
                {audio.muted
                  ? 'Muted'
                  : audio.activeCount > 0
                    ? `${audio.activeCount} sounds on`
                    : 'Play ambience'}
              </span>
            </button>
          </div>
        </div>

        {/* Expanded Center Timer */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="my-8 flex flex-col items-center"
        >
          {activeTask && (
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-4 py-1.5 text-xs font-medium text-white backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span className="max-w-[260px] truncate sm:max-w-md">{activeTask.title}</span>
              <span className="text-white/50">· {activeTask.subject}</span>
            </div>
          )}

          <CircularTimer immersive onToggleFullscreen={() => setPage('dashboard')} />

          <button
            type="button"
            onClick={nextQuote}
            className="mt-8 inline-flex max-w-lg items-center gap-2 rounded-full border border-white/10 bg-black/30 px-5 py-2.5 text-center text-xs text-white/80 backdrop-blur-md transition-colors hover:text-white"
          >
            <Quote className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span>{quote}</span>
            <RefreshCw className="h-3 w-3 shrink-0 opacity-60" />
          </button>
        </motion.div>

        {/* Bottom subtle room selector */}
        <div className="mx-auto w-full max-w-4xl">
          <EnvironmentSelector compact syncAudioOnClick />
        </div>
      </div>
    </EnvironmentScene>
  );
};
