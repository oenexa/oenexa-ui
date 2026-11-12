import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import TradingLayout from './layouts/TradingLayout';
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
            
            {/* Unified Trading, Exchange & Wallet Routes */}
            <Route path="/trade" element={<TradingLayout />}>
              <Route index element={<TradingDashboard />} />
              <Route path="auth" element={<DashboardAuthPage />} />
              <Route path="login" element={<DashboardAuthPage defaultTab="login" />} />
              <Route path="register" element={<DashboardAuthPage defaultTab="register" />} />
            </Route>
            <Route path="/exchange" element={<TradingLayout />}>
              <Route index element={<TradingDashboard />} />
            </Route>
            <Route path="/wallet" element={<TradingLayout />}>
              <Route index element={<TradingDashboard />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
