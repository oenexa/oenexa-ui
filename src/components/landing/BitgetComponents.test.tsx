import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { BitgetTickerRibbon } from './BitgetTickerRibbon';
import { AiStrategySwarmShowcase } from './AiStrategySwarmShowcase';
import { BitgetTrustSection } from './BitgetTrustSection';

describe('Bitget Design Components Suite', () => {
  it('renders BitgetTickerRibbon with real market pairs and prices', () => {
    render(
      <MemoryRouter>
        <BitgetTickerRibbon />
      </MemoryRouter>
    );

    // Should render major coin tickers like BTC, ETH, SOL
    expect(screen.getByText('BTC')).toBeInTheDocument();
    expect(screen.getByText('ETH')).toBeInTheDocument();
    expect(screen.getByText('SOL')).toBeInTheDocument();
  });

  it('renders AiStrategySwarmShowcase with copy trading bots, ROI metrics, and copy buttons', () => {
    render(
      <MemoryRouter>
        <AiStrategySwarmShowcase />
      </MemoryRouter>
    );

    expect(screen.getByText(/BITGET-STYLE COPY TRADING HUB/i)).toBeInTheDocument();
    expect(screen.getByText(/Autonomous AI Strategy Bots/i)).toBeInTheDocument();
    expect(screen.getByText('Quantum Alpha Swarm')).toBeInTheDocument();
    expect(screen.getByText('SOR Cross-Venue Arb V3')).toBeInTheDocument();
    expect(screen.getByText('PQC Liquidity Maker')).toBeInTheDocument();

    const copyButtons = screen.getAllByRole('button', { name: /Copy Strategy/i });
    expect(copyButtons.length).toBeGreaterThanOrEqual(3);

    // Clicking copy changes text to deploying
    fireEvent.click(copyButtons[0]);
    expect(screen.getByText(/Deploying Bot\.\.\./i)).toBeInTheDocument();
  });

  it('renders BitgetTrustSection with $350M protection fund and proof of reserves', () => {
    render(
      <MemoryRouter>
        <BitgetTrustSection />
      </MemoryRouter>
    );

    expect(screen.getByText(/\$350M\+ Protection Fund/i)).toBeInTheDocument();
    expect(screen.getByText(/100% Proof of Reserves/i)).toBeInTheDocument();
    expect(screen.getByText(/Post-Quantum Security/i)).toBeInTheDocument();
    expect(screen.getByText(/0\.72ms Execution Engine/i)).toBeInTheDocument();
  });
});
