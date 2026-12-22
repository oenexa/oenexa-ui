import api from '../utils/api';

export type BotMode = 'PAPER' | 'LIVE';
export type BotStatus =
  | 'CREATED'
  | 'RUNNING'
  | 'PAUSED'
  | 'STOPPED'
  | 'STOP_LOSS_TRIGGERED'
  | 'TAKE_PROFIT_TRIGGERED'
  | 'KILL_SWITCHED';

export interface GridLevelDto {
  index: number;
  price: number;
  side: 'BUY' | 'SELL';
  quantity: number;
  filled: boolean;
  lastOrderId?: string | null;
  lastFilledAt?: string | null;
}

export interface GridFillDto {
  id: string;
  botId: string;
  gridIndex: number;
  side: 'BUY' | 'SELL';
  price: number;
  quantity: number;
  quoteValueUsdt: number;
  realizedProfitUsdt: number;
  exchangeOrderId: string;
  executedAt: string;
}

export interface GridBotSnapshot {
  id: string;
  name: string;
  exchange: string;
  symbol: string;
  mode: BotMode;
  status: BotStatus;
  lowerPrice: number;
  upperPrice: number;
  gridCount: number;
  gridStep: number;
  totalInvestmentUsdt: number;
  stopLossPrice?: number | null;
  takeProfitPrice?: number | null;
  maxDailyLossUsdt?: number | null;
  lastPrice: number;
  baseHeld: number;
  quoteAvailable: number;
  realizedPnlUsdt: number;
  unrealizedPnlUsdt: number;
  totalFills: number;
  levels: GridLevelDto[];
  recentFills: GridFillDto[];
  createdAt: string;
  updatedAt: string;
}

export interface BotEngineStatus {
  exchange: string;
  apiKeyConfigured: boolean;
  demoModeDefault: boolean;
  liveTradingEnabled: boolean;
  killSwitchActive: boolean;
  totalBots: number;
  runningBots: number;
  totalRealizedPnlUsdt: number;
  checkedAt: string;
}

export interface CreateGridBotPayload {
  name?: string;
  symbol: string;
  lowerPrice: number;
  upperPrice: number;
  gridCount: number;
  totalInvestmentUsdt: number;
  stopLossPrice?: number | null;
  takeProfitPrice?: number | null;
  maxDailyLossUsdt?: number | null;
  mode: BotMode;
}

export const tradingBotService = {
  async getStatus(): Promise<BotEngineStatus> {
    const res = await api.get<{ success: boolean; data: BotEngineStatus }>('/api/v1/bots/status');
    return res.data.data;
  },

  async listBots(): Promise<GridBotSnapshot[]> {
    const res = await api.get<{ success: boolean; data: GridBotSnapshot[] }>('/api/v1/bots');
    return res.data.data ?? [];
  },

  async createBot(payload: CreateGridBotPayload): Promise<GridBotSnapshot> {
    const res = await api.post<{ success: boolean; data: GridBotSnapshot }>('/api/v1/bots', payload);
    return res.data.data;
  },

  async startBot(id: string): Promise<GridBotSnapshot> {
    const res = await api.post<{ success: boolean; data: GridBotSnapshot }>(`/api/v1/bots/${encodeURIComponent(id)}/start`);
    return res.data.data;
  },

  async pauseBot(id: string): Promise<GridBotSnapshot> {
    const res = await api.post<{ success: boolean; data: GridBotSnapshot }>(`/api/v1/bots/${encodeURIComponent(id)}/pause`);
    return res.data.data;
  },

  async stopBot(id: string): Promise<GridBotSnapshot> {
    const res = await api.post<{ success: boolean; data: GridBotSnapshot }>(`/api/v1/bots/${encodeURIComponent(id)}/stop`);
    return res.data.data;
  },

  async tickBot(id: string, simulatedPrice?: number): Promise<GridBotSnapshot> {
    const res = await api.post<{ success: boolean; data: GridBotSnapshot }>(
      `/api/v1/bots/${encodeURIComponent(id)}/tick`,
      simulatedPrice !== undefined ? { simulatedPrice } : {}
    );
    return res.data.data;
  },

  async deleteBot(id: string): Promise<void> {
    await api.delete(`/api/v1/bots/${encodeURIComponent(id)}`);
  },

  async setKillSwitch(active: boolean): Promise<BotEngineStatus> {
    const res = await api.post<{ success: boolean; data: BotEngineStatus }>('/api/v1/bots/kill-switch', { active });
    return res.data.data;
  },
};
