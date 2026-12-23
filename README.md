# Ben's Study Space

A premium, mobile-first lo-fi study & focus application built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lucide React**, **Recharts**, and a **9-channel Web Audio API ambient mixer**.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Features

- **6 Animated Study Environments:** Rainy Night, Cozy Café, Midnight Library, Sunset Studio, Forest Cabin, and Space Station — each with original anime-inspired lo-fi artwork, subtle animated rain/clouds/steam/stars/fireflies, day/night tinting, and matching ambient audio.
- **Advanced Pomodoro Timer:** Drift-free circular countdown ring (accurate across tab switches), Focus / Short Break / Long Break modes, custom durations, auto-start toggle, 4-round cycle tracking, completion chimes, confetti celebrations, and full-screen Focus Mode.
- **9-Channel Web Audio Sound Mixer:** Simultaneous layering for Lo-fi Beats, Rain, Thunder, Café Ambience, Fireplace, Forest Sounds, Ocean Waves, Keyboard Typing, and White Noise with master volume, mute all, built-in presets, and custom saved presets.
- **Study Task Manager:** Add, edit, delete, complete, filter, prioritize, and assign subjects & estimated Pomodoro rounds. Click any task to track completed focus rounds directly from the timer.
- **Streak System & Analytics:** Daily & longest streak counter, Study Level & XP bar, GitHub-style 12-week heatmap, daily challenge progress, achievement badges, and live Recharts analytics computed strictly from your recorded sessions.
- **About Me & Settings:** Editable profile (name, title, bio, motto, goals, subjects, interests, photo upload with initials fallback), theme switch (dark/light), accent colour switcher (`#A855F7`, `#C4F135`, `#C4B5FD`), durations, notifications, and LocalStorage persistence.

## Keyboard Shortcuts

- `Space` — Start / Pause timer
- `R` — Reset current timer
- `M` — Mute / Unmute ambient mix
- `F` — Toggle full-screen Focus Mode

## Customizing Content & Assets

- Default text, environments, sound mixes, quotes, achievements, and profile defaults live in [src/config/defaults.ts](file:///c:/Users/hp/Desktop/embarko/src/config/defaults.ts).
- Replace room artwork or your default portrait anytime inside [src/assets/images](file:///c:/Users/hp/Desktop/embarko/src/assets/images).
