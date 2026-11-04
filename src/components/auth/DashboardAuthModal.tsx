import React, { useEffect } from 'react';
import { DashboardAuthCard } from './DashboardAuthCard';

export interface DashboardAuthModalProps {
  isOpen: boolean;
  defaultTab?: 'login' | 'register';
  onClose: () => void;
  onSuccess?: () => void;
}

export const DashboardAuthModal: React.FC<DashboardAuthModalProps> = ({
  isOpen,
  defaultTab = 'login',
  onClose,
  onSuccess,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop with blur */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300 animate-fadeIn"
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-md z-10 transition-transform duration-300 animate-scaleUp">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-bg-panel border border-border text-text-secondary hover:text-text-primary flex items-center justify-center font-bold z-20 shadow-lg cursor-pointer transition-colors"
          title="Close"
        >
          ✕
        </button>

        <DashboardAuthCard
          defaultTab={defaultTab}
          variant="modal"
          onSuccess={() => {
            onSuccess?.();
            onClose();
          }}
        />
      </div>
    </div>
  );
};

export default DashboardAuthModal;
