import { getFabricById } from '../data/fabrics';
import type { CurrencyCode, ShirtConfig, SuitConfig } from '../types/configurator';

export const DKK_PER_EUR = 7.45;

export interface PriceLineItem {
  label: string;
  amountDkk: number;
}

export interface PriceBreakdown {
  items: PriceLineItem[];
  totalDkk: number;
}

export function calculateSuitPrice(config: SuitConfig): PriceBreakdown {
  const fabric = getFabricById(config.fabricId);
  const basePrice = fabric?.baseSuitPriceDkk ?? 5999;

  const items: PriceLineItem[] = [
    {
      label: fabric ? `Base Suit · ${fabric.name}` : 'Base 2-Piece Suit',
      amountDkk: basePrice,
    },
  ];

  if (config.pieceCount === '3-piece') {
    items.push({ label: '3-Piece Bespoke Waistcoat', amountDkk: 1400 });
  }

  if (config.construction === 'full-canvas') {
    items.push({ label: 'Full-Canvas Construction', amountDkk: 1200 });
  }

  if (config.jacket.sleeveButtons === 'functional-4') {
    items.push({ label: "Functional Surgeon's Cuffs", amountDkk: 300 });
  }

  if (config.jacket.monogramText.trim().length > 0) {
    items.push({ label: 'Interior Embroidered Monogram', amountDkk: 150 });
  }

  if (config.trousers.extraPair) {
    items.push({
      label: 'Extra Pair of Matching Trousers',
      amountDkk: Math.round(basePrice * 0.35),
    });
  }

  const totalDkk = items.reduce((sum, item) => sum + item.amountDkk, 0);
  return { items, totalDkk };
}

export function calculateShirtPrice(config: ShirtConfig): PriceBreakdown {
  const fabric = getFabricById(config.fabricId);
  const basePrice = fabric?.baseShirtPriceDkk ?? 1299;

  const items: PriceLineItem[] = [
    {
      label: fabric ? `Base Shirt · ${fabric.name}` : 'Base Made-to-Measure Shirt',
      amountDkk: basePrice,
    },
  ];

  if (config.cuff === 'french-double') {
    items.push({ label: 'French Double Cuff', amountDkk: 100 });
  }

  if (config.monogramPlacement !== 'none' && config.monogramText.trim().length > 0) {
    items.push({ label: 'Embroidered Initials', amountDkk: 150 });
  }

  const totalDkk = items.reduce((sum, item) => sum + item.amountDkk, 0);
  return { items, totalDkk };
}

export function formatPrice(amountDkk: number, currency: CurrencyCode): string {
  if (currency === 'EUR') {
    const eur = Math.round(amountDkk / DKK_PER_EUR);
    return `€${eur.toLocaleString('en-US')}`;
  }
  return `${Math.round(amountDkk).toLocaleString('da-DK')} DKK`;
}

export function formatPriceDelta(deltaDkk: number, currency: CurrencyCode): string {
  if (deltaDkk === 0) return 'Included';
  const sign = deltaDkk > 0 ? '+' : '-';
  return `${sign}${formatPrice(Math.abs(deltaDkk), currency)}`;
}

/**
 * Encode a SuitConfig or ShirtConfig to URL-safe base64 for ?spec=... sharing.
 */
export function encodeConfigToSpec<T extends object>(config: T): string {
  const json = JSON.stringify(config);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decode a ?spec=... query param back into a config object.
 */
export function decodeSpecToConfig<T>(spec: string): T | null {
  try {
    const padded = spec.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const base64 = padded + '='.repeat(padLen);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}
