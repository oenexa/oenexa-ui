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

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <Routes>
            {/* Landing Page Route */}
            <Route path="/" element={<LandingPage />} />

            {/* Markets Overview Route */}
            <Route path="/markets" element={<MarketsPage />} />
            
            {/* Identity & KYC Verification Hub */}
            <Route path="/kyc" element={<KycPage />} />
            <Route path="/security" element={<SecurityCenterPage />} />
            
            {/* Full-Page Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Trading Dashboard App Routes */}
            <Route path="/trade" element={<TradingLayout />}>
              <Route index element={<TradingDashboard />} />
              <Route path="auth" element={<DashboardAuthPage />} />
              <Route path="login" element={<DashboardAuthPage defaultTab="login" />} />
              <Route path="register" element={<DashboardAuthPage defaultTab="register" />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
