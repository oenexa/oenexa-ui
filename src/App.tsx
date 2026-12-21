import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import LandingPage from './pages/LandingPage';
import MarketsPage from './pages/MarketsPage';
import TradingTerminalPage from './pages/TradingTerminalPage';
import PortfolioPage from './pages/PortfolioPage';
import KycPage from './pages/KycPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { SecurityCenterPage } from './pages/SecurityCenterPage';
import { AdminPortalPage } from './pages/AdminPortalPage';
import { DocsPortalPage } from './pages/DocsPortalPage';
import PrimePage from './pages/PrimePage';
import EarnPage from './pages/EarnPage';
import ProofOfReservesPage from './pages/ProofOfReservesPage';
import BuyOnxcPage from './pages/BuyOnxcPage';
import QuantumWalletPage from './pages/QuantumWalletPage';
import TradingBotsPage from './pages/TradingBotsPage';

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <Routes>
            {/* Core Institutional Views */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/markets" element={<MarketsPage />} />
            <Route path="/coins" element={<MarketsPage />} />
            <Route path="/coins/:symbol" element={<MarketsPage />} />

            {/* OENEXA Prime & Earn Ecosystem */}
            <Route path="/prime" element={<PrimePage />} />
            <Route path="/earn" element={<EarnPage />} />

            {/* Proof of Reserves & Mainnet Registry */}
            <Route path="/reserves" element={<ProofOfReservesPage />} />
            <Route path="/proof-of-reserves" element={<ProofOfReservesPage />} />

            {/* Live Spot Trading Terminal & Bitget Spot Grid Bots */}
            <Route path="/trade" element={<Navigate to="/trade/BTC_USDT" replace />} />
            <Route path="/trade/:symbol" element={<TradingTerminalPage />} />
            <Route path="/exchange" element={<Navigate to="/trade/BTC_USDT" replace />} />
            <Route path="/bots" element={<TradingBotsPage />} />
            <Route path="/trading-bots" element={<TradingBotsPage />} />

            {/* Real-time Portfolio & Quantum-Proof L1 Wallet */}
            <Route path="/portfolio" element={<PortfolioPage />} />
            <Route path="/wallet" element={<QuantumWalletPage />} />

            {/* ONXC Fiat On-Ramp & Tri-Rail Payment System */}
            <Route path="/buy" element={<BuyOnxcPage defaultTab="onramp" />} />
            <Route path="/buy-crypto" element={<BuyOnxcPage defaultTab="onramp" />} />
            <Route path="/pay" element={<BuyOnxcPage defaultTab="merchant" />} />
            <Route path="/payments" element={<BuyOnxcPage defaultTab="merchant" />} />

            {/* Authentication */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/register" element={<Signup />} />

            {/* Identity & Administration */}
            <Route path="/kyc" element={<KycPage />} />
            <Route path="/security" element={<SecurityCenterPage />} />
            <Route path="/admin" element={<AdminPortalPage />} />
            <Route path="/docs" element={<DocsPortalPage />} />

            {/* Global Fallback Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
