import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { PrimePage } from './PrimePage';

describe('PrimePage Suite', () => {
  it('renders prime header, spotlight card, and telemetry', () => {
    render(
      <BrowserRouter>
        <PrimePage />
      </BrowserRouter>
    );

    expect(screen.getByText('PRIMARY ASSET ACCELERATOR')).toBeInTheDocument();
    expect(screen.getByText('ONXC Layer-1')).toBeInTheDocument();
    expect(screen.getByText('14.20%')).toBeInTheDocument();
    expect(screen.getByText('#1,482,920')).toBeInTheDocument();
    expect(screen.getByText('Frequently Asked Questions')).toBeInTheDocument();
  });

  it('switches tabs between active, upcoming, and completed', () => {
    render(
      <BrowserRouter>
        <PrimePage />
      </BrowserRouter>
    );

    const upcomingBtn = screen.getByRole('button', { name: /Upcoming Projects/i });
    fireEvent.click(upcomingBtn);
    expect(screen.getByText('Post-Quantum Vault Token (PQVT)')).toBeInTheDocument();

    const completedBtn = screen.getByRole('button', { name: /Completed Allocations/i });
    fireEvent.click(completedBtn);
    expect(screen.getByText('OENEXA AI Swarms (OAIS)')).toBeInTheDocument();
  });

  it('toggles FAQ accordion items', () => {
    render(
      <BrowserRouter>
        <PrimePage />
      </BrowserRouter>
    );

    expect(screen.getByText(/OENEXA Prime is our institutional token launch/i)).toBeInTheDocument();
    const secondFaq = screen.getByText('How do I participate in token issuances?');
    fireEvent.click(secondFaq);
    expect(screen.getByText(/Users must hold verified Level-1 KYC status/i)).toBeInTheDocument();
  });
});
