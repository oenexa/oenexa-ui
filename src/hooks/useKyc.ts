import { useState, useEffect, useCallback, useRef } from 'react';
import { kycService, KYC_UPDATED_EVENT } from '../services/kycService';
import type { KycOverview, KycTier, KycStatus } from '../services/kycService';

export function useKyc(enabled = true) {
  const [kycOverview, setKycOverview] = useState<KycOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isKycModalOpen, setIsKycModalOpen] = useState(false);
  const isActiveRef = useRef(false);

  const fetchOverview = useCallback(async () => {
    try {
      const data = await kycService.getKycOverview();
      if (isActiveRef.current) setKycOverview(data);
    } finally {
      if (isActiveRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    isActiveRef.current = enabled;
    if (!enabled) return;

    void fetchOverview();

    const handleKycUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<KycOverview>;
      if (customEvent.detail) {
        setKycOverview(customEvent.detail);
      } else {
        fetchOverview();
      }
    };

    window.addEventListener(KYC_UPDATED_EVENT, handleKycUpdated);
    return () => {
      isActiveRef.current = false;
      window.removeEventListener(KYC_UPDATED_EVENT, handleKycUpdated);
    };
  }, [enabled, fetchOverview]);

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
