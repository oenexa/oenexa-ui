import { afterEach, describe, expect, it, vi } from 'vitest';
import { MarketDataService } from './marketService';

class SocketFixture {
  readyState = 0;
  closeCount = 0;
  onopen: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;

  close(): void {
    this.closeCount += 1;
    this.readyState = 3;
  }

  simulateRemoteClose(): void {
    this.readyState = 3;
    this.onclose?.({} as CloseEvent);
  }
}

const unavailableFetcher: typeof fetch = async () =>
  ({ ok: false, json: async () => [] }) as Response;

describe('MarketDataService live session lifecycle', () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('Given an idle service, When constructed, Then it starts no network work', () => {
    // Given
    let fetchCount = 0;
    const sockets: SocketFixture[] = [];

    // When
    const service = new MarketDataService(
      async (...args) => {
        fetchCount += 1;
        return unavailableFetcher(...args);
      },
      () => {
        const socket = new SocketFixture();
        sockets.push(socket);
        return socket as unknown as WebSocket;
      }
    );

    // Then
    expect(service.getCoins()).not.toHaveLength(0);
    expect(fetchCount).toBe(0);
    expect(sockets).toHaveLength(0);
  });

  it('Given multiple subscribers, When the last leaves, Then shared live work stops once', async () => {
    // Given
    let fetchCount = 0;
    const sockets: SocketFixture[] = [];
    const service = new MarketDataService(
      async (...args) => {
        fetchCount += 1;
        return unavailableFetcher(...args);
      },
      () => {
        const socket = new SocketFixture();
        sockets.push(socket);
        return socket as unknown as WebSocket;
      }
    );

    // When
    const unsubscribeFirst = service.subscribe(() => undefined);
    const unsubscribeSecond = service.subscribe(() => undefined);
    await Promise.resolve();
    unsubscribeFirst();

    // Then
    expect(sockets).toHaveLength(1);
    expect(sockets[0].closeCount).toBe(0);
    expect(fetchCount).toBeGreaterThan(0);

    // When
    unsubscribeSecond();

    // Then
    expect(sockets[0].closeCount).toBe(1);
  });

  it('Given an active subscriber, When the socket closes, Then the service reconnects and can stop', async () => {
    // Given
    vi.useFakeTimers();
    const sockets: SocketFixture[] = [];
    const service = new MarketDataService(unavailableFetcher, () => {
      const socket = new SocketFixture();
      sockets.push(socket);
      return socket as unknown as WebSocket;
    });
    const unsubscribe = service.subscribe(() => undefined);

    // When
    sockets[0].simulateRemoteClose();
    await vi.advanceTimersByTimeAsync(1000);

    // Then
    expect(sockets).toHaveLength(2);

    // When
    unsubscribe();

    // Then
    expect(sockets[1].closeCount).toBe(1);
  });
});
