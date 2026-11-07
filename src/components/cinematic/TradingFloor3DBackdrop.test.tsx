import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { TradingFloor3DBackdrop } from './TradingFloor3DBackdrop';

describe('TradingFloor3DBackdrop component', () => {
  it('renders canvas in dark mode', () => {
    localStorage.setItem('oenexa-theme', 'dark');
    const { container } = render(
      <ThemeProvider>
        <TradingFloor3DBackdrop />
      </ThemeProvider>
    );

    expect(container.querySelector('canvas')).not.toBeNull();
    expect(container.querySelector('.pointer-events-none')).not.toBeNull();
  });

  it('renders canvas in light mode', () => {
    localStorage.setItem('oenexa-theme', 'light');
    const { container } = render(
      <ThemeProvider>
        <TradingFloor3DBackdrop intensity={1.2} />
      </ThemeProvider>
    );

    expect(container.querySelector('canvas')).not.toBeNull();
  });
});
