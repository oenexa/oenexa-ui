import React from 'react';

export type OenexaProductKey =
  | 'portal'
  | 'coins'
  | 'exchange'
  | 'wallet'
  | 'pay'
  | 'chain'
  | 'ai'
  | 'oengo'
  | 'security'
  | 'admin'
  | 'docs';

/**
 * Ecosystem bar has been completely removed from the exchange UI
 * to allow ecosystem apps to be deployed and hosted separately.
 */
export const OenexaEcosystemBar: React.FC<{ activeProduct?: OenexaProductKey }> = () => {
  return null;
};

export default OenexaEcosystemBar;
