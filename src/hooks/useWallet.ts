import { useState, useEffect, useCallback } from 'react';
import { walletService } from '../services/walletService';
import type { OrderPlacementRequest, OrderPlacementResponse } from '../services/walletService';
import { useAuth } from './useAuth';

export const WALLET_UPDATED_EVENT = 'oenexa:wallet:updated';

export const useWallet = () => {
  const { userEmail } = useAuth();
  const [balances, setBalances] = useState<Record<string, { available: number; locked: number }>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<OrderPlacementResponse | null>(null);

  const fetchBalances = useCallback(async () => {
    try {
      const data = await walletService.getBalances(userEmail || undefined);
      setBalances(data);
      setError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load balances';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [userEmail]);

  useEffect(() => {
    fetchBalances();

    const handleUpdate = () => {
      fetchBalances();
    };

    window.addEventListener(WALLET_UPDATED_EVENT, handleUpdate);
    return () => {
      window.removeEventListener(WALLET_UPDATED_EVENT, handleUpdate);
    };
  }, [fetchBalances]);

  const available = useCallback(
    (currency: string): number => {
      const curr = currency.toUpperCase();
      return balances[curr]?.available ?? 0;
    },
    [balances]
  );

  const locked = useCallback(
    (currency: string): number => {
      const curr = currency.toUpperCase();
      return balances[curr]?.locked ?? 0;
    },
    [balances]
  );

  const placeOrder = useCallback(
    async (request: OrderPlacementRequest): Promise<OrderPlacementResponse> => {
      setLoading(true);
      setError(null);
      try {
        const result = await walletService.placeOrder(request, userEmail || undefined);
        setLastOrder(result);
        // Dispatch event so other components update their balance
        window.dispatchEvent(new CustomEvent(WALLET_UPDATED_EVENT));
        return result;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Order execution failed';
        setError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [userEmail]
  );

  const deposit = useCallback(
    async (currency: string, amount: number) => {
      setLoading(true);
      setError(null);
      try {
        await walletService.deposit(currency, amount, userEmail || undefined);
        window.dispatchEvent(new CustomEvent(WALLET_UPDATED_EVENT));
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Deposit failed';
        setError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [userEmail]
  );

  return {
    balances,
    available,
    locked,
    loading,
    error,
    lastOrder,
    placeOrder,
    deposit,
    refresh: fetchBalances,
  };
};

export default useWallet;
