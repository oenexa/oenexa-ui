import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoginAccessPanel } from '../components/auth/LoginAccessPanel';
import { QuantumAuthLayout } from '../components/auth/QuantumAuthLayout';
import { QuantumAuthShowcase } from '../components/auth/QuantumAuthShowcase';
import { useAuth } from '../hooks/useAuth';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  fetchPqHandshake,
  type PqHandshakeData,
  type QuantumAuthResult,
} from '../services/quantumAuthService';

export const Login: React.FC = () => {
  useDocumentTitle('Log in · OENEXA');
  const { login } = useAuth();
  const [handshake, setHandshake] = useState<PqHandshakeData | null>(null);
  const [handshakeLoading, setHandshakeLoading] = useState(false);

  const loadHandshake = useCallback(async () => {
    if (import.meta.env?.MODE === 'test') return;
    setHandshakeLoading(true);
    try {
      setHandshake(await fetchPqHandshake());
    } catch {
      setHandshake(null);
    } finally {
      setHandshakeLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHandshake();
  }, [loadHandshake]);

  const finishAuthSession = (data: QuantumAuthResult, fallbackId: string) => {
    const token = data.accessToken || data.token;
    if (!token) throw new Error('Authentication succeeded but the session token was missing.');

    const email = data.email || (fallbackId.includes('@') ? fallbackId : null);
    const username = data.username || (email ? email.split('@')[0] : fallbackId);
    login(token, email, username, data.refreshToken, '/buy', {
      pqKeyFingerprint: data.pqKeyFingerprint ?? null,
      authMethod: data.authMethod ?? 'PASSWORD',
      roles: data.roles,
      kycTier: data.kycTier ?? null,
    });
  };

  return (
    <QuantumAuthLayout
      rightHeader={
        <>
          <Link to="/buy" className="transition-colors hover:text-white">Buy ONXC</Link>
          <Link to="/pay" className="transition-colors hover:text-white">Payments</Link>
          <Link to="/reserves" className="hidden transition-colors hover:text-white sm:inline-block">
            Proof of Reserves
          </Link>
        </>
      }
      footerText="OENEXA account access"
    >
      <LoginAccessPanel
        handshake={handshake}
        handshakeLoading={handshakeLoading}
        onAuthenticated={finishAuthSession}
      />
      <div className="lg:col-span-6">
        <QuantumAuthShowcase
          handshake={handshake}
          handshakeLoading={handshakeLoading}
          onRefreshHandshake={() => void loadHandshake()}
          mode="login"
        />
      </div>
    </QuantumAuthLayout>
  );
};

export default Login;
