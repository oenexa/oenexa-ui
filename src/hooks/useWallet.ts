import { useState, useEffect, useCallback } from 'react';
import { walletService } from '../services/walletService';
import type { OrderPlacementRequest, OrderPlacementResponse, ActiveOrder } from '../services/walletService';
import { useAuth } from './useAuth';

export const WALLET_UPDATED_EVENT = 'oenexa:wallet:updated';
export const ORDERS_UPDATED_EVENT = 'oenexa:orders_updated';

export const useWallet = () => {
  const { userEmail } = useAuth();
  const [balances, setBalances] = useState<Record<string, { available: number; locked: number }>>({});
  const [orders, setOrders] = useState<ActiveOrder[]>([]);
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

  const fetchOrders = useCallback(async () => {
    try {
      const ords = await walletService.getOrders(userEmail || undefined);
      setOrders(ords);
    } catch {
      // Ignore
    }
  }, [userEmail]);

  useEffect(() => {
    fetchBalances();
    fetchOrders();

    const handleWalletUpdate = () => {
      fetchBalances();
    };

    const handleOrdersUpdate = () => {
      fetchOrders();
    };

    window.addEventListener(WALLET_UPDATED_EVENT, handleWalletUpdate);
    window.addEventListener(ORDERS_UPDATED_EVENT, handleOrdersUpdate);

    return () => {
      window.removeEventListener(WALLET_UPDATED_EVENT, handleWalletUpdate);
      window.removeEventListener(ORDERS_UPDATED_EVENT, handleOrdersUpdate);
    };
  }, [fetchBalances, fetchOrders]);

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
        await fetchOrders();
        return result;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Order execution failed';
        setError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [userEmail, fetchOrders]
  );

  const cancelOrder = useCallback(
    async (orderId: string): Promise<boolean> => {
      try {
        const success = await walletService.cancelOrder(orderId, userEmail || undefined);
        if (success) {
          await fetchOrders();
          await fetchBalances();
        }
        return success;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Order cancellation failed';
        setError(msg);
        return false;
      }
    },
    [userEmail, fetchOrders, fetchBalances]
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

  const openOrders = orders.filter((o) => o.status === 'NEW' || o.status === 'PARTIALLY_FILLED');

  return {
    balances,
    orders,
    openOrders,
    available,
    locked,
    loading,
    error,
    lastOrder,
    placeOrder,
    cancelOrder,
    deposit,
    refresh: fetchBalances,
    refreshOrders: fetchOrders,
  };
};

export default useWallet;
