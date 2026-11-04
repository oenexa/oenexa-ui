import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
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

  it('renders landing page hero, navigation, and market widget', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <LandingPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(screen.getAllByRole('link', { name: /Markets/i })[0]).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Trade/i })[0]).toBeInTheDocument();
    expect(screen.getAllByText(/100%/i)[0]).toBeInTheDocument();
  });

  it('renders interactive search button and opens QuickSearchModal on click', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <LandingPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    // Find the search button near login
    const searchBtn = screen.getByLabelText(/Search markets and assets/i);
    expect(searchBtn).toBeInTheDocument();

    // Modal is initially not visible
    expect(screen.queryByRole('dialog')).toBeNull();

    // Click search button
    fireEvent.click(searchBtn);

    // Modal dialog is now visible
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toBeInTheDocument();

    // Press Escape to close modal
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('switches between dark mode and light mode seamlessly', () => {
    render(
      <MemoryRouter>
        <LanguageProvider>
          <ThemeProvider>
            <LandingPage />
          </ThemeProvider>
        </LanguageProvider>
      </MemoryRouter>
    );

    const themeToggle = screen.getByRole('button', { name: /toggle theme mode/i });

    // Initial theme is dark
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Toggle to Light Mode
    act(() => {
      fireEvent.click(themeToggle);
    });

    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe('light');

    // Toggle back to Dark Mode
    act(() => {
      fireEvent.click(themeToggle);
    });

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('light')).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });
});
