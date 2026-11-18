import React from 'react';
import { useTheme } from '../../hooks/useTheme';
import { useLanguage } from '../../hooks/useLanguage';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();

  const isLight = theme === 'light';

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={`group relative inline-flex items-center h-8 px-1.5 py-1 rounded-full border border-border/80 bg-bg-panel/90 hover:border-amber-500/50 hover:bg-bg-hover transition-all duration-300 cursor-pointer shadow-sm select-none focus:outline-none focus:ring-2 focus:ring-amber-500/30 ${className}`}
      title={isLight ? t('theme.dark') : t('theme.light')}
      aria-label="Toggle theme mode"
    >
      {/* Sun / Day Mode Indicator */}
      <span
        className={`flex items-center justify-center w-6 h-6 rounded-full transition-all duration-300 ${
          isLight
            ? 'bg-amber-400/25 text-amber-600 border border-amber-500/40 shadow-sm scale-105'
            : 'text-text-muted opacity-50 group-hover:opacity-80 group-hover:text-amber-500'
        }`}
      >
        <svg
          className="w-3.5 h-3.5 transition-transform duration-300"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          viewBox="0 0 24 24"
        >
          <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity={isLight ? '0.2' : '0'} />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
          />
        </svg>
      </span>

      {/* Moon / Night Mode Indicator */}
      <span
        className={`flex items-center justify-center w-6 h-6 rounded-full transition-all duration-300 ${
          !isLight
            ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40 shadow-sm scale-105'
            : 'text-text-muted opacity-50 group-hover:opacity-80 group-hover:text-sky-500'
        }`}
      >
        <svg
          className="w-3.5 h-3.5 transition-transform duration-300"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity={!isLight ? '0.25' : '0'}
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
          />
        </svg>
      </span>

      {/* Micro Mode Text */}
      <span className="hidden sm:inline-block ml-1 mr-1 text-[10px] font-bold tracking-wider uppercase text-text-secondary group-hover:text-text-primary transition-colors">
        {isLight ? 'Day' : 'Night'}
      </span>
    </button>
  );
};

export default ThemeToggle;
