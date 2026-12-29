import type {
  BookingRequest,
  DivisionAccountSummary,
  DivisionConfig,
  DivisionId,
  LedgerEntry,
  TimeWindowStatus,
  TurkeyFilterState,
  TurkeyResort,
  WorldCountry,
} from '../types/agency';

export function computeTimeWindowStatus(
  startIso: string,
  endIso: string,
  nowMs: number = Date.now()
): TimeWindowStatus {
  const startMs = Date.parse(startIso);
  const endMs = Date.parse(endIso);

  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return {
      state: 'expired',
      remainingLabelEn: 'Invalid window',
      remainingLabelSo: 'Waqti khaldan',
      percentElapsed: 100,
      durationDays: 0,
    };
  }

  const totalMs = endMs - startMs;
  const durationDays = Math.max(1, Math.ceil(totalMs / (1000 * 60 * 60 * 24)));

  if (nowMs < startMs) {
    const diffHours = Math.ceil((startMs - nowMs) / (1000 * 60 * 60));
    const days = Math.floor(diffHours / 24);
    const hours = diffHours % 24;
    return {
      state: 'upcoming',
      remainingLabelEn: days > 0 ? `Starts in ${days}d ${hours}h` : `Starts in ${hours}h`,
      remainingLabelSo: days > 0 ? `Bilow: ${days} maalin ${hours}s` : `Bilow: ${hours} saac`,
      percentElapsed: 0,
      durationDays,
    };
  }

  if (nowMs >= endMs) {
    const overdueDays = Math.max(1, Math.floor((nowMs - endMs) / (1000 * 60 * 60 * 24)));
    return {
      state: 'expired',
      remainingLabelEn: `Expired ${overdueDays}d ago`,
      remainingLabelSo: `Dhacay ${overdueDays} maalin kahor`,
      percentElapsed: 100,
      durationDays,
    };
  }

  const elapsedMs = nowMs - startMs;
  const remainingMs = endMs - nowMs;
  const percentElapsed = Math.min(100, Math.max(0, Math.round((elapsedMs / totalMs) * 100)));
  const remainingHoursTotal = Math.ceil(remainingMs / (1000 * 60 * 60));
  const remDays = Math.floor(remainingHoursTotal / 24);
  const remHours = remainingHoursTotal % 24;

  const isExpiringSoon = remainingMs <= 48 * 60 * 60 * 1000;

  return {
    state: isExpiringSoon ? 'expiring_soon' : 'active',
    remainingLabelEn: remDays > 0 ? `${remDays}d ${remHours}h left` : `${remHours}h left`,
    remainingLabelSo: remDays > 0 ? `${remDays} maalin ${remHours}s hadhay` : `${remHours} saac hadhay`,
    percentElapsed,
    durationDays,
  };
}

export function computeDivisionAccountSummary(
  divisionId: DivisionId,
  bookings: BookingRequest[],
  ledgerEntries: LedgerEntry[],
  nowMs: number = Date.now()
): DivisionAccountSummary {
  const divBookings = bookings.filter((b) => b.divisionId === divisionId && b.recordStatus !== 'cancelled');
  const divLedger = ledgerEntries.filter((l) => l.divisionId === divisionId);

  let bookingTotalUsd = 0;
  let collectedFromBookingsUsd = 0;
  let paidCount = 0;
  let activeTimeCount = 0;
  let expiringSoonCount = 0;
  let expiredCount = 0;

  for (const b of divBookings) {
    bookingTotalUsd += b.amountUsd;
    const effectivePaid = b.paymentStatus === 'refunded' ? 0 : Math.min(b.amountUsd, b.paidUsd);
    collectedFromBookingsUsd += effectivePaid;
    if (b.paymentStatus === 'paid') {
      paidCount += 1;
    }
    const tw = computeTimeWindowStatus(b.bookedStartAt, b.expiresAt, nowMs);
    if (tw.state === 'active' || tw.state === 'upcoming') activeTimeCount += 1;
    if (tw.state === 'expiring_soon') expiringSoonCount += 1;
    if (tw.state === 'expired') expiredCount += 1;
  }

  let manualIncomeUsd = 0;
  let totalExpensesUsd = 0;

  for (const entry of divLedger) {
    if (entry.type === 'income') {
      manualIncomeUsd += entry.amountUsd;
    } else {
      totalExpensesUsd += entry.amountUsd;
    }
  }

  const outstandingReceivablesUsd = Math.max(0, bookingTotalUsd - collectedFromBookingsUsd);
  const totalRevenueUsd = collectedFromBookingsUsd + manualIncomeUsd;
  const netBalanceUsd = totalRevenueUsd - totalExpensesUsd;

  return {
    divisionId,
    bookingTotalUsd,
    collectedFromBookingsUsd,
    outstandingReceivablesUsd,
    manualIncomeUsd,
    totalRevenueUsd,
    totalExpensesUsd,
    netBalanceUsd,
    bookingCount: divBookings.length,
    paidCount,
    activeTimeCount,
    expiringSoonCount,
    expiredCount,
  };
}

