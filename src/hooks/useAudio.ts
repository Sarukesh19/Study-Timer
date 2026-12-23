import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SOUND_PRESETS, SOUNDS } from '../config/defaults';
import { useLocalStorage } from './useLocalStorage';
import { audioEngine } from '../utils/audioEngine';
import type { SoundId, SoundPreset } from '../types';

export interface SoundState {
  active: boolean;
  volume: number;
}

const initialSounds = (): Record<SoundId, SoundState> => {
  const map = {} as Record<SoundId, SoundState>;
  SOUNDS.forEach((s) => {
    map[s.id] = { active: false, volume: s.defaultVolume };
  });
  return map;
};

export function useAudio() {
  const [sounds, setSounds] = useState<Record<SoundId, SoundState>>(initialSounds);
  const [masterVolume, setMasterVolume] = useLocalStorage<number>('bss_master_vol', 0.8);
  const [muted, setMuted] = useState(false);
  const [customPresets, setCustomPresets] = useLocalStorage<SoundPreset[]>('bss_sound_presets', []);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  useEffect(() => {
    audioEngine.setMaster(masterVolume, muted);
  }, [masterVolume, muted]);

  const toggleSound = useCallback((id: SoundId) => {
    setSounds((prev) => {
      const nextActive = !prev[id].active;
      audioEngine.syncChannel(id, nextActive, prev[id].volume);
      return { ...prev, [id]: { ...prev[id], active: nextActive } };
    });
    setActivePresetId(null);
  }, []);

  const setSoundVolume = useCallback((id: SoundId, volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    setSounds((prev) => {
      const shouldStayActive = prev[id].active || clamped > 0.01;
      audioEngine.syncChannel(id, shouldStayActive, clamped);
      return { ...prev, [id]: { active: shouldStayActive, volume: clamped } };
    });
    setActivePresetId(null);
  }, []);

  const applyMix = useCallback((mix: Partial<Record<SoundId, number>>, presetId: string | null = null) => {
    setMuted(false);
    setSounds((prev) => {
      const next = { ...prev };
      SOUNDS.forEach((s) => {
        const vol = mix[s.id];
        const isOn = typeof vol === 'number' && vol > 0;
        const nextVol = isOn ? vol : prev[s.id].volume;
        next[s.id] = { active: isOn, volume: nextVol };
        audioEngine.syncChannel(s.id, isOn, nextVol);
      });
      return next;
    });
    setActivePresetId(presetId);
  }, []);

  const stopAll = useCallback(() => {
    setSounds((prev) => {
      const next = { ...prev };
      SOUNDS.forEach((s) => {
        next[s.id] = { ...prev[s.id], active: false };
        audioEngine.syncChannel(s.id, false, prev[s.id].volume);
      });
      return next;
    });
    setActivePresetId(null);
  }, []);

  const toggleMuteAll = useCallback(() => setMuted((m) => !m), []);

  const saveCustomPreset = useCallback(
    (name: string) => {
      const levels: Partial<Record<SoundId, number>> = {};
      SOUNDS.forEach((s) => {
        if (sounds[s.id].active && sounds[s.id].volume > 0) {
          levels[s.id] = Number(sounds[s.id].volume.toFixed(2));
        }
      });
      if (Object.keys(levels).length === 0) return false;
      const preset: SoundPreset = {
        id: `custom-${Date.now()}`,
        name: name.trim(),
        description: `${Object.keys(levels).length} active sounds`,
        levels,
        isCustom: true,
      };
      setCustomPresets((prev) => [preset, ...prev]);
      setActivePresetId(preset.id);
      return true;
    },
    [sounds, setCustomPresets]
  );

  const deleteCustomPreset = useCallback(
    (id: string) => {
      setCustomPresets((prev) => prev.filter((p) => p.id !== id));
      if (activePresetId === id) setActivePresetId(null);
    },
    [setCustomPresets, activePresetId]
  );

  const activeCount = SOUNDS.filter((s) => sounds[s.id].active && !muted).length;
  const presets = [...DEFAULT_SOUND_PRESETS, ...customPresets];

  return {
    sounds,
    masterVolume,
    setMasterVolume,
    muted,
    toggleMuteAll,
    activeCount,
    presets,
    activePresetId,
    toggleSound,
    setSoundVolume,
    applyMix,
    stopAll,
    saveCustomPreset,
    deleteCustomPreset,
  };
}
