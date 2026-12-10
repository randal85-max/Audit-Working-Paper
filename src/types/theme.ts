export type ThemeId = 'light' | 'paper' | 'dark' | 'midnight';

export interface ThemeOption {
  id: ThemeId;
  label: string;
  isDark: boolean;
  swatchBg: string;
  swatchBorder: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'light',
    label: 'Light',
    isDark: false,
    swatchBg: '#F8FAFC',
    swatchBorder: '#CBD5E1',
  },
  {
    id: 'paper',
    label: 'Warm Paper',
    isDark: false,
    swatchBg: '#F3EFE6',
    swatchBorder: '#C8BDA9',
  },
  {
    id: 'dark',
    label: 'Dark',
    isDark: true,
    swatchBg: '#131926',
    swatchBorder: '#36445E',
  },
  {
    id: 'midnight',
    label: 'Midnight',
    isDark: true,
    swatchBg: '#0E1C2F',
    swatchBorder: '#2E4D7A',
  },
];

const THEME_STORAGE_KEY = 'audit_working_paper_pro_theme';

export function loadSavedTheme(): ThemeId {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
    if (saved && THEME_OPTIONS.some((t) => t.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export function applyTheme(theme: ThemeId): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  const option = THEME_OPTIONS.find((t) => t.id === theme);
  if (option?.isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}
