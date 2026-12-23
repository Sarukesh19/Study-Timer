import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CloudLightning,
  CloudRain,
  Coffee,
  Disc3,
  Flame,
  Keyboard,
  Plus,
  Square,
  Trash2,
  Trees,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import { SOUNDS } from '../../config/defaults';
import { useStudio } from '../../context/StudioContext';
import type { SoundId } from '../../types';

const SOUND_ICONS: Record<SoundId, React.FC<{ className?: string }>> = {
  lofi: Disc3,
  rain: CloudRain,
  thunder: CloudLightning,
  cafe: Coffee,
  fireplace: Flame,
  forest: Trees,
  ocean: Waves,
  typing: Keyboard,
  'white-noise': Wind,
};

export const SoundMixerPanel: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { audio, showToast } = useStudio();
  const [presetName, setPresetName] = useState('');
  const [showSave, setShowSave] = useState(false);

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetName.trim()) return;
    const ok = audio.saveCustomPreset(presetName);
    if (ok) {
      setPresetName('');
      setShowSave(false);
      showToast('Sound preset saved');
    } else {
      showToast('Turn on at least one sound first');
    }
  };

  return (
    <div className="space-y-6">
      {/* Master Control Bar */}
      <div className="glass-card flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={audio.toggleMuteAll}
            aria-label={audio.muted ? 'Unmute all' : 'Mute all'}
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-all ${
              audio.activeCount > 0 && !audio.muted
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-glow'
                : 'border-[var(--border-strong)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
            }`}
          >
            {audio.muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <div>
            <p className="font-display text-sm font-bold">
              {audio.muted
                ? 'Master Muted'
                : audio.activeCount > 0
                  ? `${audio.activeCount} Active Channel${audio.activeCount > 1 ? 's' : ''}`
                  : 'Tap any sound to layer'}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              Real-time browser Web Audio mixer · Layer freely
            </p>
          </div>
        </div>

        <div className="flex flex-1 items-center gap-3 sm:max-w-xs">
          <span className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">Master</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(audio.masterVolume * 100)}
            onChange={(e) => audio.setMasterVolume(Number(e.target.value) / 100)}
            aria-label="Master volume"
            className="studio-slider flex-1"
          />
          <span className="w-9 text-right font-mono text-xs tabular-nums">
            {Math.round(audio.masterVolume * 100)}%
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSave((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2 text-xs font-semibold transition-colors hover:border-[var(--accent)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Save Preset</span>
          </button>
          <button
            type="button"
            onClick={audio.stopAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3.5 py-2 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
          >
            <Square className="h-3 w-3 fill-current" />
            <span>Stop</span>
          </button>
        </div>
      </div>

      {/* Save preset inline form */}
      {showSave && (
        <motion.form
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSavePreset}
          className="glass-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row"
        >
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Preset name (e.g. Exam Night Rain)"
            className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[var(--accent)] px-5 py-2.5 font-display text-sm font-bold text-[var(--accent-ink)]"
          >
            Save Mix
          </button>
        </motion.form>
      )}

      {/* Presets Row */}
      <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
        {audio.presets.map((preset) => {
          const active = audio.activePresetId === preset.id;
          return (
            <div
              key={preset.id}
              className={`group flex shrink-0 items-center gap-1.5 rounded-full border transition-all ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] shadow-glow'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]'
              }`}
            >
              <button
                type="button"
                onClick={() => audio.applyMix(preset.levels, preset.id)}
                className="px-4 py-2 text-xs font-semibold"
              >
                {preset.name}
              </button>
              {preset.isCustom && (
                <button
                  type="button"
                  onClick={() => audio.deleteCustomPreset(preset.id)}
                  aria-label={`Delete ${preset.name}`}
                  className="mr-2 rounded-full p-1 opacity-70 hover:opacity-100"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* 9-Channel Grid */}
      <div className={`grid gap-3.5 ${compact ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
        {SOUNDS.map((sound) => {
          const Icon = SOUND_ICONS[sound.id];
          const state = audio.sounds[sound.id];
          const isPlaying = state.active && !audio.muted;

          return (
            <motion.div
              key={sound.id}
              whileHover={{ y: -2 }}
              className={`glass-card flex flex-col gap-4 rounded-3xl p-4 transition-all ${
                isPlaying ? 'glow-border border-[var(--accent)]/60' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => audio.toggleSound(sound.id)}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-all ${
                      isPlaying
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold">{sound.name}</p>
                    <p className="truncate text-[11px] text-[var(--ink-muted)]">
                      {sound.description}
                    </p>
                  </div>
                </button>

                {/* Equalizer animation */}
                <div className="flex h-5 items-end gap-0.5 pt-1" aria-hidden="true">
                  {[0, 0.15, 0.3].map((delay, i) => (
                    <span
                      key={i}
                      className={`w-1 origin-bottom rounded-full transition-colors ${
                        isPlaying ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
                      }`}
                      style={{
                        height: isPlaying ? '16px' : '5px',
                        animation: isPlaying
                          ? `eqPulse ${0.65 + i * 0.14}s ease-in-out ${delay}s infinite`
                          : undefined,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(state.volume * 100)}
                  onChange={(e) => audio.setSoundVolume(sound.id, Number(e.target.value) / 100)}
                  aria-label={`${sound.name} volume`}
                  className="studio-slider flex-1"
                />
                <span className="w-8 text-right font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                  {Math.round(state.volume * 100)}%
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
