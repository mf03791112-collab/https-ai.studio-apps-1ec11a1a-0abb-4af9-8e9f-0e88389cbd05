import type { DivisionConfig, DivisionId } from '../types/agency';

export interface DivisionMerchantProfile {
  divisionId: DivisionId;
  accountCode: string;
  merchantCode: string;
  merchantName: string;
  zaadUssd: string;
  edahabUssd: string;
  waafiCode: string;
}

export interface ParsedMerchantScan {
  valid: boolean;
  error?: string;
  accountCode?: string;
  merchantCode?: string;
  amountUsd?: number;
  referenceCode?: string;
  txId?: string;
}

const MERCHANT_SHORTCODES: Record<DivisionId, string> = {
  'hajj-umrah': '4011',
  cargo: '4012',
  'booking-hotel': '4013',
  'real-estate': '4014',
  'car-sale-rental': '4015',
  'travel-scholarship-health': '4016',
  'showroom-marketing': '4017',
};

export function getDivisionMerchantProfile(
  division: DivisionConfig,
  amountUsd: number = 0
): DivisionMerchantProfile {
  const code = MERCHANT_SHORTCODES[division.id] ?? '4010';
  const rounded = Math.max(0, Math.round(amountUsd * 100) / 100);
  const amtPart = rounded > 0 ? `*${rounded}` : '';

  return {
    divisionId: division.id,
    accountCode: division.accountCode,
    merchantCode: code,
    merchantName: `AL JAZEERA · ${division.nameEn.toUpperCase()}`,
    zaadUssd: `*880*${code}${amtPart}#`,
    edahabUssd: `*110*${code}${amtPart}#`,
    waafiCode: `WAAFI-${code}`,
  };
}

export function buildMerchantQrPayload(
  division: DivisionConfig,
  amountUsd: number,
  referenceCode: string = 'DIRECT'
): string {
  const profile = getDivisionMerchantProfile(division, amountUsd);
  const cleanAmt = Math.max(0, Math.round(amountUsd * 100) / 100);
  return `AJ-MERCHANT|${profile.accountCode}|${profile.merchantCode}|${cleanAmt}|REF:${referenceCode}`;
}

export function parseMerchantScanPayload(
  rawInput: string,
  expectedAccountCode?: string
): ParsedMerchantScan {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: 'Geli koodhka ama QR-ka Merchant-ka / Enter a merchant QR or receipt code.' };
  }

  // Format 1: Full QR payload: AJ-MERCHANT|ACC-05-CARGO|4015|280|REF:AJ-CRG-501
  if (trimmed.startsWith('AJ-MERCHANT|')) {
    const parts = trimmed.split('|');
    if (parts.length < 4) {
      return { valid: false, error: 'Invalid merchant QR structure.' };
    }
    const accountCode = parts[1];
    const merchantCode = parts[2];
    const amountUsd = Number(parts[3]);
    const refPart = parts[4]?.startsWith('REF:') ? parts[4].slice(4) : 'DIRECT';

    if (!accountCode || !merchantCode || !Number.isFinite(amountUsd) || amountUsd <= 0) {
      return { valid: false, error: 'Merchant QR amount or code is invalid.' };
    }

    if (expectedAccountCode && accountCode !== expectedAccountCode) {
      return {
        valid: false,
        error: `QR-kan wuxuu u diiwaangashan yahay ${accountCode}, ma aha ${expectedAccountCode}.`,
      };
    }

    return {
      valid: true,
      accountCode,
      merchantCode,
      amountUsd,
      referenceCode: refPart,
      txId: `MSCAN-${merchantCode}-${Math.floor(10000 + (amountUsd * 97) % 89999)}`,
    };
  }

  // Format 2: USSD / Shortcode receipt e.g. *880*4015*280# or 4015:280
  const ussdMatch = trimmed.match(/^\*(?:880|110)\*(\d{4})\*([0-9]+(?:\.[0-9]+)?)#$/);
  if (ussdMatch) {
    const merchantCode = ussdMatch[1];
    const amountUsd = Number(ussdMatch[2]);
    const matchedEntry = Object.entries(MERCHANT_SHORTCODES).find(([, c]) => c === merchantCode);
    if (!matchedEntry || !Number.isFinite(amountUsd) || amountUsd <= 0) {
      return { valid: false, error: 'Unknown merchant shortcode or amount.' };
    }
    return {
      valid: true,
      merchantCode,
      amountUsd,
      referenceCode: 'USSD',
      txId: `USSD-${merchantCode}-${Math.floor(10000 + (amountUsd * 53) % 89999)}`,
    };
  }

  return {
    valid: false,
    error: 'Fadlan geli QR sax ah (AJ-MERCHANT|...) ama koodhka Zaad/eDahab (*880*4011*100#).',
  };
}

/**
 * Generates a deterministic 21x21 QR-like matrix with standard finder squares
 * and timing patterns from the payload string (no external image/API dependencies).
 */
export function generateQrMatrix(payload: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const placeFinder = (top: number, left: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          grid[rr][cc] = false;
        } else if (r === 0 || r === 6 || c === 0 || c === 6) {
          grid[rr][cc] = true;
        } else if (r >= 2 && r <= 4 && c >= 2 && c <= 4) {
          grid[rr][cc] = true;
        } else {
          grid[rr][cc] = false;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    grid[6][i] = i % 2 === 0;
    reserved[i][6] = true;
    grid[i][6] = i % 2 === 0;
  }

  // Deterministic hash stream from payload
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  let state = hash || 1337;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (reserved[r][c]) continue;
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      grid[r][c] = ((state >>> 24) & 1) === 1;
    }
  }

  return grid;
}
