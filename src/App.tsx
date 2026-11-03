import { BrowserRouter, Routes, Route } from 'react-router-dom';
import TradingLayout from './layouts/TradingLayout';
import TradingDashboard from './pages/TradingDashboard';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page Route */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Trading App Routes with the main Layout */}
        <Route path="/trade" element={<TradingLayout />}>
          <Route index element={<TradingDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
