import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { TradingViewChart } from './TradingViewChart';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe('TradingViewChart', () => {
  it('Given a new pair is loading, When the previous request finishes, Then loading continues for the new pair', async () => {
    // Given
    const requests: Array<{ url: string; resolve: (response: Response) => void }> = [];
    globalThis.fetch = (input) => new Promise<Response>((resolve) => {
      requests.push({ url: String(input), resolve });
    });
    const { rerender } = render(<TradingViewChart pair="BTC_USDT" />);
    rerender(<TradingViewChart pair="ETH_USDT" />);
    expect(requests.map((request) => request.url)).toEqual([
      expect.stringContaining('BTCUSDT'),
      expect.stringContaining('ETHUSDT'),
    ]);

    // When
    const response = { ok: true, json: async () => [] } as Response;
    await act(async () => {
      requests[0].resolve(response);
    });

    // Then
    expect(screen.getByText('Loading real OHLCV klines...')).toBeInTheDocument();
    await act(async () => {
      requests[1].resolve(response);
    });
    await waitFor(() => {
      expect(screen.queryByText('Loading real OHLCV klines...')).not.toBeInTheDocument();
    });
  });
});
