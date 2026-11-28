export type ThemeMode = 'light' | 'dark';
export type BgOption = 'slate' | 'warm' | 'navy' | 'oled';

export interface ThemeState {
  mode: ThemeMode;
  bgOption: BgOption;
}

const THEME_MODE_KEY = 'cyberaware_theme_mode';
const THEME_BG_KEY = 'cyberaware_theme_bg';

export function getInitialTheme(): ThemeState {
  if (typeof window === 'undefined') {
    return { mode: 'dark', bgOption: 'slate' };
  }

  const storedMode = window.localStorage.getItem(THEME_MODE_KEY) as ThemeMode | null;
  const storedBg = window.localStorage.getItem(THEME_BG_KEY) as BgOption | null;

  let mode: ThemeMode = 'dark';
  if (storedMode === 'light' || storedMode === 'dark') {
    mode = storedMode;
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    mode = 'light';
  }

  const bgOption: BgOption =
    storedBg && ['slate', 'warm', 'navy', 'oled'].includes(storedBg)
      ? storedBg
      : 'slate';

  return { mode, bgOption };
}

export function applyThemeToDocument(theme: ThemeState): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;

  // Set class for mode
  if (theme.mode === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
    root.setAttribute('data-theme', 'dark');
  } else {
    root.classList.add('light');
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
  }

  // Set background option attribute
  root.setAttribute('data-theme-bg', theme.bgOption);

  // Sync localStorage
  try {
    window.localStorage.setItem(THEME_MODE_KEY, theme.mode);
    window.localStorage.setItem(THEME_BG_KEY, theme.bgOption);
  } catch {
    // Ignore storage quota
  }
}
