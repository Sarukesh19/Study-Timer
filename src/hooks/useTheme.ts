import { useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { AccentId, ThemeMode } from '../types';

export function useTheme(accent: AccentId) {
  const [theme, setTheme] = useLocalStorage<ThemeMode>('bss_theme', 'dark');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0A0A0A' : '#F5F5F5');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accent);
  }, [accent]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return { theme, setTheme, toggleTheme };
}
