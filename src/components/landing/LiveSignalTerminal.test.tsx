import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { LiveSignalTerminal } from './LiveSignalTerminal';

describe('LiveSignalTerminal component', () => {
  it('renders live signals radar with BTC, ETH, and SOL pairs', () => {
    render(
      <MemoryRouter>
        <LiveSignalTerminal />
      </MemoryRouter>
    );

    expect(screen.getByText(/Institutional Signal Radar/i)).toBeInTheDocument();
    expect(screen.getByText(/BTC \/ USDT/i)).toBeInTheDocument();
    expect(screen.getByText(/ETH \/ USDT/i)).toBeInTheDocument();
    expect(screen.getByText(/SOL \/ USDT/i)).toBeInTheDocument();
    expect(screen.getByText(/Trade Signals/i)).toBeInTheDocument();
    expect(screen.getByText(/London • NYC • Zurich/i)).toBeInTheDocument();
  });
});
