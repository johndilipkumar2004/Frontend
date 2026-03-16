import React, { createContext, useContext, useState, ReactNode } from 'react';
import { COLORS } from '../utils/theme';

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
  colors: typeof COLORS & {
    background: string;
    cardBg: string;
    primaryText: string;
    secondaryText: string;
    borderColor: string;
  };
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(true);

  const toggleTheme = () => setIsDark(prev => !prev);

  const colors = {
    ...COLORS,
    background: isDark ? COLORS.bg : COLORS.lightBg,
    cardBg: isDark ? COLORS.card : COLORS.lightCard,
    primaryText: isDark ? COLORS.text : COLORS.lightText,
    secondaryText: isDark ? COLORS.text2 : COLORS.lightText2,
    borderColor: isDark ? COLORS.border : COLORS.lightBorder,
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
};
