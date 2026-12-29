import type { DivisionConfig, LanguageCode } from '../types/agency';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'TRY' | 'SAR' | 'AED';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateFromUsd: number;
  decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', rateFromUsd: 1, decimals: 0 },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', rateFromUsd: 0.92, decimals: 0 },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', rateFromUsd: 0.79, decimals: 0 },
  TRY: { code: 'TRY', symbol: '₺', label: 'TRY (₺)', rateFromUsd: 35.4, decimals: 0 },
  SAR: { code: 'SAR', symbol: 'SAR ', label: 'SAR (﷼)', rateFromUsd: 3.75, decimals: 0 },
  AED: { code: 'AED', symbol: 'AED ', label: 'AED (د.إ)', rateFromUsd: 3.67, decimals: 0 },
};

export const CURRENCY_LIST: CurrencyMeta[] = [
  CURRENCIES.USD,
  CURRENCIES.EUR,
  CURRENCIES.GBP,
  CURRENCIES.TRY,
  CURRENCIES.SAR,
  CURRENCIES.AED,
];

export const LANGUAGE_OPTIONS: Array<{
  code: LanguageCode;
  short: string;
  nativeLabel: string;
  hreflang: string;
  dir: 'ltr' | 'rtl';
}> = [
  { code: 'so', short: 'SO', nativeLabel: 'Af-Soomaali', hreflang: 'so', dir: 'ltr' },
  { code: 'en', short: 'EN', nativeLabel: 'English', hreflang: 'en', dir: 'ltr' },
  { code: 'ar', short: 'AR', nativeLabel: 'العربية', hreflang: 'ar', dir: 'rtl' },
  { code: 'tr', short: 'TR', nativeLabel: 'Türkçe', hreflang: 'tr', dir: 'ltr' },
];

export function convertUsdToCurrency(amountUsd: number, currency: CurrencyCode): number {
  const meta = CURRENCIES[currency] ?? CURRENCIES.USD;
  return amountUsd * meta.rateFromUsd;
}

export function formatCurrency(amountUsd: number, currency: CurrencyCode = 'USD'): string {
  const meta = CURRENCIES[currency] ?? CURRENCIES.USD;
  const converted = convertUsdToCurrency(amountUsd, currency);
  const abs = Math.abs(converted);
  const hasFraction = currency === 'USD' && Math.abs(abs - Math.round(abs)) > 0.009;
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  });
  return converted < 0 ? `-${meta.symbol}${formatted}` : `${meta.symbol}${formatted}`;
}

export function pickLang(
  lang: LanguageCode,
  copy: { so: string; en: string; ar?: string; tr?: string }
): string {
  if (lang === 'so') return copy.so;
  if (lang === 'ar') return copy.ar ?? copy.en;
  if (lang === 'tr') return copy.tr ?? copy.en;
  return copy.en;
}

export function getDivisionDisplayName(div: DivisionConfig, lang: LanguageCode): string {
  if (lang === 'so') return div.nameSo;
  if (lang === 'ar') {
    const arMap: Record<string, string> = {
      'hajj-umrah': 'الحج والعمرة',
      cargo: 'الشحن الاستيراد والتصدير',
      'booking-hotel': 'حجوزات الفنادق',
      'real-estate': 'العقارات (بيع وتأجير)',
      'car-sale-rental': 'بيع وتأجير السيارات',
      'travel-scholarship-health': 'التذاكر والتأشيرات والمنح والسياحة والصحة',
      'showroom-marketing': 'تسويق المعارض (بيع وتأجير)',
    };
    return arMap[div.id] ?? div.nameEn;
  }
  if (lang === 'tr') {
    const trMap: Record<string, string> = {
      'hajj-umrah': 'Hac ve Umre',
      cargo: 'Kargo İthalat ve İhracat',
      'booking-hotel': 'Otel Rezervasyonu',
      'real-estate': 'Emlak Satış ve Kiralama',
      'car-sale-rental': 'Araç Satış ve Kiralama',
      'travel-scholarship-health': 'Bilet, Vize, Burs, Turizm ve Sağlık',
      'showroom-marketing': 'Fuar ve Showroom Pazarlama (Satış/Kira)',
    };
    return trMap[div.id] ?? div.nameEn;
  }
  return div.nameEn;
}
