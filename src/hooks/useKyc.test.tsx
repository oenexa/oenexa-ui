import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useKyc } from './useKyc';
import { KYC_UPDATED_EVENT } from '../services/kycService';
import type { KycOverview } from '../services/kycService';

describe('useKyc Hook', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('initializes with default unverified state and loads overview', async () => {
    const { result } = renderHook(() => useKyc());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.currentTier).toBe('TIER_0_UNVERIFIED');
    expect(result.current.isVerified).toBe(false);
    expect(result.current.dailyLimit).toBe(0);
    expect(result.current.isKycModalOpen).toBe(false);
  });

  it('manages modal open and close states', async () => {
    const { result } = renderHook(() => useKyc());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.openKycModal();
    });
    expect(result.current.isKycModalOpen).toBe(true);

    act(() => {
      result.current.closeKycModal();
    });
    expect(result.current.isKycModalOpen).toBe(false);
  });

  it('reacts dynamically to KYC_UPDATED_EVENT', async () => {
    const { result } = renderHook(() => useKyc());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const mockVerifiedOverview: KycOverview = {
      userId: 'test-user-123',
      status: 'VERIFIED',
      currentTier: 'TIER_2_VERIFIED',
      dailyLimit: 50000,
      monthlyLimit: 500000,
      remainingDailyLimit: 50000,
      legalName: 'Alexander Vance',
      country: 'US',
      nationality: 'US',
      tier1Completed: true,
      tier2Completed: true,
      tier3Completed: false,
      tier4Completed: false,
      biometricVerified: true,
      livenessScore: 99,
      faceMatchScore: 98,
      sanctionsCleared: true,
      pepCleared: true,
      riskScore: 10,
      riskBand: 'LOW',
      trustScore: 950,
    };

    act(() => {
      window.dispatchEvent(
        new CustomEvent(KYC_UPDATED_EVENT, { detail: mockVerifiedOverview })
      );
    });

    await waitFor(() => {
      expect(result.current.currentTier).toBe('TIER_2_VERIFIED');
      expect(result.current.isTier2OrAbove).toBe(true);
      expect(result.current.isVerified).toBe(true);
      expect(result.current.dailyLimit).toBe(50000);
      expect(result.current.kycOverview?.legalName).toBe('Alexander Vance');
    });
  });
});
