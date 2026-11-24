import { describe, it, expect, beforeEach } from 'vitest';
import { dynamicRegistryService } from './dynamicRegistryService';

describe('dynamicRegistryService Suite (Server-Driven UI)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('fetches dynamic digital assets and resolves multi-chain network specifications', async () => {
    const assets = await dynamicRegistryService.getDigitalAssets();
    expect(assets.length).toBeGreaterThanOrEqual(4);

    const onxc = await dynamicRegistryService.getAsset('ONXC');
    expect(onxc?.name).toContain('Oenexa Sovereign');
    expect(onxc?.decimals).toBe(18);

    const usdtNetworks = await dynamicRegistryService.getNetworksForAsset('USDT');
    expect(usdtNetworks.length).toBeGreaterThanOrEqual(2);
    expect(usdtNetworks.some((n) => n.networkId === 'TRC20')).toBe(true);
    expect(usdtNetworks.some((n) => n.networkId === 'ERC20')).toBe(true);
  });

  it('fetches dynamic country directory for KYC verification', async () => {
    const countries = await dynamicRegistryService.getCountries();
    expect(countries.length).toBeGreaterThanOrEqual(8);

    const de = await dynamicRegistryService.findCountry('DE');
    expect(de?.name).toBe('Germany');
    expect(de?.dialCode).toBe('+49');
    expect(de?.sanctionStatus).toBe('NONE');

    const usa = await dynamicRegistryService.findCountry('USA');
    expect(usa?.name).toBe('United States');
    expect(usa?.currencyCode).toBe('USD');

    const kp = await dynamicRegistryService.findCountry('KP');
    expect(kp?.sanctionStatus).toBe('FATF_BLACK');
  });

  it('fetches dynamic fiat currencies with ISO payment rails', async () => {
    const currencies = await dynamicRegistryService.getFiatCurrencies();
    expect(currencies.length).toBeGreaterThanOrEqual(5);

    const eur = currencies.find((c) => c.code === 'EUR');
    expect(eur?.symbol).toBe('€');
    expect(eur?.decimals).toBe(2);
    expect(eur?.paymentRails).toContain('SEPA');

    const jpy = currencies.find((c) => c.code === 'JPY');
    expect(jpy?.decimals).toBe(0);
  });

  it('retrieves server-driven dashboard bootstrap payload', async () => {
    const bootstrap = await dynamicRegistryService.getDashboardBootstrap({
      userId: 'usr_test_123',
      tab: 'holding',
      hideSmallBalances: true,
    });

    expect(bootstrap.profile).toBeDefined();
    expect(bootstrap.valuation.totalUsd).toBeGreaterThan(0);
    expect(bootstrap.valuation.sparkline24h.length).toBeGreaterThanOrEqual(3);
  });
});
