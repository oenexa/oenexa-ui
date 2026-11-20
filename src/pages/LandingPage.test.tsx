import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { LandingPage } from './LandingPage';

describe('LandingPage Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.body.className = '';
  });

  it('renders landing page hero, navigation links, and live market snapshot', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <LandingPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(screen.getAllByText('OENEXA')[0]).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^Markets$/i })[0]).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^Trade$/i })[0]).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^Portfolio$/i })[0]).toBeInTheDocument();
    expect(screen.getAllByText(/REAL-TIME/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/Live Market Snapshot/i)).toBeInTheDocument();
  });

  it('renders direct onboarding card with continue routing to signup', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <LandingPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Create your OENEXA account')).toBeInTheDocument();
    const input = screen.getByPlaceholderText(/name@domain.com/i);
    expect(input).toBeInTheDocument();

    const continueBtn = screen.getByRole('button', { name: /Continue/i });
    expect(continueBtn).toBeInTheDocument();
  });

  it('opens quick search modal when search trigger is clicked', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <LandingPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    const searchTrigger = screen.getByRole('button', { name: /Search coin/i });
    fireEvent.click(searchTrigger);

    expect(screen.getByPlaceholderText(/Search coin name or symbol/i)).toBeInTheDocument();
    expect(screen.getByText('ESC')).toBeInTheDocument();

    fireEvent.click(screen.getByText('ESC'));
    expect(screen.queryByPlaceholderText(/Search coin name or symbol/i)).toBeNull();
  });
});
