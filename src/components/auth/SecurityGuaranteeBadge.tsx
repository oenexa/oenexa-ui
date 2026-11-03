import React from 'react';

export const SecurityGuaranteeBadge: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      className={`bg-bg-panel/75 border border-border/70 rounded-2xl p-4 backdrop-blur-md text-xs text-text-secondary ${className}`}
    >
      <div className="flex items-center space-x-2 text-text-primary font-bold mb-2 pb-2 border-b border-border/50">
        <span className="text-brand-yellow text-sm">🛡️</span>
        <span className="tracking-wide">Institutional Security &amp; Identity Vault</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] leading-relaxed">
        <div className="flex items-start space-x-2">
          <span className="text-trade-green font-bold">✓</span>
          <span>
            <strong className="text-text-primary">Asymmetric Token Verification:</strong> Google &amp; Apple ID logins are verified against official RSA/ECDSA public keys.
          </span>
        </div>

        <div className="flex items-start space-x-2">
          <span className="text-trade-green font-bold">✓</span>
          <span>
            <strong className="text-text-primary">Zero-Plaintext Passwords:</strong> OAuth eliminates credential theft and database leak vectors completely.
          </span>
        </div>

        <div className="flex items-start space-x-2">
          <span className="text-trade-green font-bold">✓</span>
          <span>
            <strong className="text-text-primary">Cryptographic Nonce Guard:</strong> Unique cryptographic session nonces prevent replay and CSRF attacks.
          </span>
        </div>

        <div className="flex items-start space-x-2">
          <span className="text-trade-green font-bold">✓</span>
          <span>
            <strong className="text-text-primary">Hardware Enclave Isolation:</strong> Apple FaceID/TouchID and Google Passkeys protect device authorization.
          </span>
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-border/40 flex items-center justify-between text-[10px] text-text-muted">
        <span>FIPS 140-2 Level 3 HSM</span>
        <span>•</span>
        <span>SOC 2 Type II Certified</span>
        <span>•</span>
        <span>ISO/IEC 27001 Cloud Infrastructure</span>
      </div>
    </div>
  );
};

export default SecurityGuaranteeBadge;
