import { useContext } from 'react';
import { LanguageContext } from '../contexts/LanguageContextInstance';
import type { LanguageContextType } from '../contexts/LanguageContextInstance';
export * from '../constants/languages';
export type { LanguageContextType } from '../contexts/LanguageContextInstance';

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export default useLanguage;
