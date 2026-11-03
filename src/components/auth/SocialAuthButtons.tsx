import React, { useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { OAuthModal, type OAuthProvider } from './OAuthModal';

export interface SocialAuthButtonsProps {
  onSuccess?: () => void;
  className?: string;
  actionText?: string;
}

export const SocialAuthButtons: React.FC<SocialAuthButtonsProps> = ({
  onSuccess,
  className = '',
  actionText,
}) => {
  const { t } = useLanguage();
  const [activeModalProvider, setActiveModalProvider] = useState<OAuthProvider | null>(null);

  const openProvider = (provider: OAuthProvider) => {
    setActiveModalProvider(provider);
  };

  const handleClose = () => {
    setActiveModalProvider(null);
  };

  const handleOAuthSuccess = () => {
    setActiveModalProvider(null);
    onSuccess?.();
  };

  return (
    <>
      <div className={`w-full space-y-3 ${className}`}>
        {/* Divider */}
        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-border w-full"></div>
          <span className="bg-bg-panel px-3 text-xs text-text-muted uppercase tracking-wider font-semibold whitespace-nowrap">
            {actionText || t('auth.continueWith')}
          </span>
          <div className="border-t border-border w-full"></div>
        </div>

        {/* Grid of 5 Social & Federated Providers */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {/* Google Button */}
          <button
            type="button"
            onClick={() => openProvider('google')}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-1.5 sm:px-2 rounded-xl border border-border/80 bg-bg-base/70 hover:bg-bg-hover hover:border-text-secondary/50 text-text-primary text-xs font-semibold transition-all duration-200 cursor-pointer shadow-sm group"
            title="Sign in with Google (Gmail)"
          >
            <svg className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
            <span className="hidden sm:inline truncate">{t('auth.google')}</span>
          </button>

          {/* Apple Button */}
          <button
            type="button"
            onClick={() => openProvider('apple')}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-1.5 sm:px-2 rounded-xl border border-border/80 bg-bg-base/70 hover:bg-bg-hover hover:border-text-secondary/50 text-text-primary text-xs font-semibold transition-all duration-200 cursor-pointer shadow-sm group"
            title="Sign in with Apple ID"
          >
            <svg className="w-4 h-4 shrink-0 fill-current transition-transform group-hover:scale-110" viewBox="0 0 170 170">
              <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.7-3.04-7.6-7.7-11.7-13.98-5.87-8.91-10.45-19.12-13.74-30.64-3.29-11.52-4.94-22.39-4.94-32.61 0-16.1 4.2-29.35 12.6-39.75 8.4-10.4 18.59-15.7 30.56-15.89 4.36 0 9.28 1.15 14.76 3.44 5.48 2.29 9.17 3.49 11.08 3.59 1.63 0 5.43-1.25 11.39-3.74 5.96-2.49 11.02-3.63 15.17-3.44 11.09.54 20.36 4.68 27.81 12.4-9.89 5.98-14.74 14.35-14.54 25.11.2 8.48 3.48 15.65 9.83 21.51 6.36 5.87 13.98 9.35 22.88 10.43-2.6 7.61-5.97 15.65-10.1 24.13zM119.22 33.15c0-7.28 2.66-14.18 7.99-20.7 5.33-6.52 11.85-10.65 19.57-12.4 1.09 7.72-.98 15.01-6.2 21.87-5.22 6.85-11.85 11.19-19.9 13.01-.22-.59-.73-1.18-1.46-1.78z" />
            </svg>
            <span className="hidden sm:inline truncate">{t('auth.apple')}</span>
          </button>

          {/* Microsoft / Outlook Button */}
          <button
            type="button"
            onClick={() => openProvider('microsoft')}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-1.5 sm:px-2 rounded-xl border border-border/80 bg-bg-base/70 hover:bg-bg-hover hover:border-text-secondary/50 text-text-primary text-xs font-semibold transition-all duration-200 cursor-pointer shadow-sm group"
            title="Sign in with Microsoft or Outlook"
          >
            <svg className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" viewBox="0 0 21 21">
              <rect x="1" y="1" width="9" height="9" fill="#f25022" />
              <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
              <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
              <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
            </svg>
            <span className="hidden sm:inline truncate">Outlook</span>
          </button>

          {/* GitHub / Git Button */}
          <button
            type="button"
            onClick={() => openProvider('github')}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-1.5 sm:px-2 rounded-xl border border-border/80 bg-bg-base/70 hover:bg-bg-hover hover:border-text-secondary/50 text-text-primary text-xs font-semibold transition-all duration-200 cursor-pointer shadow-sm group"
            title="Sign in with GitHub (Git)"
          >
            <svg className="w-4 h-4 shrink-0 fill-current transition-transform group-hover:scale-110" viewBox="0 0 24 24">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
            <span className="hidden sm:inline truncate">Git</span>
          </button>

          {/* Telegram Button */}
          <button
            type="button"
            onClick={() => openProvider('telegram')}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-1.5 sm:px-2 rounded-xl border border-border/80 bg-bg-base/70 hover:bg-bg-hover hover:border-text-secondary/50 text-text-primary text-xs font-semibold transition-all duration-200 cursor-pointer shadow-sm group"
            title="Authorize with Telegram"
          >
            <svg className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
              <path
                fill="#2AABEE"
                d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.121l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.458c.538-.196 1.006.128.832.943z"
              />
            </svg>
            <span className="hidden sm:inline truncate">{t('auth.telegram')}</span>
          </button>
        </div>
      </div>

      {/* Real OAuth Authentication Modal Dialog */}
      <OAuthModal
        isOpen={Boolean(activeModalProvider)}
        provider={activeModalProvider}
        onClose={handleClose}
        onSuccess={handleOAuthSuccess}
      />
    </>
  );
};

export default SocialAuthButtons;
