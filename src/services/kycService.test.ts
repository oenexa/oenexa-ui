import { describe, it, expect, beforeEach, vi } from 'vitest';
import { kycService, KYC_UPDATED_EVENT } from './kycService';

describe('kycService Suite', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('returns default TIER_0_UNVERIFIED profile when no data exists', async () => {
    const overview = await kycService.getKycOverview();
    expect(overview).toBeDefined();
    expect(overview.currentTier).toBe('TIER_0_UNVERIFIED');
    expect(overview.dailyLimit).toBe(0);
    expect(overview.tier1Completed).toBe(false);
    expect(overview.tier2Completed).toBe(false);
  });

  it('successfully submits Tier 1 data and upgrades to TIER_1_BASIC with $2,000 limit', async () => {
    const eventSpy = vi.fn();
    window.addEventListener(KYC_UPDATED_EVENT, eventSpy);

    const updated = await kycService.submitTier1({
      firstName: 'Alexander',
      lastName: 'Vance',
      fullLegalName: 'Alexander Vance',
      dateOfBirth: '1990-05-15',
      gender: 'MALE',
      nationality: 'US',
      country: 'US',
      residentialAddress: '120 Montgomery St',
      city: 'San Francisco',
      postalCode: '94104',
      idNumber: 'SSN-999-00-1111',
    });

    expect(updated.currentTier).toBe('TIER_1_BASIC');
    expect(updated.dailyLimit).toBe(2000);
    expect(updated.tier1Completed).toBe(true);
    expect(updated.legalName).toBe('Alexander Vance');
    expect(eventSpy).toHaveBeenCalled();

    window.removeEventListener(KYC_UPDATED_EVENT, eventSpy);
  });

  it('rejects Tier 1 if applicant is under 18 years old', async () => {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() - 17);
    const dobUnderage = nextYear.toISOString().split('T')[0];

    await expect(
      kycService.submitTier1({
        firstName: 'Young',
        lastName: 'Trader',
        dateOfBirth: dobUnderage,
        gender: 'FEMALE',
        nationality: 'US',
        country: 'US',
        residentialAddress: '123 Main St',
        city: 'New York',
        postalCode: '10001',
        idNumber: 'ID-UNDERAGE',
      })
    ).rejects.toThrow(/at least 18 years of age/i);
  });

  it('submits Tier 2 with photo ID & biometric liveness and auto-approves TIER_2_VERIFIED with $50,000 limit', async () => {
    // First submit Tier 1
    await kycService.submitTier1({
      firstName: 'Alexander',
      lastName: 'Vance',
      dateOfBirth: '1990-05-15',
      gender: 'MALE',
      nationality: 'US',
      country: 'US',
      residentialAddress: '120 Montgomery St',
      city: 'San Francisco',
      postalCode: '94104',
      idNumber: 'SSN-999-00-1111',
    });

    // Then submit Tier 2
    const tier2Res = await kycService.submitTier2({
      idType: 'PASSPORT',
      documentNumber: 'USA88990011',
      issuingCountry: 'US',
      expirationDate: '2032-12-31',
      frontImageUrl: 'https://storage.oenexa.com/kyc/front.jpg',
      selfieImageUrl: 'https://storage.oenexa.com/kyc/selfie.jpg',
      livenessScore: 98,
      faceMatchScore: 97,
    });

    expect(tier2Res.currentTier).toBe('TIER_2_VERIFIED');
    expect(tier2Res.dailyLimit).toBe(50000);
    expect(tier2Res.tier2Completed).toBe(true);
    expect(tier2Res.biometricVerified).toBe(true);
    expect(tier2Res.sanctionsCleared).toBe(true);
    expect(tier2Res.pepCleared).toBe(true);
    expect(tier2Res.trustScore).toBeGreaterThanOrEqual(700);
  });

  it('rejects Tier 2 if document is expired', async () => {
    await expect(
      kycService.submitTier2({
        idType: 'PASSPORT',
        documentNumber: 'USA-EXPIRED',
        issuingCountry: 'US',
        expirationDate: '2020-01-01',
        frontImageUrl: 'https://storage.oenexa.com/kyc/front.jpg',
        selfieImageUrl: 'https://storage.oenexa.com/kyc/selfie.jpg',
      })
    ).rejects.toThrow(/expired/i);
  });

  it('submits Tier 3 with proof of address and upgrades to TIER_3_ENHANCED with $500,000 limit', async () => {
    const tier3Res = await kycService.submitTier3({
      addressProofType: 'UTILITY_BILL',
      proofDocumentUrl: 'https://storage.oenexa.com/kyc/utility-bill.pdf',
      billingDate: '2026-09-01',
    });

    expect(tier3Res.currentTier).toBe('TIER_3_ENHANCED');
    expect(tier3Res.dailyLimit).toBe(500000);
    expect(tier3Res.tier3Completed).toBe(true);
  });
});
