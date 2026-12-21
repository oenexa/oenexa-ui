import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CoinDetailModal } from './CoinDetailModal';
import { coinInfoService } from '../../services/coinInfoService';

const LocationProbe = () => {
  const location = useLocation();
  return <div data-testid="current-route">{`${location.pathname}${location.search}`}</div>;
};

function renderModal(ui: React.ReactElement, initialEntries: string[] = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route
          path="*"
          element={
            <>
              <LocationProbe />
              {ui}
            </>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('CoinDetailModal Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not render when isOpen is false and ignores Escape key', () => {
    const handleClose = vi.fn();
    const { container } = renderModal(
      <CoinDetailModal isOpen={false} onClose={handleClose} symbol="BTC" />
    );

    expect(container.querySelector('[role="dialog"]')).toBeNull();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(handleClose).not.toHaveBeenCalled();
  });

  it('normalizes pair symbols (BTCUSDT -> BTC) and shows About tab first with ARIA attributes', async () => {
    renderModal(<CoinDetailModal isOpen={true} onClose={vi.fn()} symbol="BTCUSDT" />);

    await waitFor(() => {
      expect(screen.getByText('Bitcoin')).toBeInTheDocument();
    });

    expect(screen.getByText('BTC')).toBeInTheDocument();
    expect(screen.getByText(/Rank #1/i)).toBeInTheDocument();

    const aboutTab = screen.getByRole('tab', { name: /About Bitcoin/i });
    const tokenomicsTab = screen.getByRole('tab', { name: /Market Metrics & Tokenomics/i });
    expect(aboutTab).toHaveAttribute('aria-selected', 'true');
    expect(tokenomicsTab).toHaveAttribute('aria-selected', 'false');

    expect(screen.getByTestId('about-section')).toBeInTheDocument();
    expect(screen.getByText(/Comprehensive Overview & Architecture/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Proof[- ]of[- ]Work/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/SHA-256/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Satoshi Nakamoto/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/📄 Whitepaper/i)).toBeInTheDocument();
    expect(screen.getByText(/🌐 Website/i)).toBeInTheDocument();
  });

  it('renders multi-chain smart contracts for Tether USD and copies address with feedback timer', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    renderModal(<CoinDetailModal isOpen={true} onClose={vi.fn()} symbol="USDT" />);

    await waitFor(() => {
      expect(screen.getByText('Tether USD')).toBeInTheDocument();
    });

    expect(screen.getByText(/TRC20/i)).toBeInTheDocument();
    expect(screen.getByText(/ERC20/i)).toBeInTheDocument();
    expect(screen.getByText(/Solana SPL/i)).toBeInTheDocument();

    vi.useFakeTimers();
    const copyTrc20Btn = screen.getByRole('button', { name: /Copy TRC20 contract address/i });
    await act(async () => {
      fireEvent.click(copyTrc20Btn);
      await Promise.resolve();
    });

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(screen.getByText('✓ Copied')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByText('✓ Copied')).not.toBeInTheDocument();
  });

  it('shows Copy failed feedback when clipboard access is rejected', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Clipboard denied'));
    Object.assign(navigator, { clipboard: { writeText } });

    renderModal(<CoinDetailModal isOpen={true} onClose={vi.fn()} symbol="USDT" />);

    await waitFor(() => {
      expect(screen.getByText('Tether USD')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Copy TRC20 contract address/i }));
      await Promise.resolve();
    });

    expect(screen.getByText('Copy failed')).toBeInTheDocument();
  });

  it('supports WAI-ARIA keyboard navigation (ArrowRight, ArrowLeft, Home, End) across tabs', async () => {
    renderModal(<CoinDetailModal isOpen={true} onClose={vi.fn()} symbol="BTC" />);

    await waitFor(() => {
      expect(screen.getByText('Bitcoin')).toBeInTheDocument();
    });

    const tablist = screen.getByRole('tablist', { name: /Coin detail sections/i });
    const aboutTab = screen.getByRole('tab', { name: /About Bitcoin/i });
    const tokenomicsTab = screen.getByRole('tab', { name: /Market Metrics & Tokenomics/i });
    const tradingTab = screen.getByRole('tab', { name: /Trade & Wallets/i });

    expect(aboutTab).toHaveAttribute('tabIndex', '0');
    expect(tokenomicsTab).toHaveAttribute('tabIndex', '-1');

    fireEvent.keyDown(tablist, { key: 'ArrowRight' });
    expect(tokenomicsTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('tokenomics-section')).toBeInTheDocument();

    fireEvent.keyDown(tablist, { key: 'End' });
    expect(tradingTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('trading-section')).toBeInTheDocument();

    fireEvent.keyDown(tablist, { key: 'ArrowLeft' });
    expect(tokenomicsTab).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(tablist, { key: 'Home' });
    expect(aboutTab).toHaveAttribute('aria-selected', 'true');
  });

  it('moves focus into the modal on open and restores focus to trigger on close', async () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Open BTC Modal';
    document.body.appendChild(trigger);
    trigger.focus();

    const { rerender } = render(
      <MemoryRouter>
        <CoinDetailModal isOpen={true} onClose={vi.fn()} symbol="BTC" />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Bitcoin')).toBeInTheDocument();
    });
    expect(screen.getByLabelText('Close coin details')).toHaveFocus();

    rerender(
      <MemoryRouter>
        <CoinDetailModal isOpen={false} onClose={vi.fn()} symbol="BTC" />
      </MemoryRouter>
    );

    expect(trigger).toHaveFocus();
    trigger.remove();
  });

  it('switches between Tokenomics (hard cap vs uncapped) and Trading tabs', async () => {
    renderModal(<CoinDetailModal isOpen={true} onClose={vi.fn()} symbol="ETH" />);

    await waitFor(() => {
      expect(screen.getByText('Ethereum')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Market Metrics & Tokenomics/i }));

    expect(screen.getByTestId('tokenomics-section')).toBeInTheDocument();
    expect(screen.getByText(/Circulating Supply Ratio/i)).toBeInTheDocument();
    expect(screen.getByText(/Infinite \/ Deflationary/i)).toBeInTheDocument();
    expect(screen.getByText(/All-Time High \(ATH\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Trade & Wallets/i }));

    expect(screen.getByTestId('trading-section')).toBeInTheDocument();
    expect(screen.getByText(/Spot Trading/i)).toBeInTheDocument();
    expect(screen.getByText(/Oenexa Institutional Fee Schedule/i)).toBeInTheDocument();
    expect(screen.getByText(/Maker Fee/i)).toBeInTheDocument();
  });

  it('renders hard cap progress bar for capped assets like BTC', async () => {
    renderModal(<CoinDetailModal isOpen={true} onClose={vi.fn()} symbol="BTC" />);

    await waitFor(() => {
      expect(screen.getByText('Bitcoin')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Market Metrics & Tokenomics/i }));

    expect(screen.getByText(/of Hard Cap/i)).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: /Circulating supply ratio/i })).toBeInTheDocument();
  });

  it('triggers custom deposit/withdraw callbacks and navigates when omitted', async () => {
    const onClose = vi.fn();
    const onDepositClick = vi.fn();
    const onWithdrawClick = vi.fn();

    const { rerender } = renderModal(
      <CoinDetailModal
        isOpen={true}
        onClose={onClose}
        symbol="SOL"
        onDepositClick={onDepositClick}
        onWithdrawClick={onWithdrawClick}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Solana')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Trade & Wallets/i }));
    fireEvent.click(screen.getByRole('button', { name: /Deposit SOL/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onDepositClick).toHaveBeenCalledWith('SOL');

    fireEvent.click(screen.getByRole('button', { name: /Withdraw SOL/i }));
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(onWithdrawClick).toHaveBeenCalledWith('SOL');

    rerender(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="*"
            element={
              <>
                <LocationProbe />
                <CoinDetailModal isOpen={true} onClose={onClose} symbol="SOL" />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Solana')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Trade & Wallets/i }));
    fireEvent.click(screen.getByRole('button', { name: /Trade SOL\/USDT/i }));
    expect(screen.getByTestId('current-route')).toHaveTextContent('/trade?symbol=SOLUSDT');
  });

  it('closes on close button, backdrop click, and Escape key, but not when clicking inside dialog', async () => {
    const handleClose = vi.fn();

    renderModal(<CoinDetailModal isOpen={true} onClose={handleClose} symbol="SOL" />);

    await waitFor(() => {
      expect(screen.getByText('Solana')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('dialog'));
    expect(handleClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByLabelText('Close coin details'));
    expect(handleClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('coin-detail-modal-backdrop'));
    expect(handleClose).toHaveBeenCalledTimes(2);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(3);
  });

  it('displays error state and retries through the injected coin info provider', async () => {
    let attempts = 0;
    const coinInfoProvider = {
      getCoinDetail: async (coinSymbol: string) => {
        attempts += 1;
        if (attempts === 1) {
          throw new Error('Coin feed unavailable');
        }
        return coinInfoService.getCoinDetail(coinSymbol);
      },
    };

    renderModal(
      <CoinDetailModal
        isOpen={true}
        onClose={vi.fn()}
        symbol="BTC"
        coinInfoProvider={coinInfoProvider}
      />
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Coin feed unavailable');
    });
    expect(attempts).toBe(1);

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));

    await waitFor(() => {
      expect(screen.getByText('Bitcoin')).toBeInTheDocument();
    });
    expect(attempts).toBe(2);
  });
});
