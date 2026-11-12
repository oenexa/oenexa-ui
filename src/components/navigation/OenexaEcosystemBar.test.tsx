import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { OenexaEcosystemBar } from './OenexaEcosystemBar';

describe('OenexaEcosystemBar Unified Portal Navigation', () => {
  it('renders all ecosystem products and highlights active product', () => {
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
  });
});
