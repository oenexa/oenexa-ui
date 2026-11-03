import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { userService } from '../services/userService';

export interface AuthUser {
  email: string | null;
  username: string | null;
}

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return Boolean(localStorage.getItem('oenexa_jwt'));
  });
  const [userEmail, setUserEmail] = useState<string | null>(() => {
    return localStorage.getItem('oenexa_email');
  });
  const [username, setUsername] = useState<string | null>(() => {
    return localStorage.getItem('oenexa_username');
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('oenexa_jwt');
    const storedEmail = localStorage.getItem('oenexa_email');
    const storedUsername = localStorage.getItem('oenexa_username');

    if (token) {
      setIsAuthenticated(true);
      setUserEmail(storedEmail);
      setUsername(storedUsername || (storedEmail ? storedEmail.split('@')[0] : 'User'));
    } else {
      setIsAuthenticated(false);
      setUserEmail(null);
      setUsername(null);
    }
  }, []);

  const login = useCallback(
    (token: string, email?: string | null, user?: string | null, refreshToken?: string | null) => {
      localStorage.setItem('oenexa_jwt', token);
      if (email) {
        localStorage.setItem('oenexa_email', email);
        setUserEmail(email);
      }
      const resolvedUser = user || (email ? email.split('@')[0] : 'User');
      localStorage.setItem('oenexa_username', resolvedUser);
      setUsername(resolvedUser);

      // Record in verified real users list
      userService.registerUser({ username: resolvedUser, email: email || undefined });

      if (refreshToken) {
        localStorage.setItem('oenexa_refresh_token', refreshToken);
      }

      setIsAuthenticated(true);
      navigate('/trade');
    },
    [navigate]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('oenexa_jwt');
    localStorage.removeItem('oenexa_email');
    localStorage.removeItem('oenexa_username');
    localStorage.removeItem('oenexa_refresh_token');
    setIsAuthenticated(false);
    setUserEmail(null);
    setUsername(null);
    navigate('/login');
  }, [navigate]);

  return { isAuthenticated, userEmail, username, login, logout };
};
