import { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContextInstance';
import type { ThemeContextType } from '../contexts/ThemeContextInstance';
export type { Theme, ThemeContextType } from '../contexts/ThemeContextInstance';

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default useTheme;
