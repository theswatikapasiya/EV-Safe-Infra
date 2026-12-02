import * as React from 'react';

import { ThemeContext, type ThemeContextValue } from '@/app/providers/ThemeProvider';

export function useTheme(): ThemeContextValue {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

