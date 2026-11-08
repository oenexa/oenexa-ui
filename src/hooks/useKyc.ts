import { useState, useEffect, useCallback } from 'react';
import { kycService, KYC_UPDATED_EVENT } from '../services/kycService';
import type { KycOverview, KycTier, KycStatus } from '../services/kycService';

export function useKyc() {
  const [kycOverview, setKycOverview] = useState<KycOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isKycModalOpen, setIsKycModalOpen] = useState(false);

  const fetchOverview = useCallback(async () => {
    try {
      const data = await kycService.getKycOverview();
      setKycOverview(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();

    const handleKycUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<KycOverview>;
      if (customEvent.detail) {
        setKycOverview(customEvent.detail);
      } else {
        fetchOverview();
      }
    };

    window.addEventListener(KYC_UPDATED_EVENT, handleKycUpdated);
    return () => window.removeEventListener(KYC_UPDATED_EVENT, handleKycUpdated);
  }, [fetchOverview]);

  const currentTier: KycTier = kycOverview?.currentTier || 'TIER_0_UNVERIFIED';
  const status: KycStatus = kycOverview?.status || 'PENDING';
  const isVerified = currentTier !== 'TIER_0_UNVERIFIED' && status === 'VERIFIED';
  const isTier2OrAbove = currentTier === 'TIER_2_VERIFIED' || currentTier === 'TIER_3_ENHANCED' || currentTier === 'TIER_4_INSTITUTIONAL';
  const dailyLimit = kycOverview?.dailyLimit || 0;
  const remainingDailyLimit = kycOverview?.remainingDailyLimit ?? dailyLimit;

  const openKycModal = () => setIsKycModalOpen(true);
  const closeKycModal = () => setIsKycModalOpen(false);

  return {
    kycOverview,
    currentTier,
    status,
    isVerified,
    isTier2OrAbove,
    dailyLimit,
    remainingDailyLimit,
    isLoading,
    isKycModalOpen,
    openKycModal,
    closeKycModal,
    refreshKyc: fetchOverview,
  };
}
