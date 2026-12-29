export type LanguageCode = 'so' | 'en' | 'ar' | 'tr';

export type DivisionId =
  | 'hajj-umrah'
  | 'cargo'
  | 'booking-hotel'
  | 'real-estate'
  | 'car-sale-rental'
  | 'travel-scholarship-health'
  | 'showroom-marketing';

export type WorkspaceTab =
  | 'storefront'
  | 'request'
  | 'records'
  | 'account'
  | 'ads';

export type MainSection =
  | 'home'
  | 'divisions'
  | 'turkey'
  | 'countries'
  | 'marhaba'
  | 'radar'
  | 'advertising'
  | 'cards'
  | 'accounts'
  | 'global-setup';

export type PaymentMethod =
  | 'Zaad'
  | 'eDahab'
  | 'WaafiPay'
  | 'Merchant Scan'
  | 'Visa Card'
  | 'Mastercard'
  | 'Card'
  | 'Bank Transfer'
  | 'Cash';

export type PaymentStatus = 'paid' | 'partial' | 'pending' | 'refunded';

export type RecordStatus = 'confirmed' | 'pending' | 'completed' | 'cancelled';

export interface DivisionCatalogItem {
  id: string;
  title: string;
  titleSo: string;
  subtitle: string;
  location: string;
  city?: string;
  priceUsd: number;
  unitLabel: string;
  unitLabelSo: string;
  durationHintDays: number;
  highlights: string[];
  imageUrl?: string;
  isCustom?: boolean;
}

export interface DivisionFieldSpec {
  key: string;
  labelEn: string;
  labelSo: string;
  type: 'text' | 'number' | 'select';
  placeholder?: string;
  options?: string[];
  required?: boolean;
}

export interface DivisionConfig {
  id: DivisionId;
  numberLabel: string;
  nameEn: string;
  nameSo: string;
  taglineEn: string;
  taglineSo: string;
  accentHex: string;
  accentBgClass: string;
  accentTextClass: string;
  accentBorderClass: string;
  softBgClass: string;
  heroScrimClass: string;
  hoverBorderClass: string;
  activeRingClass: string;
  focusBorderClass: string;
  lightAccentTextClass: string;
  accentDotClass: string;
  heroImageUrl?: string;
  accountCode: string;
  catalog: DivisionCatalogItem[];
  customFields: DivisionFieldSpec[];
}

export interface PromoPost {
  id: string;
  divisionId: DivisionId;
  title: string;
  subtitle: string;
  offerHighlight: string;
  ctaLabel: string;
  imageUrl: string;
  themeVariant:
    | 'coastal-teal'
    | 'sand-gold'
    | 'midnight-slate'
    | 'emerald-haram'
    | 'sunset-amber'
    | 'royal-blue'
    | 'freight-indigo'
    | 'aviation-cyan'
    | 'diplomatic-violet'
    | 'obsidian-gold';
  validUntil: string;
  published: boolean;
  createdAt: string;
}

export interface BookingRequest {
  id: string;
  referenceCode: string;
  divisionId: DivisionId;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  originCountry: string;
  originCity: string;
  destinationCountry: string;
  destinationCity: string;
  serviceItem: string;
  bookedStartAt: string;
  expiresAt: string;
  customDetails: Record<string, string>;
  amountUsd: number;
  paidUsd: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  recordStatus: RecordStatus;
  merchantTxId?: string;
  cardBrand?: 'visa' | 'mastercard';
  cardLast4?: string;
  notes: string;
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  divisionId: DivisionId;
  type: 'income' | 'expense';
  category: string;
  description: string;
  amountUsd: number;
  paymentMethod: PaymentMethod;
  bookingRef?: string;
  merchantTxId?: string;
  cardBrand?: 'visa' | 'mastercard';
  cardLast4?: string;
  date: string;
}

export type BoardBasis =
  | 'Ultra All Inclusive'
  | 'All Inclusive'
  | 'Half Board'
  | 'Bed & Breakfast';

export interface TurkeyResort {
  id: string;
  name: string;
  region: 'Turkish Riviera' | 'Aegean Coast' | 'Istanbul & Cappadocia';
  subRegion: string;
  stars: 3 | 4 | 5;
  guestScore: number;
  reviewCount: number;
  boardBasis: BoardBasis;
  durationNights: number;
  pricePerPersonUsd: number;
  originalPriceUsd: number;
  distanceToBeachMeters: number;
  departureHub: string;
  facilities: string[];
  highlightTag: string;
  summary: string;
  imageUrl: string;
  isCustom?: boolean;
}

export interface TurkeyFilterState {
  region: string;
  boardBasis: string;
  minStars: number;
  minScore: number;
  maxPriceUsd: number;
  durationGroup: 'all' | 'short' | 'week' | 'extended';
  searchQuery: string;
  sortBy: 'recommended' | 'price_asc' | 'price_desc' | 'rating_desc';
}

export interface WorldCountry {
  code: string;
  name: string;
  continent: 'Africa' | 'Middle East' | 'Europe' | 'Asia' | 'Americas' | 'Oceania';
  featuredHub?: string;
  isPrimary?: boolean;
  visaSummary: string;
  flightTimeFromHga: string;
  isCustom?: boolean;
}

export interface TimeWindowStatus {
  state: 'upcoming' | 'active' | 'expiring_soon' | 'expired';
  remainingLabelEn: string;
  remainingLabelSo: string;
  percentElapsed: number;
  durationDays: number;
}

export interface DivisionAccountSummary {
  divisionId: DivisionId;
  bookingTotalUsd: number;
  collectedFromBookingsUsd: number;
  outstandingReceivablesUsd: number;
  manualIncomeUsd: number;
  totalRevenueUsd: number;
  totalExpensesUsd: number;
  netBalanceUsd: number;
  bookingCount: number;
  paidCount: number;
  activeTimeCount: number;
  expiringSoonCount: number;
  expiredCount: number;
}
