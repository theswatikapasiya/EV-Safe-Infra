import * as React from 'react';

import type { PortalTheme } from '@/types/theme';

export interface ThemeContextValue {
  theme: PortalTheme;
  setTheme: (theme: PortalTheme) => void;
  toggleTheme: () => void;
}

export const ThemeContext = React.createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = 'evsafeinfra.portal_theme';

export function ThemeProvider({
  children,
  defaultTheme = 'owner',
}: {
  children: React.ReactNode;
  defaultTheme?: PortalTheme;
}) {
  const [theme, setThemeState] = React.useState<PortalTheme>(() => {
    if (typeof window === 'undefined') {
      return defaultTheme;
    }
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'command' || stored === 'owner' ? stored : defaultTheme;
  });

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const setTheme = React.useCallback((nextTheme: PortalTheme) => {
    setThemeState(nextTheme);
  }, []);

  const toggleTheme = React.useCallback(() => {
    setThemeState((current) => (current === 'owner' ? 'command' : 'owner'));
  }, []);

  const value = React.useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

