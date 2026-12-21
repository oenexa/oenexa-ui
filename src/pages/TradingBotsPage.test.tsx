import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import TradingBotsPage from './TradingBotsPage';
import { tradingBotService } from '../services/tradingBotService';

vi.mock('../services/tradingBotService', () => ({
  tradingBotService: {
    getStatus: vi.fn(),
    listBots: vi.fn(),
    createBot: vi.fn(),
    startBot: vi.fn(),
    pauseBot: vi.fn(),
    stopBot: vi.fn(),
    tickBot: vi.fn(),
    deleteBot: vi.fn(),
    setKillSwitch: vi.fn(),
  },
}));

describe('TradingBotsPage (Bitget Spot Grid Console)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(tradingBotService.getStatus).mockResolvedValue({
      exchange: 'BITGET',
      apiKeyConfigured: false,
      demoModeDefault: true,
      liveTradingEnabled: false,
      killSwitchActive: false,
      totalBots: 0,
      runningBots: 0,
      totalRealizedPnlUsdt: 0,
      checkedAt: new Date().toISOString(),
    });
    vi.mocked(tradingBotService.listBots).mockResolvedValue([]);
  });

  it('renders Bitget readiness strip, Paper/Demo defaults, and creates a Spot Grid bot', async () => {
    vi.mocked(tradingBotService.createBot).mockResolvedValue({
      id: 'bot_test_001',
      name: 'BTC Spot Grid',
      exchange: 'BITGET',
      symbol: 'BTC-USDT',
      mode: 'PAPER',
      status: 'CREATED',
      lowerPrice: 62000,
      upperPrice: 74000,
      gridCount: 12,
      gridStep: 1090.9091,
      totalInvestmentUsdt: 1000,
      stopLossPrice: 59000,
      takeProfitPrice: 76000,
      maxDailyLossUsdt: 100,
      lastPrice: 68450,
      baseHeld: 0,
      quoteAvailable: 1000,
      realizedPnlUsdt: 0,
      unrealizedPnlUsdt: 0,
      totalFills: 0,
      levels: [],
      recentFills: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    render(
      <ThemeProvider>
        <LanguageProvider>
          <MemoryRouter>
            <TradingBotsPage />
          </MemoryRouter>
        </LanguageProvider>
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByText(/OENEXA Trading Bots Console/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/PAPER \/ DEMO ONLY/i)).toBeInTheDocument();
    expect(screen.getByText(/FAIL-CLOSED \(PAPER\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Create PAPER Spot Grid Bot/i }));

    await waitFor(() => {
      expect(tradingBotService.createBot).toHaveBeenCalledWith(
        expect.objectContaining({
          symbol: 'BTC-USDT',
          mode: 'PAPER',
          gridCount: 12,
          totalInvestmentUsdt: 1000,
        })
      );
    });
  });
});
