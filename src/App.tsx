import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { TradingLayout } from './layouts/TradingLayout';
import TradingDashboard from './pages/TradingDashboard';
import DashboardAuthPage from './pages/DashboardAuthPage';
import LandingPage from './pages/LandingPage';
import MarketsPage from './pages/MarketsPage';
import KycPage from './pages/KycPage';
import Login from './pages/Login';
import Register from './pages/Register';
import { SecurityCenterPage } from './pages/SecurityCenterPage';
import { AdminPortalPage } from './pages/AdminPortalPage';
import { DocsPortalPage } from './pages/DocsPortalPage';
import {
  DashboardOverviewPage,
  PayPortalPage,
  BlockchainPortalPage,
  AiPortalPage,
  OengoPortalPage,
  SettingsPortalPage,
} from './pages/EcosystemPortalPages';

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <Routes>
            {/* Landing Page Route */}
            <Route path="/" element={<LandingPage />} />

            {/* Markets & Coin Information Routes */}
            <Route path="/markets" element={<MarketsPage />} />
            <Route path="/coins" element={<MarketsPage />} />
            <Route path="/coins/:symbol" element={<MarketsPage />} />

            {/* Identity, KYC, Admin & Docs Routes */}
            <Route path="/kyc" element={<KycPage />} />
            <Route path="/security" element={<SecurityCenterPage />} />
            <Route path="/admin" element={<AdminPortalPage />} />
            <Route path="/docs" element={<DocsPortalPage />} />

            {/* Full-Page Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Canonical Portal Routes Governed under app.oenexa.com */}
            <Route element={<TradingLayout />}>
              <Route path="/dashboard" element={<DashboardOverviewPage />} />
              <Route path="/pay" element={<PayPortalPage />} />
              <Route path="/blockchain" element={<BlockchainPortalPage />} />
              <Route path="/ai" element={<AiPortalPage />} />
              <Route path="/oengo" element={<OengoPortalPage />} />
              <Route path="/settings" element={<SettingsPortalPage />} />

              {/* Trading & Exchange Routes */}
              <Route path="/trade" element={<TradingDashboard />} />
              <Route path="/trade/auth" element={<DashboardAuthPage />} />
              <Route path="/trade/login" element={<DashboardAuthPage defaultTab="login" />} />
              <Route path="/trade/register" element={<DashboardAuthPage defaultTab="register" />} />
              <Route path="/exchange" element={<TradingDashboard />} />
              <Route path="/wallet" element={<TradingDashboard />} />
            </Route>

            {/* Fallback to Dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
