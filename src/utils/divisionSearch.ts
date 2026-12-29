import type {
  BookingRequest,
  DivisionCatalogItem,
  DivisionConfig,
  LedgerEntry,
  PromoPost,
} from '../types/agency';
import { computeTimeWindowStatus } from './agencyLogic';

export type CatalogSortOrder = 'featured' | 'price-asc' | 'price-desc';
export type PromoStatusFilter = 'all' | 'published' | 'draft';
export type RecordValidityFilter = 'all' | 'active' | 'expiring_soon' | 'expired' | 'unpaid';
export type LedgerTypeFilter = 'all' | 'income' | 'expense';

export function normalizeSearchQuery(query?: string): string {
  return (query ?? '').trim().toLowerCase();
}

export function matchesSearchTerms(
  fields: Array<string | number | undefined | null>,
  query?: string
): boolean {
  const q = normalizeSearchQuery(query);
  if (!q) return true;
  const tokens = q.split(/\s+/).filter(Boolean);
  const haystack = fields
    .filter((f) => f !== undefined && f !== null && String(f).trim() !== '')
    .map((f) => String(f).toLowerCase())
    .join(' ');
  return tokens.every((token) => haystack.includes(token));
}

export function filterDivisions(
  divisions: DivisionConfig[],
  query: string,
  extraSearchText?: (division: DivisionConfig) => Array<string | undefined>
): DivisionConfig[] {
  const q = normalizeSearchQuery(query);
  if (!q) return divisions;
  return divisions.filter((div) =>
    matchesSearchTerms(
      [
        div.id,
        div.numberLabel,
        div.nameEn,
        div.nameSo,
        div.taglineEn,
        div.taglineSo,
        div.accountCode,
        ...div.catalog.flatMap((c) => [c.title, c.titleSo, c.subtitle, c.location, ...c.highlights]),
        ...(extraSearchText ? extraSearchText(div) : []),
      ],
      q
    )
  );
}

export interface CatalogCityCount {
  city: string;
  count: number;
}

export function extractCatalogCities(items: DivisionCatalogItem[]): CatalogCityCount[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const city = item.city?.trim();
    if (!city) continue;
    counts.set(city, (counts.get(city) ?? 0) + 1);
  }
  return Array.from(counts.entries()).map(([city, count]) => ({ city, count }));
}

export function filterDivisionCatalog(
  items: DivisionCatalogItem[],
  query: string,
  sort: CatalogSortOrder = 'featured',
  cityFilter: string = 'all'
): DivisionCatalogItem[] {
  const filtered = items.filter((item) => {
    if (cityFilter !== 'all' && item.city !== cityFilter) {
      return false;
    }
    return matchesSearchTerms(
      [
        item.title,
        item.titleSo,
        item.subtitle,
        item.location,
        item.city,
        item.unitLabel,
        item.unitLabelSo,
        item.priceUsd,
        ...item.highlights,
      ],
      query
    );
  });

  if (sort === 'price-asc') {
    return [...filtered].sort((a, b) => a.priceUsd - b.priceUsd);
  }
  if (sort === 'price-desc') {
    return [...filtered].sort((a, b) => b.priceUsd - a.priceUsd);
  }
  return filtered;
}

export function filterDivisionPromos(
  posts: PromoPost[],
  query: string,
  status: PromoStatusFilter = 'all'
): PromoPost[] {
  return posts.filter((post) => {
    if (status === 'published' && !post.published) return false;
    if (status === 'draft' && post.published) return false;
    return matchesSearchTerms(
      [post.title, post.subtitle, post.offerHighlight, post.ctaLabel, post.validUntil],
      query
    );
  });
}

export function filterDivisionBookings(
  bookings: BookingRequest[],
  query: string,
  validityFilter: RecordValidityFilter = 'all',
  nowMs?: number
): BookingRequest[] {
  return bookings.filter((b) => {
    const tw = computeTimeWindowStatus(b.bookedStartAt, b.expiresAt, nowMs);
    if (validityFilter === 'active' && tw.state !== 'active' && tw.state !== 'upcoming') {
      return false;
    }
    if (validityFilter === 'expiring_soon' && tw.state !== 'expiring_soon') return false;
    if (validityFilter === 'expired' && tw.state !== 'expired') return false;
    if (validityFilter === 'unpaid' && b.paymentStatus === 'paid') return false;

    return matchesSearchTerms(
      [
        b.referenceCode,
        b.customerName,
        b.customerPhone,
        b.serviceItem,
        b.originCity,
        b.destinationCity,
        b.destinationCountry,
        b.paymentMethod,
        b.paymentStatus,
        b.merchantTxId,
        b.cardBrand,
        b.cardLast4,
        b.notes,
        ...Object.values(b.customDetails ?? {}),
      ],
      query
    );
  });
}

export function filterDivisionLedger(
  entries: LedgerEntry[],
  query: string,
  typeFilter: LedgerTypeFilter = 'all'
): LedgerEntry[] {
  return entries.filter((entry) => {
    if (typeFilter !== 'all' && entry.type !== typeFilter) return false;
    return matchesSearchTerms(
      [
        entry.date,
        entry.type,
        entry.category,
        entry.description,
        entry.paymentMethod,
        entry.bookingRef,
        entry.merchantTxId,
        entry.cardBrand,
        entry.cardLast4,
        entry.amountUsd,
      ],
      query
    );
  });
}
