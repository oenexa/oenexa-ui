import React from 'react';
import { DashboardAuthCard } from '../components/auth/DashboardAuthCard';
import { AuthMarketSidebar } from '../components/auth/AuthMarketSidebar';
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
    <div className="flex-1 w-full h-full relative flex items-center justify-center p-4 sm:p-6 lg:p-8 overflow-y-auto">
      {/* Subtle Studio Backdrop behind the dashboard card */}
      <StudioBackdrop showEmbers={true} beamOpacity={0.4} />

      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10 my-4">
        {/* Live Market List on Large screens */}
        <div className="hidden lg:block lg:col-span-5 h-full">
          <AuthMarketSidebar className="h-full min-h-[460px]" />
        </div>

        {/* Dashboard Auth Card */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="w-full max-w-md">
            <DashboardAuthCard
              defaultTab={defaultTab}
              variant="page"
              onSuccess={() => navigate('/trade')}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardAuthPage;
