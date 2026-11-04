import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QuickSearchModal } from './QuickSearchModal';

describe('QuickSearchModal', () => {
  it('does not render when isOpen is false', () => {
    let closedCount = 0;
    render(
      <MemoryRouter>
        <QuickSearchModal isOpen={false} onClose={() => { closedCount++; }} />
      </MemoryRouter>
    );

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(closedCount).toBe(0);
  });

  it('renders search input and popular assets when open', () => {
    render(
      <MemoryRouter>
        <QuickSearchModal isOpen={true} onClose={() => {}} />
      </MemoryRouter>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
    expect(screen.getByText(/popular trading assets/i)).toBeInTheDocument();
  });

  it('filters crypto assets and quick links based on query', () => {
    render(
      <MemoryRouter>
        <QuickSearchModal isOpen={true} onClose={() => {}} />
      </MemoryRouter>
    );

    const input = screen.getByRole('searchbox');
    fireEvent.change(input, { target: { value: 'BTC' } });

    expect(screen.getByText(/matching cryptocurrencies/i)).toBeInTheDocument();
    expect(screen.getByText('BTC')).toBeInTheDocument();
  });

  it('calls onClose when pressing Escape or clicking backdrop', () => {
    let closedCount = 0;
    render(
      <MemoryRouter>
        <QuickSearchModal isOpen={true} onClose={() => { closedCount++; }} />
      </MemoryRouter>
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(closedCount).toBe(1);

    const dialogBackdrop = screen.getByRole('dialog');
    fireEvent.click(dialogBackdrop);
    expect(closedCount).toBe(2);
  });
});
