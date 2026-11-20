import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { BottomNav } from './BottomNav';

describe('BottomNav Suite', () => {
  it('renders all 4 mobile navigation tabs with correct links', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <BottomNav />
      </MemoryRouter>
    );

    const nav = screen.getByRole('navigation', { name: /mobile navigation/i });
    expect(nav).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /home/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /markets/i })).toHaveAttribute('href', '/markets');
    expect(screen.getByRole('link', { name: /trade/i })).toHaveAttribute('href', '/trade/BTC_USDT');
    expect(screen.getByRole('link', { name: /portfolio/i })).toHaveAttribute('href', '/portfolio');
  });

  it('highlights the active tab based on route', () => {
    render(
      <MemoryRouter initialEntries={['/markets']}>
        <BottomNav />
      </MemoryRouter>
    );

    const marketsLink = screen.getByRole('link', { name: /markets/i });
    expect(marketsLink.className).toContain('text-[#00F0FF]');
  });
});
