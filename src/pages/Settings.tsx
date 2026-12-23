import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Moon, RotateCcw, Settings as SettingsIcon, Sun, Trash2 } from 'lucide-react';
import { ACCENT_OPTIONS, ENVIRONMENTS } from '../config/defaults';
import { useStudio } from '../context/StudioContext';

export const Settings: React.FC = () => {
  const {
    profile,
    updateProfile,
    settings,
    updateSettings,
    resetSettings,
    clearAllData,
    theme,
    toggleTheme,
    showToast,
  } = useStudio();

  const fileRef = useRef<HTMLInputElement>(null);
  const [goalsText, setGoalsText] = useState(profile.studyGoals.join(', '));
  const [subjectsText, setSubjectsText] = useState(profile.favouriteSubjects.join(', '));
  const [interestsText, setInterestsText] = useState(profile.interests.join(', '));

  const splitList = (val: string) =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateProfile({ photoDataUrl: String(reader.result), useDefaultPhoto: false });
      showToast('Profile photo updated');
    };
    reader.readAsDataURL(file);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 pb-24 md:pb-10"
    >
      <div>
        <p className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
          <SettingsIcon className="h-3.5 w-3.5" />
          Preferences &amp; Copy
        </p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Customize your profile, durations, theme, accent glow, and ambient study room. Saved automatically to LocalStorage.
        </p>
      </div>

      {/* Profile Editor */}
      <section className="glass-card space-y-4 rounded-3xl p-6">
        <h2 className="font-display text-lg font-bold">Profile &amp; Editable Text</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs font-medium">
            <span>Display Name</span>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="space-y-1.5 text-xs font-medium">
            <span>Title / Subtitle</span>
            <input
              type="text"
              value={profile.title}
              onChange={(e) => updateProfile({ title: e.target.value })}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-medium">
          <span>Short Biography</span>
          <textarea
            rows={3}
            value={profile.bio}
            onChange={(e) => updateProfile({ bio: e.target.value })}
            placeholder="Write a few lines about yourself..."
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </label>

        <label className="block space-y-1.5 text-xs font-medium">
          <span>Personal Motto</span>
          <input
            type="text"
            value={profile.motto}
            onChange={(e) => updateProfile({ motto: e.target.value })}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1.5 text-xs font-medium">
            <span>Study Goals (comma separated)</span>
            <input
              type="text"
              value={goalsText}
              onChange={(e) => {
                setGoalsText(e.target.value);
                updateProfile({ studyGoals: splitList(e.target.value) });
              }}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="space-y-1.5 text-xs font-medium">
            <span>Favourite Subjects</span>
            <input
              type="text"
              value={subjectsText}
              onChange={(e) => {
                setSubjectsText(e.target.value);
                updateProfile({ favouriteSubjects: splitList(e.target.value) });
              }}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </label>

          <label className="space-y-1.5 text-xs font-medium">
            <span>Interests</span>
            <input
              type="text"
              value={interestsText}
              onChange={(e) => {
                setInterestsText(e.target.value);
                updateProfile({ interests: splitList(e.target.value) });
              }}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <input ref={fileRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent)]"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Upload Profile Photo</span>
          </button>
          <button
            type="button"
            onClick={() => updateProfile({ photoDataUrl: null, useDefaultPhoto: true })}
            className="text-xs text-[var(--ink-muted)] hover:underline"
          >
            Use default portrait
          </button>
        </div>
      </section>

      {/* Timer Durations */}
      <section className="glass-card space-y-4 rounded-3xl p-6">
        <h2 className="font-display text-lg font-bold">Pomodoro Durations</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'Focus (min)', key: 'focusMinutes' as const, val: settings.focusMinutes },
            { label: 'Short Break', key: 'shortBreakMinutes' as const, val: settings.shortBreakMinutes },
            { label: 'Long Break', key: 'longBreakMinutes' as const, val: settings.longBreakMinutes },
            { label: 'Daily Goal (rounds)', key: 'dailyGoalSessions' as const, val: settings.dailyGoalSessions },
          ].map((item) => (
            <label key={item.key} className="space-y-1.5 text-xs font-medium">
              <span>{item.label}</span>
              <input
                type="number"
                min={1}
                max={120}
                value={item.val}
                onChange={(e) =>
                  updateSettings({ [item.key]: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2.5 font-mono text-sm font-bold outline-none focus:border-[var(--accent)]"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          {[
            { label: 'Auto-start next session', key: 'autoStartNext' as const, val: settings.autoStartNext },
            { label: 'Notification chimes', key: 'soundNotifications' as const, val: settings.soundNotifications },
            { label: 'Ambient animations', key: 'animationsEnabled' as const, val: settings.animationsEnabled },
          ].map((toggle) => (
            <button
              key={toggle.key}
              type="button"
              onClick={() => updateSettings({ [toggle.key]: !toggle.val })}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                toggle.val
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
              }`}
            >
              {toggle.label}: {toggle.val ? 'On' : 'Off'}
            </button>
          ))}
        </div>
      </section>

      {/* Theme, Accent & Default Environment */}
      <section className="glass-card space-y-5 rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold">Appearance &amp; Atmosphere</h2>
            <p className="text-xs text-[var(--ink-muted)]">Choose your theme mode, accent glow, and room</p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-2 text-xs font-semibold"
          >
            {theme === 'dark' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            <span className="capitalize">{theme} Mode</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {ACCENT_OPTIONS.map((opt) => {
            const active = settings.accent === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateSettings({ accent: opt.id })}
                className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  active
                    ? 'glow-border border-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span
                  className="h-7 w-7 shrink-0 rounded-full border border-white/20"
                  style={{ background: opt.hex }}
                />
                <div className="min-w-0">
                  <p className="font-display text-xs font-bold">{opt.label}</p>
                  <p className="truncate text-[11px] text-[var(--ink-muted)]">{opt.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        <label className="block max-w-sm space-y-1.5 text-xs font-medium">
          <span>Default Study Environment</span>
          <select
            value={settings.environmentId}
            onChange={(e) => updateSettings({ environmentId: e.target.value as typeof settings.environmentId })}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            {ENVIRONMENTS.map((env) => (
              <option key={env.id} value={env.id} className="bg-charcoal text-white">
                {env.name} — {env.tagline}
              </option>
            ))}
          </select>
        </label>
      </section>

      {/* Reset / Danger Actions */}
      <section className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-3xl p-6">
        <p className="text-xs text-[var(--ink-muted)]">
          All preferences, tasks, streaks, and sessions are stored locally in your browser.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              resetSettings();
              showToast('Settings reset to defaults');
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold hover:bg-[var(--surface-subtle)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Settings</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear all recorded sessions and tasks? This cannot be undone.')) {
                clearAllData();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-500/35 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Data</span>
          </button>
        </div>
      </section>
    </motion.div>
  );
};
