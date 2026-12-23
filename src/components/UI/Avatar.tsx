import React from 'react';
import { DEFAULT_PROFILE_PHOTO } from '../../config/defaults';
import type { ProfileData } from '../../types';

interface AvatarProps {
  profile: ProfileData;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  glow?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-20 w-20 text-xl',
  xl: 'h-32 w-32 sm:h-40 sm:w-40 text-4xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  profile,
  size = 'sm',
  glow = false,
  className = '',
}) => {
  const src = profile.photoDataUrl || (profile.useDefaultPhoto ? DEFAULT_PROFILE_PHOTO : null);
  const initials = (profile.name || 'B')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] font-display font-bold tracking-tight ${SIZE_MAP[size]} ${
        glow ? 'glow-border ring-2 ring-[var(--accent)]/40 ring-offset-2 ring-offset-[var(--bg)]' : ''
      } ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={profile.name}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="bg-gradient-to-br from-[var(--ink)] to-[var(--accent)] bg-clip-text text-transparent">
          {initials}
        </span>
      )}
    </div>
  );
};
