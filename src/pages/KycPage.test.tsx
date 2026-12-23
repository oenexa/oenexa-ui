import { describe, it, expect, beforeEach, vi } from 'vitest';
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { KycPage } from './KycPage';
import { ThemeProvider } from '../contexts/ThemeContext';
import { LanguageProvider } from '../contexts/LanguageContext';

const renderKycPage = () => {
  return render(
    <ThemeProvider>
      <LanguageProvider>
        <BrowserRouter>
          <KycPage />
        </BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
};

const flushAsyncEffects = async () => {
  await act(async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
};

describe('KycPage Component', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders KYC Hub header, limits card, trust score, and compliance badges', async () => {
    renderKycPage();
    await flushAsyncEffects();

    expect(screen.getByText(/Identity Verification & Compliance Hub/i)).toBeInTheDocument();
    expect(screen.getByText(/Daily Withdrawal Limit/i)).toBeInTheDocument();
    expect(screen.getByText(/Institutional Trust Rating/i)).toBeInTheDocument();
    expect(screen.getByText(/Automated Regulatory Clearance Breakdown/i)).toBeInTheDocument();
    expect(screen.getAllByText(/3D Biometric Liveness/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/1:1 Face Match/i)).toBeInTheDocument();
    expect(screen.getByText(/Sanctions Screening/i)).toBeInTheDocument();
    expect(screen.getByText(/PEP & Adverse Media/i)).toBeInTheDocument();
  });

  it('displays all 4 institutional verification tier cards with limits', async () => {
    renderKycPage();
    await flushAsyncEffects();

    expect(screen.getByText(/Tier 1: Basic/i)).toBeInTheDocument();
    expect(screen.getByText('$2,000')).toBeInTheDocument();

    expect(screen.getByText(/Tier 2: Verified/i)).toBeInTheDocument();
    expect(screen.getByText('$50,000')).toBeInTheDocument();

    expect(screen.getByText(/Tier 3: Enhanced/i)).toBeInTheDocument();
    expect(screen.getByText('$500,000')).toBeInTheDocument();

    expect(screen.getByText(/Tier 4: Enterprise/i)).toBeInTheDocument();
    expect(screen.getByText('$10,000,000+')).toBeInTheDocument();
  });

  it('opens KYC Verification wizard modal when Start Verification is clicked', async () => {
    renderKycPage();
    await flushAsyncEffects();

    const startBtn = screen.getByRole('button', { name: /Start Verification/i });
    fireEvent.click(startBtn);

    await waitFor(() => {
      expect(screen.getByText(/Personal Details/i)).toBeInTheDocument();
      expect(screen.getByText(/Full Legal Name \*/i)).toBeInTheDocument();
    });
  });
});
