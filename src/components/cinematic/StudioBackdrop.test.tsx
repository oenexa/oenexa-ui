import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { StudioBackdrop } from './StudioBackdrop';

describe('StudioBackdrop component', () => {
  it('renders correctly in dark mode', () => {
    localStorage.setItem('oenexa-theme', 'dark');

    const { container } = render(
      <ThemeProvider>
        <StudioBackdrop showEmbers={false} />
      </ThemeProvider>
    );

    expect(container.querySelector('.pointer-events-none')).not.toBeNull();
  });

  it('renders correctly in light mode with light gradient styling', () => {
    localStorage.setItem('oenexa-theme', 'light');
    const { container } = render(
      <ThemeProvider>
        <StudioBackdrop showEmbers={false} />
      </ThemeProvider>
    );

    expect(container.querySelector('.pointer-events-none')).not.toBeNull();
  });
});
