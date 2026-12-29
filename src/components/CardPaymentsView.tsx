import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Globe,
  Lock,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DIVISIONS } from '../data/divisions';
import type {
  BookingRequest,
  DivisionConfig,
  DivisionId,
  LanguageCode,
  LedgerEntry,
} from '../types/agency';
import {
  buildCardTxId,
  DEMO_TEST_CARDS,
  detectCardBrand,
  formatCardNumber,
  formatCvvInput,
  formatExpiryInput,
  validateCardPaymentInput,
  type CardBrand,
} from '../utils/cardPayment';
import {
  formatCurrency,
  getDivisionDisplayName,
  pickLang,
  type CurrencyCode,
} from '../utils/international';
import {
  CardBrandBadge,
  LivePaymentCardPreview,
  MastercardMark,
  VisaWordmark,
} from './CardBrandLogos';

interface CardPaymentsViewProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  bookings: BookingRequest[];
  ledgerEntries: LedgerEntry[];
  onConfirmCardPayment: (params: {
    divisionId: DivisionId;
    amountUsd: number;
    cardBrand: CardBrand;
    cardLast4: string;
    cardTxId: string;
    bookingId?: string;
    referenceCode?: string;
    holderName: string;
  }) => void;
  onOpenDivisionRecords: (divisionId: DivisionId) => void;
}

interface UnifiedCardRow {
  id: string;
  divisionId: DivisionId;
  date: string;
  reference: string;
  customerOrTitle: string;
  description: string;
  methodLabel: string;
  brand?: CardBrand;
  last4?: string;
  txId?: string;
  direction: 'income' | 'expense';
  amountUsd: number;
}

function inferBrand(method: string, explicitBrand?: CardBrand): CardBrand | undefined {
  if (explicitBrand) return explicitBrand;
  const lower = method.toLowerCase();
  if (lower.includes('visa')) return 'visa';
  if (lower.includes('master')) return 'mastercard';
  return undefined;
}

