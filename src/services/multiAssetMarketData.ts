import type { MultiAssetItem, AssetCategory, MarketType } from './multiAssetTypes';
import { CRYPTO_AND_STOCK_DATA } from './multiAssetCryptoData';
import { TRADFI_AND_ONCHAIN_DATA } from './multiAssetTradFiData';

export type { MultiAssetItem, AssetCategory, MarketType };

export const INITIAL_MULTI_ASSET_DATA: MultiAssetItem[] = [
  ...CRYPTO_AND_STOCK_DATA,
  ...TRADFI_AND_ONCHAIN_DATA,
];

export default INITIAL_MULTI_ASSET_DATA;
