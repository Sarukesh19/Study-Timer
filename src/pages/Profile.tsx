import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Camera, Edit3, Quote, RotateCcw, Sparkles, User } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { Avatar } from '../components/UI/Avatar';

export const Profile: React.FC = () => {
  const { profile, updateProfile, streak, setPage, showToast } = useStudio();
  const fileRef = useRef<HTMLInputElement>(null);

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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
            <User className="h-3.5 w-3.5" />
            Personal Profile
          </p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            About Me
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setPage('settings')}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold transition-colors hover:border-[var(--accent)]"
        >
          <Edit3 className="h-3.5 w-3.5" />
          <span>Edit Profile in Settings</span>
        </button>
      </div>

      <div className="glass-card relative overflow-hidden rounded-4xl p-6 sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[var(--accent)]/20 blur-[100px]" />

        <div className="relative z-10 flex flex-col items-center gap-8 sm:flex-row sm:items-start">
          {/* Glowing Avatar Column */}
          <div className="flex flex-col items-center gap-3">
            <Avatar profile={profile} size="xl" glow />
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--accent)]"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Upload Photo</span>
              </button>
              {(profile.photoDataUrl || profile.useDefaultPhoto) && (
                <button
                  type="button"
                  title="Use initials avatar"
                  onClick={() => updateProfile({ photoDataUrl: null, useDefaultPhoto: false })}
                  className="rounded-full border border-[var(--border)] p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Info Column */}
          <div className="flex-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[var(--accent)]">
              <Sparkles className="h-3 w-3" />
              Level {streak.stats.level} · {streak.stats.xp} XP
            </div>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {profile.name}
            </h2>
            <p className="mt-1 text-sm font-medium text-[var(--ink-muted)]">{profile.title}</p>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)]">
              {profile.bio ||
                'Add a short personal biography in Settings to introduce yourself here.'}
            </p>

            {profile.motto && (
              <blockquote className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5 text-xs italic">
                <Quote className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>{profile.motto}</span>
              </blockquote>
            )}
          </div>
        </div>
      </div>

      {/* Details Trio */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: 'Study Goals', items: profile.studyGoals },
          { label: 'Favourite Subjects', items: profile.favouriteSubjects },
          { label: 'Interests', items: profile.interests },
        ].map((group) => (
          <div key={group.label} className="glass-card rounded-3xl p-5">
            <h3 className="mb-3 font-display text-sm font-bold">{group.label}</h3>
            {group.items.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">Customize in Settings</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 py-1 text-xs font-medium"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
};
