import { CURRENCIES, type CurrencyCode } from './international';

export type CalcEvalResult =
  | { ok: true; value: number; formatted: string }
  | { ok: false; error: string };

/**
 * Normalizes display symbols (×, ÷, −) into ASCII operators and strips whitespace.
 */
export function normalizeExpression(raw: string): string {
  return raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '')
    .replace(/\s+/g, '');
}

/**
 * Safe recursive-descent arithmetic evaluator (no eval / new Function).
 * Supports +, -, *, /, %, parentheses, decimals, and unary plus/minus.
 */
export function evaluateExpression(raw: string): CalcEvalResult {
  const expr = normalizeExpression(raw);
  if (!expr) {
    return { ok: true, value: 0, formatted: '0' };
  }

  let index = 0;

  const peek = (): string => expr[index] ?? '';
  const consume = (): string => expr[index++] ?? '';

  const parseNumber = (): number | null => {
    const start = index;
    let seenDot = false;
    while (index < expr.length) {
      const ch = expr[index];
      if (ch >= '0' && ch <= '9') {
        index++;
      } else if (ch === '.' && !seenDot) {
        seenDot = true;
        index++;
      } else {
        break;
      }
    }
    if (index === start) return null;
    const token = expr.slice(start, index);
    if (token === '.') return null;
    const num = Number(token);
    return Number.isFinite(num) ? num : null;
  };

  let divByZero = false;

  const parseFactor = (): number | null => {
    if (peek() === '+') {
      consume();
      return parseFactor();
    }
    if (peek() === '-') {
      consume();
      const inner = parseFactor();
      return inner === null ? null : -inner;
    }

    let val: number | null;
    if (peek() === '(') {
      consume();
      val = parseExpression();
      if (val === null || consume() !== ')') return null;
    } else {
      val = parseNumber();
    }

    if (val === null) return null;

    // Postfix percentage: e.g. 50% -> 0.5
    while (peek() === '%') {
      consume();
      val = val / 100;
    }
    return val;
  };

  const parseTerm = (): number | null => {
    let left = parseFactor();
    if (left === null) return null;

    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const right = parseFactor();
      if (right === null) return null;
      if (op === '*') {
        left = left * right;
      } else {
        if (right === 0) {
          divByZero = true;
          return null;
        }
        left = left / right;
      }
    }
    return left;
  };

  const parseExpression = (): number | null => {
    let left = parseTerm();
    if (left === null) return null;

    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const value = parseExpression();
  if (divByZero) {
    return { ok: false, error: 'Cannot divide by zero' };
  }
  if (value === null || index !== expr.length || !Number.isFinite(value)) {
    return { ok: false, error: 'Invalid expression' };
  }

  // Mitigate IEEE-754 noise such as 0.1 + 0.2 = 0.30000000000000004
  const cleaned = Math.abs(value) < 1e-12 ? 0 : Number(value.toPrecision(12));
  return { ok: true, value: cleaned, formatted: formatCalcNumber(cleaned) };
}

export function formatCalcNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const abs = Math.abs(value);
  if (abs !== 0 && (abs >= 1e12 || abs < 1e-6)) {
    return value.toExponential(4);
  }
  return value.toLocaleString('en-US', {
    maximumFractionDigits: 6,
  });
}

export function convertBetweenCurrencies(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode
): number {
  if (!Number.isFinite(amount)) return 0;
  const fromRate = CURRENCIES[from]?.rateFromUsd ?? 1;
  const toRate = CURRENCIES[to]?.rateFromUsd ?? 1;
  const usd = amount / fromRate;
  return usd * toRate;
}

export interface TripEstimateInput {
  unitPrice: number;
  quantity: number;
  days: number;
  discountPercent: number;
  feePercent: number;
  currency: CurrencyCode;
}

export interface TripEstimateOutput {
  subtotal: number;
  discountAmount: number;
  afterDiscount: number;
  feeAmount: number;
  total: number;
  totalUsd: number;
  perUnit: number;
}

export function computeTripEstimate(input: TripEstimateInput): TripEstimateOutput {
  const unitPrice = Math.max(0, Number.isFinite(input.unitPrice) ? input.unitPrice : 0);
  const quantity = Math.max(0, Number.isFinite(input.quantity) ? input.quantity : 0);
  const days = Math.max(0, Number.isFinite(input.days) ? input.days : 0);
  const discountPercent = Math.min(
    100,
    Math.max(0, Number.isFinite(input.discountPercent) ? input.discountPercent : 0)
  );
  const feePercent = Math.min(
    100,
    Math.max(0, Number.isFinite(input.feePercent) ? input.feePercent : 0)
  );

  const subtotal = unitPrice * quantity * days;
  const discountAmount = subtotal * (discountPercent / 100);
  const afterDiscount = subtotal - discountAmount;
  const feeAmount = afterDiscount * (feePercent / 100);
  const total = afterDiscount + feeAmount;
  const totalUsd = convertBetweenCurrencies(total, input.currency, 'USD');
  const perUnit = quantity > 0 ? total / quantity : 0;

  return {
    subtotal,
    discountAmount,
    afterDiscount,
    feeAmount,
    total,
    totalUsd,
    perUnit,
  };
}
