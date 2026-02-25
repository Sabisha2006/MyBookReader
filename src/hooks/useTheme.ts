/**
 * MyBookReader - 主題 Hook
 */

import React, { createContext, useContext, useMemo } from 'react';
import { readingThemes } from '../constants/theme';
import { useSettingsStore } from '../stores/settingsStore';
import type { ThemeColors } from '../types';

interface ThemeContextValue {
  theme: typeof readingThemes.day;
  themeType: 'day' | 'night' | 'sepia' | 'twilight';
  colors: ThemeColors;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme: themeType } = useSettingsStore();
  const theme = readingThemes[themeType];
  
  const colors = useMemo<ThemeColors>(() => {
    const isDark = themeType === 'night' || themeType === 'twilight';
    return {
      background: theme.background,
      surface: isDark ? '#12122A' : '#FFFFFF',
      text: theme.text,
      textSecondary: themeType === 'day' ? '#636E72' : '#A0A0B0',
      border: isDark ? 'rgba(255,255,255,0.1)' : '#E8E8E8',
      accent: theme.accent,
      toolbar: theme.toolbar,
    };
  }, [theme, themeType]);
  
  const value = useMemo(() => ({
    theme,
    themeType,
    colors,
    isDark: themeType === 'night' || themeType === 'twilight',
  }), [theme, themeType, colors]);
  
  return React.createElement(ThemeContext.Provider, { value }, children);
};

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