export function computeAllDivisionsSummary(
  divisions: DivisionConfig[],
  bookings: BookingRequest[],
  ledgerEntries: LedgerEntry[],
  nowMs: number = Date.now()
): DivisionAccountSummary[] {
  return divisions.map((d) =>
    computeDivisionAccountSummary(d.id, bookings, ledgerEntries, nowMs)
  );
}

export function filterTurkeyResorts(
  resorts: TurkeyResort[],
  filters: TurkeyFilterState
): TurkeyResort[] {
  const q = filters.searchQuery.trim().toLowerCase();

  const filtered = resorts.filter((r) => {
    if (filters.region !== 'all' && r.region !== filters.region) return false;
    if (filters.boardBasis !== 'all' && r.boardBasis !== filters.boardBasis) return false;
    if (r.stars < filters.minStars) return false;
    if (r.guestScore < filters.minScore) return false;
    if (r.pricePerPersonUsd > filters.maxPriceUsd) return false;

    if (filters.durationGroup === 'short' && r.durationNights > 6) return false;
    if (filters.durationGroup === 'week' && (r.durationNights < 7 || r.durationNights > 9)) return false;
    if (filters.durationGroup === 'extended' && r.durationNights < 10) return false;

    if (q) {
      const hay = `${r.name} ${r.region} ${r.subRegion} ${r.boardBasis} ${r.facilities.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  if (filters.sortBy === 'price_asc') {
    sorted.sort((a, b) => a.pricePerPersonUsd - b.pricePerPersonUsd);
  } else if (filters.sortBy === 'price_desc') {
    sorted.sort((a, b) => b.pricePerPersonUsd - a.pricePerPersonUsd);
  } else if (filters.sortBy === 'rating_desc') {
    sorted.sort((a, b) => b.guestScore - a.guestScore);
  } else {
    sorted.sort((a, b) => b.guestScore * b.stars - a.guestScore * a.stars);
  }

  return sorted;
}

export function filterWorldCountries(
  countries: WorldCountry[],
  query: string,
  continent: string
): WorldCountry[] {
  const q = query.trim().toLowerCase();
  return countries.filter((c) => {
    if (continent !== 'All' && c.continent !== continent) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.continent.toLowerCase().includes(q) ||
      (c.featuredHub && c.featuredHub.toLowerCase().includes(q))
    );
  });
}

export interface BookingValidationInput {
  customerName: string;
  customerPhone: string;
  serviceItem: string;
  bookedStartAt: string;
  expiresAt: string;
  amountUsd: number;
  paidUsd: number;
}

export function validateBookingRequest(input: BookingValidationInput): string | null {
  if (!input.customerName.trim()) {
    return 'Please enter the customer full name / Fadlan geli magaca macmiilka.';
  }
  if (!input.customerPhone.trim() || input.customerPhone.trim().length < 6) {
    return 'Please enter a valid phone number / Fadlan geli lambar taleefan sax ah.';
  }
  if (!input.serviceItem.trim()) {
    return 'Please select or enter a service package / Fadlan dooro adeegga.';
  }
  const startMs = Date.parse(input.bookedStartAt);
  const endMs = Date.parse(input.expiresAt);
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return 'Please specify both start and expiration date/time / Fadlan dooro waqtiga bilowga iyo dhammaadka.';
  }
  if (endMs <= startMs) {
    return 'Expiration time must be after booking start time / Waqtiga dhammaadku waa inuu ka dambeeyaa bilowga.';
  }
  if (!Number.isFinite(input.amountUsd) || input.amountUsd <= 0) {
    return 'Total amount must be greater than $0 / Qiimaha guud waa inuu ka badnaadaa $0.';
  }
  if (!Number.isFinite(input.paidUsd) || input.paidUsd < 0 || input.paidUsd > input.amountUsd) {
    return 'Paid amount must be between $0 and total amount / Lacagta la bixiyay waa inay u dhaxaysaa $0 iyo wadarta.';
  }
  return null;
}

export function formatUsd(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-$${formatted}` : `$${formatted}`;
}
