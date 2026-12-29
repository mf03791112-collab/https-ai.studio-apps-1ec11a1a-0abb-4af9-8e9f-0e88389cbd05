import type { DivisionConfig } from '../types/agency';

export type CardBrand = 'visa' | 'mastercard';

export interface DemoTestCard {
  brand: CardBrand;
  label: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  holderName: string;
}

export const DEMO_TEST_CARDS: Record<CardBrand, DemoTestCard> = {
  visa: {
    brand: 'visa',
    label: 'Demo Visa',
    cardNumber: '4242 4242 4242 4242',
    expiry: '12/29',
    cvv: '424',
    holderName: 'Cabdi Maxamed Nuur',
  },
  mastercard: {
    brand: 'mastercard',
    label: 'Demo Mastercard',
    cardNumber: '5555 5555 5555 4444',
    expiry: '10/29',
    cvv: '555',
    holderName: 'Hodan Cali Xasan',
  },
};

export function stripCardDigits(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 16);
}

export function formatCardNumber(raw: string): string {
  const digits = stripCardDigits(raw);
  const groups = digits.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '';
}

export function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function formatCvvInput(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 3);
}

/**
 * Detects Visa (starts with 4) or Mastercard (51-55 or 2221-2720).
 */
export function detectCardBrand(rawNumber: string): CardBrand | null {
  const digits = stripCardDigits(rawNumber);
  if (!digits) return null;
  if (digits.startsWith('4')) return 'visa';

  if (digits.length >= 2) {
    const first2 = Number(digits.slice(0, 2));
    if (first2 >= 51 && first2 <= 55) return 'mastercard';
  }
  if (digits.length >= 4) {
    const first4 = Number(digits.slice(0, 4));
    if (first4 >= 2221 && first4 <= 2720) return 'mastercard';
  }
  return null;
}

export function getCardBrandLabel(brand: CardBrand): 'Visa Card' | 'Mastercard' {
  return brand === 'visa' ? 'Visa Card' : 'Mastercard';
}

export function passesLuhnCheck(rawNumber: string): boolean {
  const digits = stripCardDigits(rawNumber);
  if (digits.length !== 16) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function parseCardExpiry(
  rawExpiry: string,
  now: Date = new Date()
): { valid: boolean; month?: number; year?: number; error?: string } {
  const match = rawExpiry.trim().match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!match) {
    return {
      valid: false,
      error: 'Geli taariikhda dhicitaanka qaabka MM/YY / Enter expiry as MM/YY.',
    };
  }
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const nowYear = now.getFullYear();
  const nowMonth = now.getMonth() + 1;

  if (year < nowYear || (year === nowYear && month < nowMonth)) {
    return {
      valid: false,
      error: 'Kaadhkani wuu dhacay / This card has expired.',
    };
  }
  return { valid: true, month, year };
}

export function maskCardNumber(last4: string): string {
  const clean = last4.replace(/\D/g, '').slice(-4).padStart(4, '0');
  return `•••• •••• •••• ${clean}`;
}

export function buildMaskedPreviewDigits(rawNumber: string, maskMiddle = true): string {
  const digits = stripCardDigits(rawNumber);
  if (!digits) return '•••• •••• •••• ••••';
  const padded = digits.padEnd(16, '•');
  const groups = [
    padded.slice(0, 4),
    maskMiddle ? padded.slice(4, 8).replace(/\d/g, '•') : padded.slice(4, 8),
    maskMiddle ? padded.slice(8, 12).replace(/\d/g, '•') : padded.slice(8, 12),
    padded.slice(12, 16),
  ];
  return groups.join(' ');
}

export function buildCardTxId(
  brand: CardBrand,
  division: DivisionConfig,
  last4: string,
  amountUsd: number
): string {
  const prefix = brand === 'visa' ? 'VISA' : 'MC';
  const divCode = division.numberLabel.padStart(2, '0');
  const cleanLast4 = last4.replace(/\D/g, '').slice(-4).padStart(4, '0');
  const hash = Math.floor(10000 + (Math.round(amountUsd * 100) * 73 + Number(cleanLast4) * 19) % 89999);
  return `${prefix}-${divCode}-${cleanLast4}-${hash}`;
}

export interface CardValidationInput {
  holderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amountUsd: number;
  expectedBrand?: CardBrand | 'auto';
  now?: Date;
}

export interface CardValidationResult {
  valid: boolean;
  error?: string;
  brand?: CardBrand;
  last4?: string;
}

export function validateCardPaymentInput(input: CardValidationInput): CardValidationResult {
  if (!input.holderName.trim() || input.holderName.trim().length < 2) {
    return {
      valid: false,
      error: 'Fadlan geli magaca kaadhka ku qoran / Please enter the cardholder name.',
    };
  }

  const digits = stripCardDigits(input.cardNumber);
  if (digits.length !== 16) {
    return {
      valid: false,
      error: 'Lambarka kaadhku waa inuu noqdaa 16 lambar / Card number must be 16 digits.',
    };
  }

  const detected = detectCardBrand(digits);
  if (!detected) {
    return {
      valid: false,
      error: 'Kaliya Visa (4...) iyo Mastercard (51–55 / 2221–2720) ayaa la aqbalayaa.',
    };
  }

  if (input.expectedBrand && input.expectedBrand !== 'auto' && detected !== input.expectedBrand) {
    return {
      valid: false,
      error:
        input.expectedBrand === 'visa'
          ? 'Lambarkani ma aha Visa Card (waa inuu ka bilowdaa 4).'
          : 'Lambarkani ma aha Mastercard (waa inuu ka bilowdaa 51–55 ama 2221–2720).',
    };
  }

  if (!passesLuhnCheck(digits)) {
    return {
      valid: false,
      error: 'Lambarka kaadhku ma saxna (hubi lambarada) / Invalid card number checksum.',
    };
  }

  const expResult = parseCardExpiry(input.expiry, input.now);
  if (!expResult.valid) {
    return { valid: false, error: expResult.error };
  }

  if (!/^\d{3}$/.test(input.cvv.trim())) {
    return {
      valid: false,
      error: 'Koodhka CVV waa inuu noqdaa 3 lambar / CVV must be 3 digits.',
    };
  }

  if (!Number.isFinite(input.amountUsd) || input.amountUsd <= 0) {
    return {
      valid: false,
      error: 'Fadlan geli lacag ka badan $0 / Amount must be greater than $0.',
    };
  }

  return {
    valid: true,
    brand: detected,
    last4: digits.slice(-4),
  };
}
