import type { LanguageCode } from '../types/agency';

export type ThemeMode = 'light' | 'white' | 'dark';

export const THEME_STORAGE_KEY = 'al_jazeera_theme_v1';

export const THEME_OPTIONS: Array<{
  id: ThemeMode;
  metaThemeColor: string;
  labels: Record<LanguageCode, string>;
}> = [
  {
    id: 'light',
    metaThemeColor: '#f8fafc',
    labels: {
      so: 'Light',
      en: 'Light',
      ar: 'فاتح',
      tr: 'Açık',
    },
  },
  {
    id: 'white',
    metaThemeColor: '#ffffff',
    labels: {
      so: 'White Light',
      en: 'White Light',
      ar: 'أبيض ناصع',
      tr: 'Saf Beyaz',
    },
  },
  {
    id: 'dark',
    metaThemeColor: '#081122',
    labels: {
      so: 'Dark',
      en: 'Dark',
      ar: 'داكن',
      tr: 'Koyu',
    },
  },
];

export function loadInitialTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'white' || raw === 'dark') {
      return raw;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export function applyThemeToDocument(theme: ThemeMode): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('theme-white', theme === 'white');

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota errors
  }

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    const opt = THEME_OPTIONS.find((t) => t.id === theme);
    if (opt) meta.setAttribute('content', opt.metaThemeColor);
  }
}
