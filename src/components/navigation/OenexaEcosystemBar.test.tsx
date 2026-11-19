import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { OenexaEcosystemBar } from './OenexaEcosystemBar';

describe('OenexaEcosystemBar Unified Portal Navigation', () => {
  it('renders all ecosystem products as separate standalone links', () => {
    render(
      <MemoryRouter>
        <OenexaEcosystemBar activeProduct="exchange" />
      </MemoryRouter>
    );

    expect(screen.getByText('OENEXA ECOSYSTEM')).toBeInTheDocument();
    expect(screen.getByText('Portal')).toBeInTheDocument();
    expect(screen.getByText('Exchange')).toBeInTheDocument();
    expect(screen.getByText('Wallet')).toBeInTheDocument();
    expect(screen.getByText('Blockchain')).toBeInTheDocument();
    expect(screen.getByText('OENXA AI')).toBeInTheDocument();
    expect(screen.getByText('OENGO')).toBeInTheDocument();
    expect(screen.getByText('Security Center')).toBeInTheDocument();

    // Verify separate external link destinations
    expect(screen.getByText('Portal').closest('a')).toHaveAttribute('href', 'https://app.oenexa.com');
    expect(screen.getByText('Portal').closest('a')).toHaveAttribute('target', '_blank');
    expect(screen.getByText('Wallet').closest('a')).toHaveAttribute('href', 'https://wallet.oenexa.com');
    expect(screen.getByText('Blockchain').closest('a')).toHaveAttribute('href', 'https://explorer.oenexa.com');
    expect(screen.getByText('OENXA AI').closest('a')).toHaveAttribute('href', 'https://ai.oenexa.com');
    expect(screen.getByText('Pay').closest('a')).toHaveAttribute('href', 'https://pay.oenexa.com');
    expect(screen.getByText('OENGO').closest('a')).toHaveAttribute('href', 'https://oengo.com');
  });
});
