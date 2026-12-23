/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Sora"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Space Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        midnight: '#0A0A0A',
        charcoal: '#181818',
        offwhite: '#F5F5F5',
        accent: {
          purple: '#A855F7',
          lime: '#C4F135',
          lavender: '#C4B5FD',
        },
      },
      boxShadow: {
        glow: '0 0 40px -10px var(--accent-glow)',
        glass: '0 20px 60px -20px rgba(0, 0, 0, 0.45)',
        'glass-light': '0 18px 48px -20px rgba(10, 10, 10, 0.14)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
