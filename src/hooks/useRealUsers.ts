import { useState, useEffect } from 'react';
import { userService, type RealUser, type PlatformTrustMetrics } from '../services/userService';

export const useRealUsers = () => {
  const [users, setUsers] = useState<RealUser[]>(() => userService.getUsers());
  const [metrics, setMetrics] = useState<PlatformTrustMetrics>(() => userService.getTrustMetrics());

  useEffect(() => {
    const unsubscribe = userService.subscribe(() => {
      setUsers(userService.getUsers());
      setMetrics(userService.getTrustMetrics());
    });
    return () => unsubscribe();
  }, []);

  return {
    users,
    metrics,
    userCount: users.length,
  };
};

export default useRealUsers;
