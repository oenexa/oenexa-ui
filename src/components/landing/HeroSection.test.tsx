import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { HeroSection } from './HeroSection';

describe('HeroSection component', () => {
  it('renders headline, proof of reserves badge, and CTA buttons', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <HeroSection />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/SOVEREIGN DIGITAL ASSET TERMINAL/i)).toBeInTheDocument();
    expect(screen.getAllByText(/100%/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/Real Proof of Reserves/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open Trading Terminal/i })).toHaveAttribute(
      'href',
      '/trade'
    );
    expect(screen.getByRole('link', { name: /Explore Live Markets/i })).toHaveAttribute(
      'href',
      '/markets'
    );
  });
});
