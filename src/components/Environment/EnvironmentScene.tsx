import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { EnvironmentConfig } from '../../types';

interface EnvironmentSceneProps {
  environment: EnvironmentConfig;
  dayNightOverride: 'auto' | 'day' | 'night';
  animationsEnabled: boolean;
  fullscreen?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const EnvironmentScene: React.FC<EnvironmentSceneProps> = ({
  environment,
  dayNightOverride,
  animationsEnabled,
  fullscreen = false,
  className = '',
  children,
}) => {
  const rainDrops = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: `${(i * 3.1 + (i % 5) * 1.4) % 100}%`,
        delay: `${(i * 0.27) % 2.8}s`,
        duration: `${0.78 + (i % 6) * 0.14}s`,
        height: `${18 + (i % 4) * 12}px`,
      })),
    []
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 13.7 + 7) % 98}%`,
        top: `${(i * 9.3 + 4) % 48}%`,
        size: 2 + (i % 3),
        delay: `${(i * 0.4) % 3.6}s`,
      })),
    []
  );

  const fireflies = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        id: i,
        left: `${10 + ((i * 17) % 82)}%`,
        top: `${32 + ((i * 11) % 52)}%`,
        delay: `${(i * 0.55) % 4}s`,
      })),
    []
  );

  const isDayFilter = dayNightOverride === 'day';
  const isNightBoost = dayNightOverride === 'night';
  const showEffects = animationsEnabled;

  return (
    <div
      className={`relative overflow-hidden bg-midnight ${
        fullscreen ? 'min-h-screen w-full' : 'rounded-3xl border border-[var(--border-strong)]'
      } ${className}`}
    >
      {/* Crossfading illustrated background */}
      <AnimatePresence mode="wait">
        <motion.div
          key={environment.id}
          initial={{ opacity: 0.2, scale: 1.04 }}
          animate={{ opacity: 1, scale: animationsEnabled ? [1.0, 1.03, 1.0] : 1 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 0.7, ease: 'easeOut' },
            scale: { duration: 24, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="absolute inset-0"
        >
          <img
            src={environment.image}
            alt={environment.name}
            className={`h-full w-full object-cover transition-all duration-700 ${
              isDayFilter ? 'brightness-115 contrast-95 saturate-110' : isNightBoost ? 'brightness-75 contrast-110' : 'brightness-90'
            }`}
          />
        </motion.div>
      </AnimatePresence>

      {/* Atmospheric gradient vignette */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{ background: environment.overlayGradient }}
      />

      {/* Ambient accent radial glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full opacity-25 blur-[90px]"
        style={{ background: environment.glowColor }}
      />

      {/* Animated drifting clouds */}
      {showEffects && environment.effects.includes('clouds') && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-20">
          <div
            className="absolute top-[12%] h-24 w-72 rounded-full bg-white/30 blur-3xl"
            style={{ animation: 'cloudDrift 42s linear infinite' }}
          />
          <div
            className="absolute top-[24%] h-16 w-56 rounded-full bg-accent-lavender/35 blur-3xl"
            style={{ animation: 'cloudDrift 54s linear infinite -18s' }}
          />
        </div>
      )}

      {/* Twinkling stars */}
      {showEffects && (environment.effects.includes('stars') || isNightBoost) && (
        <div className="pointer-events-none absolute inset-0">
          {stars.map((s) => (
            <span
              key={s.id}
              className="absolute rounded-full bg-white"
              style={{
                left: s.left,
                top: s.top,
                width: `${s.size}px`,
                height: `${s.size}px`,
                animation: `starTwinkle 3.2s ease-in-out ${s.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Falling gentle rain streaks */}
      {showEffects && environment.effects.includes('rain') && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {rainDrops.map((r) => (
            <span
              key={r.id}
              className="absolute top-0 w-[1.2px] rounded-full bg-gradient-to-b from-transparent via-white/45 to-white/10"
              style={{
                left: r.left,
                height: r.height,
                animation: `rainFall ${r.duration} linear ${r.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Rising coffee / tea steam wisps near desk area */}
      {showEffects && environment.effects.includes('steam') && (
        <div className="pointer-events-none absolute bottom-[18%] right-[24%] hidden sm:block">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="absolute bottom-0 h-8 w-5 rounded-full bg-white/30 blur-md"
              style={{
                left: `${i * 9}px`,
                animation: `steamRise 3.4s ease-out ${i * 1.1}s infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Forest fireflies */}
      {showEffects && environment.effects.includes('fireflies') && (
        <div className="pointer-events-none absolute inset-0">
          {fireflies.map((f) => (
            <span
              key={f.id}
              className="absolute h-1.5 w-1.5 rounded-full bg-accent-lime shadow-[0_0_12px_#C4F135]"
              style={{
                left: f.left,
                top: f.top,
                animation: `starTwinkle 2.8s ease-in-out ${f.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Content slot */}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};
