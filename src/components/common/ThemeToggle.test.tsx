import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { LanguageProvider } from '../../contexts/LanguageContext';
import { ThemeToggle } from './ThemeToggle';

describe('ThemeToggle component', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.body.className = '';
  });

  it('renders theme toggle button with accessible label', () => {
    render(
      <LanguageProvider>
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      </LanguageProvider>
    );

    const button = screen.getByRole('button', { name: /toggle theme mode/i });
    expect(button).not.toBeNull();
  });

  it('toggles theme mode on click', () => {
    render(
      <LanguageProvider>
        <ThemeProvider>
          <ThemeToggle />
        </ThemeProvider>
      </LanguageProvider>
    );

    const button = screen.getByRole('button', { name: /toggle theme mode/i });
    // Initial theme is dark
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Click to switch to light
    fireEvent.click(button);
    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    // Click again to switch back to dark
    fireEvent.click(button);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});
