import type { PaperOrder, PortfolioBalance } from './marketTypes';

const STORAGE_KEY_BALANCES = 'oenexa_portfolio_balances';
const STORAGE_KEY_ORDERS = 'oenexa_paper_orders';

const DEFAULT_BALANCES: Record<string, number> = {
  USDT: 50000.0,
  EUR: 10000.0,
  BTC: 1.25,
  ETH: 14.5,
  SOL: 85.0,
};

class PaperTradingService {
  private balances: Map<string, { free: number; locked: number }> = new Map();
  private orders: PaperOrder[] = [];
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const savedBal = localStorage.getItem(STORAGE_KEY_BALANCES);
      if (savedBal) {
        const parsed = JSON.parse(savedBal);
        Object.entries(parsed).forEach(([sym, val]: [string, any]) => {
          this.balances.set(sym, { free: Number(val.free) || 0, locked: Number(val.locked) || 0 });
        });
      } else {
        Object.entries(DEFAULT_BALANCES).forEach(([sym, amount]) => {
          this.balances.set(sym, { free: amount, locked: 0 });
        });
        this.saveToStorage();
      }

      const savedOrders = localStorage.getItem(STORAGE_KEY_ORDERS);
      if (savedOrders) {
        this.orders = JSON.parse(savedOrders);
      }
    } catch {
      // Fallback
    }
  }

  private saveToStorage(): void {
    const balObj: Record<string, { free: number; locked: number }> = {};
    this.balances.forEach((val, sym) => {
      balObj[sym] = val;
    });
    localStorage.setItem(STORAGE_KEY_BALANCES, JSON.stringify(balObj));
    localStorage.setItem(STORAGE_KEY_ORDERS, JSON.stringify(this.orders));
    this.notify();
  }

  public subscribe(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private notify(): void {
    this.listeners.forEach((cb) => cb());
  }

  public getBalances(): PortfolioBalance[] {
    const list: PortfolioBalance[] = [];
    this.balances.forEach((val, symbol) => {
      list.push({
        symbol,
        free: val.free,
        locked: val.locked,
      });
    });
    return list;
  }

  public getAvailableBalance(symbol: string): number {
    return this.balances.get(symbol.toUpperCase())?.free || 0;
  }

  public getOrders(pair?: string): PaperOrder[] {
    if (pair) {
      return this.orders.filter((o) => o.pair.toUpperCase() === pair.toUpperCase());
    }
    return [...this.orders];
  }

  public cancelOrder(orderId: string): boolean {
    const order = this.orders.find((o) => o.id === orderId && o.status === 'open');
    if (!order) return false;

    order.status = 'canceled';
    // Unlock balance
    const [base, quote] = order.pair.split(/[/_-]/).map((s: string) => s.toUpperCase());
    if (order.side === 'buy') {
      const lockAmount = (order.amount - order.filled) * order.price;
      const quoteBal = this.balances.get(quote) || { free: 0, locked: 0 };
      quoteBal.locked = Math.max(0, quoteBal.locked - lockAmount);
      quoteBal.free += lockAmount;
      this.balances.set(quote, quoteBal);
    } else {
      const lockAmount = order.amount - order.filled;
      const baseBal = this.balances.get(base) || { free: 0, locked: 0 };
      baseBal.locked = Math.max(0, baseBal.locked - lockAmount);
      baseBal.free += lockAmount;
      this.balances.set(base, baseBal);
    }

    this.saveToStorage();
    return true;
  }

  public submitOrder(params: {
    pair: string;
    side: 'buy' | 'sell';
    type: 'limit' | 'market';
    price: number;
    amount: number;
  }): { success: boolean; message: string; order?: PaperOrder } {
    const { pair, side, type, price, amount } = params;
    const [base, quote] = pair.split(/[/_-]/).map((s) => s.toUpperCase());
    const cost = amount * price;

    if (side === 'buy') {
      const quoteBal = this.balances.get(quote) || { free: 0, locked: 0 };
      if (quoteBal.free < cost) {
        return { success: false, message: `Insufficient ${quote} balance. Required: ${cost.toFixed(2)}, Available: ${quoteBal.free.toFixed(2)}` };
      }
      quoteBal.free -= cost;
      quoteBal.locked += cost;
      this.balances.set(quote, quoteBal);
    } else {
      const baseBal = this.balances.get(base) || { free: 0, locked: 0 };
      if (baseBal.free < amount) {
        return { success: false, message: `Insufficient ${base} balance. Required: ${amount.toFixed(4)}, Available: ${baseBal.free.toFixed(4)}` };
      }
      baseBal.free -= amount;
      baseBal.locked += amount;
      this.balances.set(base, baseBal);
    }

    const order: PaperOrder = {
      id: `ord_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      pair: `${base}/${quote}`,
      side,
      type,
      price,
      amount,
      filled: type === 'market' ? amount : 0,
      total: amount * price,
      status: type === 'market' ? 'filled' : 'open',
      createdAt: Date.now(),
    };

    // If market order, instantly settle balance
    if (type === 'market') {
      if (side === 'buy') {
        const quoteBal = this.balances.get(quote)!;
        quoteBal.locked -= cost;
        const baseBal = this.balances.get(base) || { free: 0, locked: 0 };
        baseBal.free += amount;
        this.balances.set(base, baseBal);
      } else {
        const baseBal = this.balances.get(base)!;
        baseBal.locked -= amount;
        const quoteBal = this.balances.get(quote) || { free: 0, locked: 0 };
        quoteBal.free += cost;
        this.balances.set(quote, quoteBal);
      }
    }

    this.orders.unshift(order);
    this.saveToStorage();

    return {
      success: true,
      message: `${type.toUpperCase()} ${side.toUpperCase()} order for ${amount} ${base} placed successfully.`,
      order,
    };
  }
}

export const paperTradingService = new PaperTradingService();
export default paperTradingService;
