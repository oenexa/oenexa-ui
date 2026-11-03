import React from 'react';
import { DashboardAuthCard } from '../components/auth/DashboardAuthCard';
import { StudioBackdrop } from '../components/cinematic/StudioBackdrop';
import { useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export interface DashboardAuthPageProps {
  defaultTab?: 'login' | 'register';
}

export const DashboardAuthPage: React.FC<DashboardAuthPageProps> = ({ defaultTab = 'login' }) => {
  useDocumentTitle(defaultTab === 'register' ? 'Register' : 'Login');
  const navigate = useNavigate();

  return (
    <div className="flex-1 w-full h-full relative flex items-center justify-center p-4 overflow-y-auto">
      {/* Subtle Studio Backdrop behind the dashboard card */}
      <StudioBackdrop showEmbers={true} beamOpacity={0.4} />

      <div className="w-full max-w-md relative z-10 my-8">
        <DashboardAuthCard
          defaultTab={defaultTab}
          variant="page"
          onSuccess={() => navigate('/trade')}
        />
      </div>
    </div>
  );
};

export default DashboardAuthPage;
