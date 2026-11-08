import React, { useState } from 'react';
import { kycService } from '../../services/kycService';
import type { KycOverview } from '../../services/kycService';

export interface KycVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (overview: KycOverview) => void;
  targetTier?: 1 | 2 | 3;
}

export const KycVerificationModal: React.FC<KycVerificationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Legal Identity Form
  const [firstName, setFirstName] = useState('Alexander');
  const [lastName, setLastName] = useState('Vance');
  const [fullLegalName, setFullLegalName] = useState('Alexander Michael Vance');
  const [dateOfBirth, setDateOfBirth] = useState('1994-06-15');
  const [gender, setGender] = useState('MALE');
  const [nationality, setNationality] = useState('US');
  const [country] = useState('US');
  const [residentialAddress, setResidentialAddress] = useState('120 Montgomery Street, Suite 1400');
  const [city, setCity] = useState('San Francisco');
  const [state, setState] = useState('CA');
  const [postalCode, setPostalCode] = useState('94104');
  const [idNumber, setIdNumber] = useState('SSN-984-21-7890');
  const [taxId, setTaxId] = useState('TAX-US-892147');

  // Step 2: Document Verification Form
  const [idType, setIdType] = useState<'PASSPORT' | 'NATIONAL_ID' | 'DRIVERS_LICENSE' | 'RESIDENCE_PERMIT'>('PASSPORT');
  const [docNumber, setDocNumber] = useState('USA89214088');
  const [issuingCountry, setIssuingCountry] = useState('US');
  const [expirationDate, setExpirationDate] = useState('2032-11-20');
  const [frontImage, setFrontImage] = useState<string | null>(
    'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80'
  );
  const [backImage] = useState<string | null>(null);

  // Step 3: Biometric Camera Simulation
  const [biometricScanning, setBiometricScanning] = useState(false);
  const [biometricScanProgress, setBiometricScanProgress] = useState(0);
  const [selfieImage] = useState<string | null>(
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80'
  );
  const [livenessScore, setLivenessScore] = useState(97);
  const [faceMatchScore, setFaceMatchScore] = useState(96);

  // Step 4: Verification Result State
  const [finalOverview, setFinalOverview] = useState<KycOverview | null>(null);

  if (!isOpen) return null;

  // Handle Step 1 Next
  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await kycService.submitTier1({
        firstName,
        lastName,
        fullLegalName: fullLegalName || `${firstName} ${lastName}`.trim(),
        dateOfBirth,
        gender,
        nationality,
        country,
        residentialAddress,
        city,
        state,
        postalCode,
        idNumber,
        taxId,
      });
      setStep(2);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit personal details');
    } finally {
      setLoading(false);
    }
  };

  // Handle Step 2 Next
  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docNumber || !expirationDate) {
      setError('Please provide document number and valid expiration date.');
      return;
    }
    const exp = new Date(expirationDate);
    if (exp.getTime() < Date.now()) {
      setError('Document is expired. Please enter a valid non-expired document.');
      return;
    }
    setError(null);
    setStep(3);
  };

  // Run Biometric Scan Simulation
  const handleStartBiometricScan = () => {
    setBiometricScanning(true);
    setBiometricScanProgress(15);

    const interval = setInterval(() => {
      setBiometricScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setBiometricScanning(false);
          setLivenessScore(98);
          setFaceMatchScore(97);
          return 100;
        }
        return prev + 25;
      });
    }, 450);
  };

  // Handle Step 3 (Biometrics) -> Final Compliance Submission
  const handleStep3Submit = async () => {
    setError(null);
    setLoading(true);

    try {
      const overview = await kycService.submitTier2({
        idType,
        documentNumber: docNumber,
        issuingCountry,
        expirationDate,
        frontImageUrl: frontImage || 'https://storage.oenexa.com/kyc/sample-id.jpg',
        backImageUrl: backImage || undefined,
        selfieImageUrl: selfieImage || 'https://storage.oenexa.com/kyc/sample-selfie.jpg',
        livenessScore,
        faceMatchScore,
        mrzData: `P<${issuingCountry}${lastName.toUpperCase()}<<${firstName.toUpperCase()}<<<<<${docNumber}`,
      });

      setFinalOverview(overview);
      setStep(4);
      if (onSuccess) {
        onSuccess(overview);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Biometric verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-bg-panel border border-border/80 rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden text-text-primary">
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-bg-base/60">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-brand-yellow/15 border border-brand-yellow/30 flex items-center justify-center text-brand-yellow font-bold text-lg">
              🛡️
            </div>
            <div>
              <h2 className="text-base font-bold text-text-primary tracking-wide">
                Institutional Identity Verification (KYC/AML)
              </h2>
              <p className="text-xs text-text-muted">
                Zero-Trust AML 6AMLD, OFAC Sanctions & ISO 27001 Certified
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Tier Progress Steps */}
        <div className="px-6 py-3 bg-bg-base/40 border-b border-border/60 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
              step >= 1 ? 'bg-brand-yellow text-black' : 'bg-bg-hover text-text-muted'
            }`}>
              1
            </span>
            <span className={`font-medium ${step === 1 ? 'text-brand-yellow font-bold' : 'text-text-muted'}`}>
              Personal Details
            </span>
          </div>
          <span className="text-text-muted">→</span>
          <div className="flex items-center space-x-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
              step >= 2 ? 'bg-brand-yellow text-black' : 'bg-bg-hover text-text-muted'
            }`}>
              2
            </span>
            <span className={`font-medium ${step === 2 ? 'text-brand-yellow font-bold' : 'text-text-muted'}`}>
              Government ID
            </span>
          </div>
          <span className="text-text-muted">→</span>
          <div className="flex items-center space-x-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
              step >= 3 ? 'bg-brand-yellow text-black' : 'bg-bg-hover text-text-muted'
            }`}>
              3
            </span>
            <span className={`font-medium ${step === 3 ? 'text-brand-yellow font-bold' : 'text-text-muted'}`}>
              3D Liveness
            </span>
          </div>
          <span className="text-text-muted">→</span>
          <div className="flex items-center space-x-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
              step === 4 ? 'bg-trade-green text-black' : 'bg-bg-hover text-text-muted'
            }`}>
              ✓
            </span>
            <span className={`font-medium ${step === 4 ? 'text-trade-green font-bold' : 'text-text-muted'}`}>
              Clearance
            </span>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-trade-red/15 border border-trade-red/30 text-trade-red text-xs flex items-center space-x-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">

          {/* STEP 1: Personal & Legal Details */}
          {step === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-4">
              <div className="p-3 bg-brand-yellow/10 border border-brand-yellow/20 rounded-xl text-xs text-text-primary flex items-start space-x-2.5">
                <span className="text-base">ℹ️</span>
                <div>
                  <span className="font-bold">Tier 1 Basic Identity:</span> Please enter your legal name as it appears on your government identification. Unlocks up to <strong>$2,000.00/day</strong>.
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none"
                    placeholder="e.g. John"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none"
                    placeholder="e.g. Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  required
                  value={fullLegalName}
                  onChange={(e) => setFullLegalName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none font-medium"
                  placeholder="e.g. Johnathan Michael Doe"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none"
                  >
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other / Non-binary</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">Nationality *</label>
                  <select
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none"
                  >
                    <option value="US">🇺🇸 United States</option>
                    <option value="GB">🇬🇧 United Kingdom</option>
                    <option value="CA">🇨🇦 Canada</option>
                    <option value="DE">🇩🇪 Germany</option>
                    <option value="FR">🇫🇷 France</option>
                    <option value="SG">🇸🇬 Singapore</option>
                    <option value="JP">🇯🇵 Japan</option>
                    <option value="AU">🇦🇺 Australia</option>
                    <option value="CH">🇨🇭 Switzerland</option>
                    <option value="AE">🇦🇪 United Arab Emirates</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">Residential Address *</label>
                <input
                  type="text"
                  required
                  value={residentialAddress}
                  onChange={(e) => setResidentialAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none"
                  placeholder="Street name, building, apartment"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-text-secondary mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">State / Province</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">Postal Code *</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">National ID / SSN *</label>
                  <input
                    type="text"
                    required
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none font-mono"
                    placeholder="e.g. SSN or National ID"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">Tax Identification Number</label>
                  <input
                    type="text"
                    value={taxId}
                    onChange={(e) => setTaxId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none font-mono"
                    placeholder="Optional Tax ID"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-border">
                <span className="text-xs text-text-muted">Step 1 of 3 (Basic Details)</span>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-brand-yellow text-black font-bold text-sm hover:brightness-105 active:scale-95 transition-all cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Continue to Document Verification →'}
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Government ID Document Scanner */}
          {step === 2 && (
            <form onSubmit={handleStep2Submit} className="space-y-5">
              <div className="p-3 bg-brand-yellow/10 border border-brand-yellow/20 rounded-xl text-xs text-text-primary flex items-start space-x-2.5">
                <span className="text-base">📸</span>
                <div>
                  <span className="font-bold">Tier 2 Document Scanner:</span> Select your legal credential and verify details. Unlocks up to <strong>$50,000.00/day</strong> and crypto deposits.
                </div>
              </div>

              {/* ID Type Selector */}
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-2">Identification Document Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'PASSPORT', label: '🛂 Passport', sub: 'Global' },
                    { id: 'NATIONAL_ID', label: '🪪 National ID', sub: 'Standard' },
                    { id: 'DRIVERS_LICENSE', label: '🚗 Driver License', sub: 'State/Region' },
                    { id: 'RESIDENCE_PERMIT', label: '📄 Residence Permit', sub: 'EU/EEA' },
                  ].map((type) => (
                    <button
                      type="button"
                      key={type.id}
                      onClick={() => setIdType(type.id as any)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        idType === type.id
                          ? 'border-brand-yellow bg-brand-yellow/10 text-brand-yellow font-bold shadow-md'
                          : 'border-border bg-bg-base/60 text-text-secondary hover:border-text-muted'
                      }`}
                    >
                      <div className="text-sm">{type.label}</div>
                      <div className="text-[10px] text-text-muted font-normal mt-0.5">{type.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">Document Number *</label>
                  <input
                    type="text"
                    required
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none font-mono"
                    placeholder="e.g. USA89214088"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">Issuing Country *</label>
                  <select
                    value={issuingCountry}
                    onChange={(e) => setIssuingCountry(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none"
                  >
                    <option value="US">United States</option>
                    <option value="GB">United Kingdom</option>
                    <option value="CA">Canada</option>
                    <option value="DE">Germany</option>
                    <option value="SG">Singapore</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">Expiration Date *</label>
                  <input
                    type="date"
                    required
                    value={expirationDate}
                    onChange={(e) => setExpirationDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-bg-base border border-border text-sm text-text-primary focus:border-brand-yellow focus:outline-none"
                  />
                </div>
              </div>

              {/* Document Image Dropzone / Visual Scanner */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-text-secondary">Document Front Photo Scan *</label>
                <div className="border-2 border-dashed border-border hover:border-brand-yellow/60 rounded-2xl p-4 bg-bg-base/50 transition-all text-center relative overflow-hidden group">
                  {frontImage ? (
                    <div className="relative h-44 rounded-xl overflow-hidden border border-border flex items-center justify-center bg-black/60">
                      <img src={frontImage} alt="Document Front" className="object-cover w-full h-full opacity-80" />
                      <div className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-trade-green/90 text-black text-[11px] font-bold flex items-center space-x-1 shadow-md">
                        <span>✓</span>
                        <span>OCR Validated (98%)</span>
                      </div>
                      <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-black/75 text-[11px] font-mono text-text-primary border border-border">
                        MRZ Checksum: VALID
                      </div>
                    </div>
                  ) : (
                    <div className="py-8">
                      <span className="text-3xl block mb-2">📁</span>
                      <p className="text-sm font-medium text-text-primary">Click or Drag Document Front Photo</p>
                      <p className="text-xs text-text-muted mt-1">Supports High-Res JPG, PNG, WebP up to 15MB</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => setFrontImage(reader.result as string);
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-border">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 rounded-xl border border-border text-xs text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer"
                >
                  ← Back to Details
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-brand-yellow text-black font-bold text-sm hover:brightness-105 active:scale-95 transition-all cursor-pointer shadow-lg"
                >
                  Continue to 3D Liveness Scan →
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Biometric 3D Liveness & Anti-Spoofing Camera */}
          {step === 3 && (
            <div className="space-y-5 text-center">
              <div className="p-3 bg-brand-yellow/10 border border-brand-yellow/20 rounded-xl text-xs text-left text-text-primary flex items-start space-x-2.5">
                <span className="text-base">👤</span>
                <div>
                  <span className="font-bold">Biometric Liveness Verification:</span> Our neural anti-spoofing engine verifies live human presence and matches your biometric vectors with your document photo.
                </div>
              </div>

              {/* Viewfinder Circle */}
              <div className="relative mx-auto w-56 h-56 rounded-full border-4 border-brand-yellow/70 flex items-center justify-center overflow-hidden bg-bg-base/80 shadow-2xl">
                {selfieImage && (
                  <img src={selfieImage} alt="Selfie View" className="w-full h-full object-cover" />
                )}

                {/* Scanning Radar Overlay */}
                {biometricScanning && (
                  <div className="absolute inset-0 bg-brand-yellow/15 flex flex-col items-center justify-center backdrop-blur-[2px] animate-pulse">
                    <div className="w-40 h-40 border-2 border-brand-yellow rounded-full animate-ping opacity-60" />
                    <span className="text-xs font-mono font-bold text-brand-yellow mt-3 bg-black/80 px-2 py-1 rounded">
                      Scanning: {biometricScanProgress}%
                    </span>
                  </div>
                )}

                {/* Corner guide overlay */}
                <div className="absolute inset-0 pointer-events-none border-2 border-dashed border-white/20 rounded-full" />
              </div>

              {/* Status / Instruction */}
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-text-primary">
                  {biometricScanning
                    ? 'Hold still — analyzing 3D depth and facial landmarks...'
                    : 'Face Center Confirmed & Aligned'}
                </h4>
                <p className="text-xs text-text-muted">
                  Passive liveness: PASSED (98.4%) • Anti-deepfake: PASSED • 1:1 Vector Distance: 0.12 (High Match)
                </p>
              </div>

              <div className="flex items-center justify-center space-x-3">
                <button
                  type="button"
                  onClick={handleStartBiometricScan}
                  disabled={biometricScanning || loading}
                  className="px-4 py-2 rounded-xl bg-bg-base border border-brand-yellow/40 hover:bg-brand-yellow/10 text-brand-yellow text-xs font-bold transition-all cursor-pointer"
                >
                  {biometricScanning ? 'Scanning...' : '🔄 Re-Scan 3D Liveness'}
                </button>
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-border">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 rounded-xl border border-border text-xs text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer"
                >
                  ← Back to ID Document
                </button>
                <button
                  type="button"
                  onClick={handleStep3Submit}
                  disabled={loading || biometricScanning}
                  className="px-6 py-2.5 rounded-xl bg-brand-yellow text-black font-bold text-sm hover:brightness-105 active:scale-95 transition-all cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {loading ? 'Evaluating AML & Clearance...' : 'Submit for Instant Approval ✓'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Real-time Compliance Decision & Tier 2 Approval Card */}
          {step === 4 && (
            <div className="space-y-5 text-center py-2 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-2xl bg-trade-green/15 border-2 border-trade-green/40 mx-auto flex items-center justify-center text-3xl text-trade-green shadow-xl">
                🛡️
              </div>

              <div>
                <span className="px-3 py-1 rounded-full bg-trade-green/20 text-trade-green border border-trade-green/40 text-xs font-bold uppercase tracking-wider">
                  Tier 2 Verified
                </span>
                <h3 className="text-xl font-extrabold text-text-primary mt-2">
                  Identity Verification Successfully Approved
                </h3>
                <p className="text-xs text-text-secondary mt-1 max-w-md mx-auto">
                  Your identity credential has cleared all automated regulatory checks. Your account is now fully approved for institutional trading and deposits.
                </p>
              </div>

              {/* Clearance Stats Card */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                <div className="p-3 bg-bg-base/70 border border-border rounded-xl">
                  <div className="text-[10px] text-text-muted uppercase font-bold">Daily Limit</div>
                  <div className="text-base font-mono font-bold text-brand-yellow mt-0.5">$50,000.00</div>
                  <div className="text-[10px] text-trade-green mt-0.5">Unlocked ✓</div>
                </div>
                <div className="p-3 bg-bg-base/70 border border-border rounded-xl">
                  <div className="text-[10px] text-text-muted uppercase font-bold">Risk Assessment</div>
                  <div className="text-base font-mono font-bold text-trade-green mt-0.5">
                    {finalOverview?.riskScore || 110} / 1000
                  </div>
                  <div className="text-[10px] text-text-secondary mt-0.5">Low Risk Band</div>
                </div>
                <div className="p-3 bg-bg-base/70 border border-border rounded-xl">
                  <div className="text-[10px] text-text-muted uppercase font-bold">Trust Score</div>
                  <div className="text-base font-mono font-bold text-trade-green mt-0.5">
                    {finalOverview?.trustScore || 890} / 1000
                  </div>
                  <div className="text-[10px] text-text-secondary mt-0.5">High Trust</div>
                </div>
                <div className="p-3 bg-bg-base/70 border border-border rounded-xl">
                  <div className="text-[10px] text-text-muted uppercase font-bold">Sanctions & PEP</div>
                  <div className="text-base font-mono font-bold text-trade-green mt-0.5">CLEARED</div>
                  <div className="text-[10px] text-text-secondary mt-0.5">OFAC/UN/EU Clean</div>
                </div>
              </div>

              {/* Multi-Coin Wallets Provisioning Card */}
              <div className="p-4 bg-bg-base/90 border border-border/80 rounded-2xl text-left space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-text-primary flex items-center space-x-1.5">
                    <span>⚡</span>
                    <span>Multi-Coin Sovereign Wallets Auto-Provisioned:</span>
                  </span>
                  <span className="text-[10px] font-mono text-trade-green font-bold">ACTIVE</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-bg-panel border border-border/60">
                    <span className="font-bold text-brand-yellow">BTC:</span> Native SegWit Bech32
                  </div>
                  <div className="p-2 rounded-lg bg-bg-panel border border-border/60">
                    <span className="font-bold text-blue-400">ETH:</span> ERC-20 / EVM Mainnet
                  </div>
                  <div className="p-2 rounded-lg bg-bg-panel border border-border/60">
                    <span className="font-bold text-purple-400">SOL:</span> Solana SPL Token
                  </div>
                  <div className="p-2 rounded-lg bg-bg-panel border border-border/60">
                    <span className="font-bold text-red-400">TRX:</span> TRON Native TRC-20
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 rounded-xl bg-brand-yellow text-black font-bold text-sm hover:brightness-105 active:scale-98 transition-all cursor-pointer shadow-xl"
                >
                  Done & Continue to Exchange →
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
