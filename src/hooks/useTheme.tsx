import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ThemeId } from '../types/portfolio';
import { DEFAULT_THEME, THEMES, THEME_STORAGE_KEY } from '../themes/themes';

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isValidTheme(value: string | null): value is ThemeId {
  return value === 'night' || value === 'dune' || value === 'basalt';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    if (typeof window === 'undefined') return DEFAULT_THEME;
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (isValidTheme(saved)) return saved;
    } catch {
      // Ignore storage access errors
    }
    return DEFAULT_THEME;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const setTheme = (next: ThemeId) => {
    if (THEMES.some((t) => t.id === next)) {
      setThemeState(next);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
