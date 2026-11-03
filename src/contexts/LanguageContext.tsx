import React, { useEffect, useState } from 'react';
import {
  type SupportedLanguage,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
} from '../constants/languages';
import { LanguageContext } from './LanguageContextInstance';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('oenexa-lang') as SupportedLanguage;
      if (stored && TRANSLATIONS[stored]) return stored;
      const browserLang = navigator.language?.slice(0, 2) as SupportedLanguage;
      if (browserLang && TRANSLATIONS[browserLang]) return browserLang;
    }
    return 'en';
  });

  const currentLanguageInfo =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    localStorage.setItem('oenexa-lang', language);
    document.documentElement.lang = language;
    document.documentElement.dir = currentLanguageInfo.dir;
  }, [language, currentLanguageInfo.dir]);

  const setLanguage = (lang: SupportedLanguage) => {
    if (TRANSLATIONS[lang]) {
      setLanguageState(lang);
    }
  };

  const t = (key: string): string => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, currentLanguageInfo, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export default LanguageProvider;