export const CardPaymentsView: React.FC<CardPaymentsViewProps> = ({
  lang,
  currency,
  bookings,
  ledgerEntries,
  onConfirmCardPayment,
  onOpenDivisionRecords,
}) => {
  const [divisionId, setDivisionId] = useState<DivisionId>('hajj-umrah');
  const [selectedBookingId, setSelectedBookingId] = useState<string>('');
  const [selectedBrand, setSelectedBrand] = useState<CardBrand>('visa');
  const [amountUsd, setAmountUsd] = useState<number>(350);
  const [holderName, setHolderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [brandFilter, setBrandFilter] = useState<'all' | 'visa' | 'mastercard'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeDivision: DivisionConfig = useMemo(
    () => DIVISIONS.find((d) => d.id === divisionId) ?? DIVISIONS[0],
    [divisionId]
  );

  const unpaidBookings = useMemo(
    () => bookings.filter((b) => b.amountUsd > b.paidUsd && b.recordStatus !== 'cancelled'),
    [bookings]
  );

  const cardRows = useMemo<UnifiedCardRow[]>(() => {
    const isCardMethod = (m: string) =>
      m === 'Visa Card' || m === 'Mastercard' || m === 'Card';

    const bookingRows: UnifiedCardRow[] = bookings
      .filter((b) => isCardMethod(b.paymentMethod))
      .map((b) => ({
        id: `bk-${b.id}`,
        divisionId: b.divisionId,
        date: b.createdAt.slice(0, 10),
        reference: b.referenceCode,
        customerOrTitle: b.customerName,
        description: b.serviceItem,
        methodLabel: b.paymentMethod,
        brand: inferBrand(b.paymentMethod, b.cardBrand),
        last4: b.cardLast4,
        txId: b.merchantTxId,
        direction: 'income',
        amountUsd: b.paidUsd,
      }));

    const ledgerRows: UnifiedCardRow[] = ledgerEntries
      .filter((l) => isCardMethod(l.paymentMethod))
      .map((l) => ({
        id: `led-${l.id}`,
        divisionId: l.divisionId,
        date: l.date,
        reference: l.bookingRef || l.category,
        customerOrTitle: l.category,
        description: l.description,
        methodLabel: l.paymentMethod,
        brand: inferBrand(l.paymentMethod, l.cardBrand),
        last4: l.cardLast4,
        txId: l.merchantTxId,
        direction: l.type,
        amountUsd: l.amountUsd,
      }));

    return [...bookingRows, ...ledgerRows].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [bookings, ledgerEntries]);

  const cardStats = useMemo(() => {
    let totalVolume = 0;
    let visaVolume = 0;
    let mastercardVolume = 0;
    let visaCount = 0;
    let mastercardCount = 0;

    for (const row of cardRows) {
      if (row.direction !== 'income') continue;
      totalVolume += row.amountUsd;
      if (row.brand === 'visa') {
        visaVolume += row.amountUsd;
        visaCount += 1;
      } else if (row.brand === 'mastercard') {
        mastercardVolume += row.amountUsd;
        mastercardCount += 1;
      }
    }

    return {
      totalVolume,
      visaVolume,
      mastercardVolume,
      totalCount: cardRows.length,
      visaCount,
      mastercardCount,
    };
  }, [cardRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cardRows.filter((row) => {
      if (brandFilter === 'visa' && row.brand !== 'visa') return false;
      if (brandFilter === 'mastercard' && row.brand !== 'mastercard') return false;
      if (!q) return true;
      const div = DIVISIONS.find((d) => d.id === row.divisionId);
      const hay = [
        row.reference,
        row.customerOrTitle,
        row.description,
        row.methodLabel,
        row.last4,
        row.txId,
        div?.nameEn,
        div?.nameSo,
        div?.accountCode,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [cardRows, brandFilter, searchQuery]);

  const detectedBrand = detectCardBrand(cardNumber);
  const effectiveBrand = detectedBrand ?? selectedBrand;
  const safeAmount = Number.isFinite(amountUsd) && amountUsd > 0 ? amountUsd : 0;

  const handleLoadBooking = (booking: BookingRequest) => {
    const due = Math.max(0, booking.amountUsd - booking.paidUsd);
    setSelectedBookingId(booking.id);
    setDivisionId(booking.divisionId);
    setAmountUsd(due > 0 ? due : booking.amountUsd);
    setHolderName(booking.customerName);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const applyDemoCard = (brand: CardBrand) => {
    const demo = DEMO_TEST_CARDS[brand];
    setSelectedBrand(brand);
    if (!holderName.trim()) setHolderName(demo.holderName);
    setCardNumber(demo.cardNumber);
    setExpiry(demo.expiry);
    setCvv(demo.cvv);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCardPaymentInput({
      holderName,
      cardNumber,
      expiry,
      cvv,
      amountUsd: safeAmount,
      expectedBrand: 'auto',
    });

    if (!validation.valid || !validation.brand || !validation.last4) {
      setErrorMsg(validation.error || 'Fadlan hubi xogta kaadhka.');
      setSuccessMsg(null);
      return;
    }

    const linkedBooking = bookings.find((b) => b.id === selectedBookingId);
    const txId = buildCardTxId(validation.brand, activeDivision, validation.last4, safeAmount);

    onConfirmCardPayment({
      divisionId: activeDivision.id,
      amountUsd: safeAmount,
      cardBrand: validation.brand,
      cardLast4: validation.last4,
      cardTxId: txId,
      bookingId: linkedBooking?.id,
      referenceCode: linkedBooking?.referenceCode,
      holderName: holderName.trim(),
    });

    setSuccessMsg(
      lang === 'so'
        ? `Lacag bixinta ${validation.brand === 'visa' ? 'Visa' : 'Mastercard'} (•••• ${validation.last4}) waa la xaqiijiyay — ${txId}`
        : `${validation.brand === 'visa' ? 'Visa' : 'Mastercard'} payment (•••• ${validation.last4}) recorded — ${txId}`
    );
    setErrorMsg(null);
    setSelectedBookingId('');
    // Clear sensitive & customer inputs immediately
    setHolderName('');
    setCardNumber('');
    setExpiry('');
    setCvv('');
  };

  return (
    <section
      aria-label="Mastercard and Visa Card Payments"
      className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 space-y-6"
    >
      {/* Header Banner */}
      <div className="overflow-hidden rounded-2xl bg-[#0c1427] p-6 sm:p-8 text-white">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-md bg-white px-2.5 py-1">
                <VisaWordmark className="h-3.5" />
              </span>
              <span className="inline-flex items-center rounded-md bg-white px-2.5 py-1 text-slate-900">
                <MastercardMark className="h-4" showLabel />
              </span>
              <span className="font-mono text-xs text-slate-300">
                3D Secure · PCI-Safe Masking
              </span>
            </div>

            <h1 className="mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
              {pickLang(lang, {
                so: 'Qaybta Lacag Bixinta — Mastercard & Visa Card',
                en: 'Mastercard & Visa Card Payment Center',
                ar: 'قسم الدفع بالبطاقات — ماستركارد وفيزا',
                tr: 'Mastercard & Visa Kart Ödeme Merkezi',
              })}
            </h1>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300">
              {pickLang(lang, {
                so: 'Ku aqbal lacagaha caalamiga ah ee Visa iyo Mastercard dhammaan 7-da qaybood ee Al Jazeera Travel. Lacag kastaa si toos ah ayay ugu dhacaysaa xisaabta qaybta ku habboon.',
                en: 'Accept international Visa and Mastercard payments across all 7 Al Jazeera Travel divisions. Each settlement routes cleanly to its isolated division ledger with masked card references.',
                ar: 'اقبل مدفوعات فيزا وماستركارد الدولية لجميع أقسام وكالة الجزيرة السبعة مع توجيه فوري لحساب كل قسم.',
                tr: 'Al Jazeera Travel’ın 7 bölümünün tamamında uluslararası Visa ve Mastercard ödemelerini kabul edin.',
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <span>USD · EUR · GBP · TRY · SAR · AED</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>
                {lang === 'so' ? 'Last-4 Only · No CVV Stored' : 'Last-4 Only · No CVV Stored'}
              </span>
            </div>
          </div>
        </div>

        {/* 4-KPI Card Summary Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 border-t border-slate-800 pt-5">
          <div>
            <p className="text-[11px] text-slate-400">
              {lang === 'so' ? 'Wadarta Lacagta Kaadhka' : 'Total Card Revenue'}
            </p>
            <p className="mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums text-white">
              {formatCurrency(cardStats.totalVolume, currency)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
              {cardStats.totalCount} {lang === 'so' ? 'dhaqdhaqaaq' : 'records'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Visa Card</p>
            <p className="mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums text-sky-300">
              {formatCurrency(cardStats.visaVolume, currency)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
              {cardStats.visaCount} {lang === 'so' ? 'lacag bixin' : 'payments'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Mastercard</p>
            <p className="mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums text-amber-300">
              {formatCurrency(cardStats.mastercardVolume, currency)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
              {cardStats.mastercardCount} {lang === 'so' ? 'lacag bixin' : 'payments'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">
              {lang === 'so' ? 'Codsiyada Hadhsan' : 'Unpaid Bookings Ready'}
            </p>
            <p className="mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums text-emerald-300">
              {unpaidBookings.length}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {lang === 'so' ? 'Ku bixi kaadh toos ah' : 'Ready for card checkout'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Split: Card Checkout Desk + Live Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Checkout Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {pickLang(lang, {
                  so: 'Xarunta Lacag Bixinta Kaadhka',
                  en: 'Process Visa or Mastercard Payment',
                  ar: 'إتمام الدفع بالبطاقة',
                  tr: 'Visa veya Mastercard Ödeme İşlemi',
                })}
              </h2>
              <p className="text-xs text-slate-500">
                {pickLang(lang, {
                  so: 'Dooro qaybta, nooca kaadhka, oo geli xogta si degdeg ah loogu kaydiyo xisaabta.',
                  en: 'Select a division or unpaid booking, pick your card network, and verify settlement.',
                  ar: 'اختر القسم أو الحجز غير المدفوع ثم أدخل بيانات البطاقة.',
                  tr: 'Bir bölüm veya ödenmemiş talep seçin ve kart bilgilerini girin.',
                })}
              </p>
            </div>
            <CreditCard className="mt-1 h-5 w-5 text-blue-800 shrink-0" aria-hidden="true" />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Card Brand Selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedBrand('visa')}
              aria-pressed={effectiveBrand === 'visa'}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 sm:px-4 py-3 text-left transition-colors ${
                effectiveBrand === 'visa'
                  ? 'border-blue-700 bg-blue-50/70 ring-1 ring-blue-700'
                  : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 whitespace-nowrap">Visa Card</p>
                <p className="text-[11px] text-slate-500 whitespace-nowrap">
                  <span className="hidden sm:inline">Debit · Credit · </span>4xxx
                </p>
              </div>
              <VisaWordmark className="h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setSelectedBrand('mastercard')}
              aria-pressed={effectiveBrand === 'mastercard'}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 sm:px-4 py-3 text-left transition-colors ${
                effectiveBrand === 'mastercard'
                  ? 'border-slate-900 bg-amber-50/60 ring-1 ring-slate-900'
                  : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 whitespace-nowrap">Mastercard</p>
                <p className="text-[11px] text-slate-500 whitespace-nowrap">
                  <span className="hidden sm:inline">Debit · Credit · </span>51–55
                </p>
              </div>
              <MastercardMark className="h-6 shrink-0" />
            </button>
          </div>

          {/* Division & Optional Booking Link */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="card-division" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Qaybta Xisaabta *' : 'Target Division Account *'}
              </label>
              <select
                id="card-division"
                value={divisionId}
                onChange={(e) => {
                  setDivisionId(e.target.value as DivisionId);
                  setSelectedBookingId('');
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                {DIVISIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.numberLabel} · {getDivisionDisplayName(d, lang)} ({d.accountCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="card-amount" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Lacagta (USD) *' : 'Charge Amount (USD) *'}
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="card-amount"
                  type="number"
                  min={1}
                  step="0.5"
                  required
                  value={amountUsd}
                  onChange={(e) => setAmountUsd(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
                />
                {currency !== 'USD' && (
                  <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-slate-500">
                    ≈ {formatCurrency(safeAmount, currency)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {unpaidBookings.length > 0 && (
            <div>
              <label htmlFor="card-booking-link" className="block text-xs font-semibold text-slate-700">
                {lang === 'so'
                  ? 'Ku Xidh Codsi Lacag Hadhsan Leh (Ikhtiyaar)'
                  : 'Link Unpaid Booking (Optional)'}
              </label>
              <select
                id="card-booking-link"
                value={selectedBookingId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedBookingId(id);
                  const found = unpaidBookings.find((b) => b.id === id);
                  if (found) handleLoadBooking(found);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                <option value="">
                  {lang === 'so'
                    ? '— Lacag bixin toos ah (Direct Card POS) —'
                    : '— Direct Card Payment (No Booking Link) —'}
                </option>
                {unpaidBookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.referenceCode} · {b.customerName} — Due {formatCurrency(b.amountUsd - b.paidUsd, currency)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Cardholder + Number + Expiry + CVV */}
          <div className="space-y-4 border-t border-slate-100 pt-4">
            <div>
              <label htmlFor="card-holder" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Magaca Kaadhka Ku Qoran *' : 'Cardholder Name *'}
              </label>
              <input
                id="card-holder"
                type="text"
                autoComplete="cc-name"
                required
                value={holderName}
                onChange={(e) => {
                  setHolderName(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="e.g. Cabdi Maxamed Nuur"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="card-number" className="block text-xs font-semibold text-slate-700">
                  {lang === 'so' ? 'Lambarka Kaadhka (16 Lambar) *' : 'Card Number (16 digits) *'}
                </label>
                {detectedBrand && (
                  <span className="text-[11px] font-semibold text-emerald-700">
                    {detectedBrand === 'visa' ? 'Visa Card detected' : 'Mastercard detected'}
                  </span>
                )}
              </div>
              <input
                id="card-number"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                required
                maxLength={19}
                value={cardNumber}
                onChange={(e) => {
                  const formatted = formatCardNumber(e.target.value);
                  setCardNumber(formatted);
                  const detected = detectCardBrand(formatted);
                  if (detected) setSelectedBrand(detected);
                  setErrorMsg(null);
                }}
                placeholder="4242 4242 4242 4242"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-sm tabular-nums tracking-wider text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="card-expiry" className="block text-xs font-semibold text-slate-700">
                  {lang === 'so' ? 'Dhicitaanka (MM/YY) *' : 'Expiry Date (MM/YY) *'}
                </label>
                <input
                  id="card-expiry"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  maxLength={5}
                  value={expiry}
                  onChange={(e) => {
                    setExpiry(formatExpiryInput(e.target.value));
                    setErrorMsg(null);
                  }}
                  placeholder="12/29"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="card-cvv" className="block text-xs font-semibold text-slate-700">
                  CVV / CVC *
                </label>
                <input
                  id="card-cvv"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  maxLength={3}
                  value={cvv}
                  onChange={(e) => {
                    setCvv(formatCvvInput(e.target.value));
                    setErrorMsg(null);
                  }}
                  placeholder="•••"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyDemoCard('visa')}
                className="rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-[11px] font-semibold text-blue-900 hover:bg-blue-100"
              >
                Use Demo Visa
              </button>
              <button
                type="button"
                onClick={() => applyDemoCard('mastercard')}
                className="rounded-lg border border-amber-300 bg-amber-50/70 px-3 py-1.5 text-[11px] font-semibold text-slate-900 hover:bg-amber-100"
              >
                Use Demo Mastercard
              </button>
            </div>

            <button
              type="submit"
              className={`rounded-lg px-6 py-2.5 text-xs font-semibold text-white transition-colors whitespace-nowrap ${
                effectiveBrand === 'visa'
                  ? 'bg-[#1434CB] hover:bg-blue-900'
                  : 'bg-slate-900 hover:bg-slate-800'
              }`}
            >
              {effectiveBrand === 'visa'
                ? `Pay with Visa · ${formatCurrency(safeAmount, currency)}`
                : `Pay with Mastercard · ${formatCurrency(safeAmount, currency)}`}
            </button>
          </div>
        </form>

        {/* Right: Live Preview + Security Note + Unpaid Quick Queue */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <LivePaymentCardPreview
              selectedBrand={selectedBrand}
              cardNumber={cardNumber}
              holderName={holderName}
              expiry={expiry}
              accountCode={activeDivision.accountCode}
              amountLabel={formatCurrency(safeAmount, currency)}
            />

            <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>
                  {pickLang(lang, {
                    so: 'Xogta Ammaanka & Gateway-ga',
                    en: 'Sandbox Security & Live Gateway Note',
                    ar: 'الأمان ووضع الاختبار',
                    tr: 'Güvenlik ve Canlı Ödeme Notu',
                  })}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed">
                {pickLang(lang, {
                  so: 'App-kani ma kaydiyo lambarka kaadhka ee buuxa ama CVV — kaliya nooca kaadhka (Visa/Mastercard), 4-ta lambar ee u dambeeya, iyo TX ID ayaa la diiwaangeliyaa. Si lacag dhab ah loogu jaro internet-ka, ku xidh Stripe, Paystack ama DPO Pay server-ka.',
                  en: 'This browser checkout runs in sandbox mode: full card numbers and CVV are immediately wiped and never stored. Only brand, last 4 digits, and transaction reference are saved. To process live charges, connect a server-side gateway (Stripe, Paystack, or DPO Pay).',
                  ar: 'لا يتم حفظ رقم البطاقة الكامل أو رمز CVV إطلاقًا؛ يُحفظ فقط نوع البطاقة وآخر 4 أرقام ومرجع العملية.',
                  tr: 'Tam kart numarası ve CVV asla saklanmaz; yalnızca kart markası, son 4 hane ve işlem referansı kaydedilir.',
                })}
              </p>
            </div>
          </div>

          {/* Unpaid bookings quick settle */}
          {unpaidBookings.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="border-b border-slate-100 px-5 py-3">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {lang === 'so'
                    ? 'Codsiyada Sugaya Lacag Bixin'
                    : 'Unpaid Bookings Ready for Card'}
                </h3>
              </div>
              <div className="divide-y divide-slate-100">
                {unpaidBookings.slice(0, 4).map((b) => {
                  const due = Math.max(0, b.amountUsd - b.paidUsd);
                  const div = DIVISIONS.find((d) => d.id === b.divisionId);
                  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-3 px-5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900">
                          {b.customerName}
                        </p>
                        <p className="truncate font-mono text-[10px] text-slate-500">
                          {b.referenceCode} · {div?.accountCode} ·{' '}
                          <span className="font-semibold text-amber-700 tabular-nums">
                            {formatCurrency(due, currency)} due
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleLoadBooking(b)}
                        className="shrink-0 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-900 hover:bg-blue-100 whitespace-nowrap"
                      >
                        {lang === 'so' ? 'Ku bixi' : 'Load'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Card Transactions History Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">
              {pickLang(lang, {
                so: 'Diiwaanka Lacag Bixinta Visa & Mastercard',
                en: 'Visa & Mastercard Transaction History',
                ar: 'سجل معاملات فيزا وماستركارد',
                tr: 'Visa & Mastercard İşlem Geçmişi',
              })}
              <span className="ml-2 font-mono text-xs font-semibold text-blue-800">
                ({filteredRows.length}/{cardRows.length})
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'all', label: lang === 'so' ? 'Dhammaan' : 'All Cards' },
                  { id: 'visa', label: 'Visa' },
                  { id: 'mastercard', label: 'Mastercard' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBrandFilter(tab.id)}
                  className={`rounded-md px-3 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    brandFilter === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-52">
              <Search
                className="pointer-events-none absolute left-2.5 top-1.5 h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'so' ? 'Raadi last-4, TX, magac...' : 'Search last-4, TX, name...'}
                aria-label="Search card transactions"
                className="w-full rounded-lg border border-slate-300 bg-white py-1 pl-7 pr-7 text-[11px] text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear card transaction search"
                  className="absolute right-1.5 top-1 rounded p-0.5 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            {lang === 'so'
              ? 'Wax lacag bixin kaadh ah laguma helin raadhinta.'
              : 'No Visa or Mastercard transactions match your filter.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-4 py-2.5 font-semibold">{lang === 'so' ? 'Taariikh' : 'Date'}</th>
                  <th className="px-4 py-2.5 font-semibold">{lang === 'so' ? 'Qaybta' : 'Division'}</th>
                  <th className="px-4 py-2.5 font-semibold">{lang === 'so' ? 'Macmiil / Faahfaahin' : 'Customer & Details'}</th>
                  <th className="px-4 py-2.5 font-semibold">{lang === 'so' ? 'Kaadhka' : 'Card'}</th>
                  <th className="px-4 py-2.5 font-semibold">TX Ref</th>
                  <th className="px-4 py-2.5 text-right font-semibold">{lang === 'so' ? 'Lacagta' : 'Amount'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.map((row) => {
                  const div = DIVISIONS.find((d) => d.id === row.divisionId);
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-slate-500 whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenDivisionRecords(row.divisionId)}
                          className={`font-mono text-[11px] font-semibold hover:underline ${div?.accentTextClass ?? 'text-slate-700'}`}
                        >
                          {div?.accountCode ?? row.divisionId}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{row.customerOrTitle}</p>
                        <p className="text-[11px] text-slate-500">{row.description}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {row.brand ? (
                          <CardBrandBadge brand={row.brand} last4={row.last4} />
                        ) : (
                          <span className="text-[11px] text-slate-600">{row.methodLabel}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                        {row.txId || row.reference}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                          row.direction === 'income' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {row.direction === 'income' ? '+' : '-'}
                        {formatCurrency(row.amountUsd, currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
