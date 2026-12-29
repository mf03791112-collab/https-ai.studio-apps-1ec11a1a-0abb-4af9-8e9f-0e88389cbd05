import React, { useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, CreditCard, QrCode, ScanLine } from 'lucide-react';
import { SOMALIA_SOMALILAND_HUBS, WORLD_COUNTRIES } from '../data/worldCountries';
import type {
  BookingRequest,
  DivisionConfig,
  LanguageCode,
  PaymentMethod,
} from '../types/agency';
import { computeTimeWindowStatus, formatUsd, validateBookingRequest } from '../utils/agencyLogic';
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
  buildMerchantQrPayload,
  getDivisionMerchantProfile,
  parseMerchantScanPayload,
} from '../utils/merchantScan';
import { MastercardMark, VisaWordmark } from './CardBrandLogos';
import { MerchantQrSvg } from './MerchantQrSvg';

export interface PrefillRequestDraft {
  serviceItem?: string;
  amountUsd?: number;
  destinationCountry?: string;
  destinationCity?: string;
  durationDays?: number;
  notes?: string;
}

interface BookingRequestFormProps {
  division: DivisionConfig;
  lang: LanguageCode;
  prefill?: PrefillRequestDraft | null;
  onCreateBooking: (booking: BookingRequest) => void;
  onGoToRecords: () => void;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  'Zaad',
  'eDahab',
  'WaafiPay',
  'Merchant Scan',
  'Visa Card',
  'Mastercard',
  'Bank Transfer',
  'Cash',
];

function toInputDateTime(offsetDays: number): string {
  const ms = Date.now() + offsetDays * 24 * 60 * 60 * 1000;
  return new Date(ms).toISOString().slice(0, 16);
}

export const BookingRequestForm: React.FC<BookingRequestFormProps> = ({
  division,
  lang,
  prefill,
  onCreateBooking,
  onGoToRecords,
}) => {
  const defaultCatalog = division.catalog[0];

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [originCountry, setOriginCountry] = useState('Somalia (Somaliland Hub)');
  const [originCity, setOriginCity] = useState<string>(SOMALIA_SOMALILAND_HUBS[0]);
  const [destinationCountry, setDestinationCountry] = useState(
    prefill?.destinationCountry || (division.id === 'travel-scholarship-health' ? 'Turkey' : 'Somalia (Somaliland Hub)')
  );
  const [destinationCity, setDestinationCity] = useState(
    prefill?.destinationCity || (division.id === 'travel-scholarship-health' ? 'Antalya' : 'Berbera (Somaliland)')
  );
  const [serviceItem, setServiceItem] = useState(
    prefill?.serviceItem || defaultCatalog?.title || ''
  );
  const [bookedStartAt, setBookedStartAt] = useState(toInputDateTime(0));
  const [expiresAt, setExpiresAt] = useState(
    toInputDateTime(prefill?.durationDays || defaultCatalog?.durationHintDays || 7)
  );
  const [amountUsd, setAmountUsd] = useState<number>(
    prefill?.amountUsd || defaultCatalog?.priceUsd || 250
  );
  const [paidUsd, setPaidUsd] = useState<number>(
    prefill?.amountUsd || defaultCatalog?.priceUsd || 250
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Zaad');
  const [merchantTxId, setMerchantTxId] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [notes, setNotes] = useState(prefill?.notes || '');
  const [customDetails, setCustomDetails] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdRef, setCreatedRef] = useState<string | null>(null);

  useEffect(() => {
    const nextItem = prefill?.serviceItem || division.catalog[0]?.title || '';
    const nextPrice = prefill?.amountUsd || division.catalog[0]?.priceUsd || 250;
    const nextDays = prefill?.durationDays || division.catalog[0]?.durationHintDays || 7;

    setServiceItem(nextItem);
    setAmountUsd(nextPrice);
    setPaidUsd(nextPrice);
    setBookedStartAt(toInputDateTime(0));
    setExpiresAt(toInputDateTime(nextDays));
    if (prefill?.destinationCountry) setDestinationCountry(prefill.destinationCountry);
    if (prefill?.destinationCity) setDestinationCity(prefill.destinationCity);
    if (prefill?.notes) setNotes(prefill.notes);

    const defaults: Record<string, string> = {};
    for (const f of division.customFields) {
      defaults[f.key] = f.options?.[0] ?? '';
    }
    setCustomDetails(defaults);
    setMerchantTxId('');
    setCardHolder('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setErrorMsg(null);
    setCreatedRef(null);
  }, [division, prefill]);

  const timeWindow = computeTimeWindowStatus(bookedStartAt, expiresAt);

  const applyDurationPreset = (days: number) => {
    const startMs = Date.parse(bookedStartAt);
    const base = Number.isNaN(startMs) ? Date.now() : startMs;
    setExpiresAt(new Date(base + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 16));
  };

  const handleServiceSelect = (title: string) => {
    setServiceItem(title);
    const match = division.catalog.find((c) => c.title === title);
    if (match) {
      setAmountUsd(match.priceUsd);
      setPaidUsd(match.priceUsd);
      applyDurationPreset(match.durationHintDays);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateBookingRequest({
      customerName,
      customerPhone,
      serviceItem,
      bookedStartAt,
      expiresAt,
      amountUsd,
      paidUsd,
    });

    if (err) {
      setErrorMsg(err);
      return;
    }

    const isCardMethod = paymentMethod === 'Visa Card' || paymentMethod === 'Mastercard';
    let cardBrand: CardBrand | undefined;
    let cardLast4: string | undefined;
    let resolvedTxId: string | undefined =
      paymentMethod === 'Merchant Scan' && merchantTxId.trim()
        ? merchantTxId.trim()
        : undefined;

    if (isCardMethod && Number(paidUsd) > 0) {
      const expectedBrand: CardBrand = paymentMethod === 'Visa Card' ? 'visa' : 'mastercard';
      const cardValidation = validateCardPaymentInput({
        holderName: cardHolder || customerName,
        cardNumber,
        expiry: cardExpiry,
        cvv: cardCvv,
        amountUsd: Number(paidUsd),
        expectedBrand,
      });
      if (!cardValidation.valid || !cardValidation.brand || !cardValidation.last4) {
        setErrorMsg(cardValidation.error || 'Fadlan hubi xogta kaadhka.');
        return;
      }
      cardBrand = cardValidation.brand;
      cardLast4 = cardValidation.last4;
      resolvedTxId = buildCardTxId(cardBrand, division, cardLast4, Number(paidUsd));
    }

    const prefix = division.accountCode.split('-')[2] || 'AJ';
    const refCode = `AJ-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

    const paymentStatus =
      paidUsd >= amountUsd ? 'paid' : paidUsd > 0 ? 'partial' : 'pending';

    const newBooking: BookingRequest = {
      id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      referenceCode: refCode,
      divisionId: division.id,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      originCountry,
      originCity: originCity.trim() || 'Hargeisa (Somaliland)',
      destinationCountry,
      destinationCity: destinationCity.trim() || destinationCountry,
      serviceItem: serviceItem.trim(),
      bookedStartAt,
      expiresAt,
      customDetails,
      amountUsd: Number(amountUsd),
      paidUsd: Number(paidUsd),
      paymentMethod,
      merchantTxId: resolvedTxId,
      cardBrand,
      cardLast4,
      paymentStatus,
      recordStatus: 'confirmed',
      notes: notes.trim(),
      createdAt: new Date().toISOString().slice(0, 16),
    };

    onCreateBooking(newBooking);
    setErrorMsg(null);
    setCreatedRef(refCode);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setMerchantTxId('');
    setCardHolder('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setNotes('');
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8 space-y-6"
      >
        <div className="border-b border-slate-100 pb-4">
          <p className="font-mono text-xs font-semibold text-slate-500">
            {division.numberLabel} · {division.accountCode}
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
            {lang === 'so'
              ? `Codsiga Qofka & Qabashada Waqtiga — ${division.nameSo}`
              : `Customer Request & Time Booking — ${division.nameEn}`}
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            {lang === 'so'
              ? 'Buuxi xogta macmiilka, wakhtiga la qabsaday ilaa wakhtiga uu ku eg yahay codsigu, iyo lacag bixinta.'
              : 'Submit a customer request with exact start-to-expiration validity window and division payment tracking.'}
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
          >
            {errorMsg}
          </div>
        )}

        {createdRef && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
            <div className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'so'
                  ? `Codsigaaga waa la kaydiyay! Tixraac: ${createdRef}`
                  : `Request saved to ${division.nameEn} records and ledger! Ref: ${createdRef}`}
              </span>
            </div>
            <button
              type="button"
              onClick={onGoToRecords}
              className="font-semibold underline underline-offset-4 hover:text-emerald-950"
            >
              {lang === 'so' ? 'Eeg Kaydinta' : 'View in Saved Records'}
            </button>
          </div>
        )}

        {/* Section 1: Customer Info */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="req-name" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Magaca Buuxa *' : 'Customer Full Name *'}
            </label>
            <input
              id="req-name"
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Xasan Cabdi Maxamed"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="req-phone" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Taleefanka (Zaad / eDahab) *' : 'Phone Number *'}
            </label>
            <input
              id="req-phone"
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+252 63 4..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="req-email" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Iimaylka (Ikhtiyaar)' : 'Email (Optional)'}
            </label>
            <input
              id="req-email"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </div>
        </div>

        {/* Section 2: Origin & Destination (Somalia/Somaliland + All World Countries) */}
        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="req-origin-country" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Waddanka Laga Soo Codsanayo' : 'Origin Country'}
            </label>
            <select
              id="req-origin-country"
              value={originCountry}
              onChange={(e) => setOriginCountry(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            >
              {WORLD_COUNTRIES.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="req-origin-city" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Magaalada (Somalia / Somaliland)' : 'Origin City / Hub'}
            </label>
            <input
              id="req-origin-city"
              list="somaliland-hubs-list"
              value={originCity}
              onChange={(e) => setOriginCity(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            />
            <datalist id="somaliland-hubs-list">
              {SOMALIA_SOMALILAND_HUBS.map((h) => (
                <option key={h} value={h} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="req-dest-country" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Waddanka Loo Socdo (Caalamka)' : 'Destination Country'}
            </label>
            <select
              id="req-dest-country"
              value={destinationCountry}
              onChange={(e) => setDestinationCountry(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            >
              {WORLD_COUNTRIES.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="req-dest-city" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Magaalada Loo Socdo' : 'Destination City'}
            </label>
            <input
              id="req-dest-city"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Antalya / Dubai / Berbera"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </div>
        </div>

        {/* Section 3: Division-Specific Service & Custom Fields */}
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <div>
            <label htmlFor="req-service-item" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Adeegga / Xirmada La Doortay *' : 'Selected Package / Service *'}
            </label>
            <select
              id="req-service-item"
              value={
                division.catalog.some((c) => c.title === serviceItem)
                  ? serviceItem
                  : '__custom__'
              }
              onChange={(e) => {
                if (e.target.value !== '__custom__') {
                  handleServiceSelect(e.target.value);
                }
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            >
              {division.catalog.map((c) => (
                <option key={c.id} value={c.title}>
                  {lang === 'so' ? c.titleSo : c.title} ({formatUsd(c.priceUsd)})
                </option>
              ))}
              {!division.catalog.some((c) => c.title === serviceItem) && (
                <option value="__custom__">{serviceItem}</option>
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {division.customFields.map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={`custom-${field.key}`}
                  className="block text-xs font-semibold text-slate-700"
                >
                  {lang === 'so' ? field.labelSo : field.labelEn}
                </label>
                {field.type === 'select' && field.options ? (
                  <select
                    id={`custom-${field.key}`}
                    value={customDetails[field.key] ?? field.options[0]}
                    onChange={(e) =>
                      setCustomDetails((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`custom-${field.key}`}
                    type={field.type}
                    value={customDetails[field.key] ?? ''}
                    onChange={(e) =>
                      setCustomDetails((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    placeholder={field.placeholder}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Start Time to Expiration Time Window */}
        <div className="space-y-3 border-t border-slate-100 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <CalendarClock className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>
                {lang === 'so'
                  ? 'Qabashada Waqtiga: Bilowga ilaa Dhammaadka Codsiga'
                  : 'Booking Time Window: Start Date/Time to Expiration'}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '+1 Day', days: 1 },
                { label: '+7 Days', days: 7 },
                { label: '+14 Days', days: 14 },
                { label: '+30 Days', days: 30 },
              ].map((preset) => (
                <button
                  key={preset.days}
                  type="button"
                  onClick={() => applyDurationPreset(preset.days)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-teal-600 hover:text-teal-800"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="req-start-at" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Wakhtiga la Qabsaday (Start) *' : 'Booked Start Date & Time *'}
              </label>
              <input
                id="req-start-at"
                type="datetime-local"
                required
                value={bookedStartAt}
                onChange={(e) => setBookedStartAt(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="req-expires-at" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Wakhtiga uu Ku Eg Yahay (Expiry) *' : 'Request Expiration Date & Time *'}
              </label>
              <input
                id="req-expires-at"
                type="datetime-local"
                required
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 5: Payment (Lacag Bixinta) */}
        <div className="space-y-4 border-t border-slate-100 pt-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <CreditCard className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>
              {lang === 'so'
                ? 'Lacag Bixinta & Xisaabta Qaybta'
                : 'Payment & Division Settlement'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="req-total-usd" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Wadarta Guud (USD) *' : 'Total Amount (USD) *'}
              </label>
              <input
                id="req-total-usd"
                type="number"
                min={1}
                step="0.5"
                required
                value={amountUsd}
                onChange={(e) => setAmountUsd(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs tabular-nums text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="req-paid-usd" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Lacagta La Bixiyay Hadda (USD)' : 'Amount Paid Now (USD)'}
              </label>
              <input
                id="req-paid-usd"
                type="number"
                min={0}
                step="0.5"
                required
                value={paidUsd}
                onChange={(e) => setPaidUsd(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs tabular-nums text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="req-pay-method" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Habka Lacag Bixinta' : 'Payment Method'}
              </label>
              <select
                id="req-pay-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {paymentMethod === 'Merchant Scan' && (() => {
            const scanAmount = Number(paidUsd) > 0 ? Number(paidUsd) : Number(amountUsd) || 0;
            const profile = getDivisionMerchantProfile(division, scanAmount);
            const payload = buildMerchantQrPayload(division, scanAmount, 'NEW-REQUEST');
            return (
              <div className="flex flex-col gap-4 rounded-xl border border-teal-200 bg-teal-50/50 p-4 sm:flex-row sm:items-center">
                <div className="shrink-0 self-center">
                  <MerchantQrSvg
                    payload={payload}
                    size={128}
                    label={`${division.nameEn} request merchant QR`}
                  />
                </div>
                <div className="flex-1 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-teal-900">
                      <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        Merchant #{profile.merchantCode} · {division.accountCode}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const parsed = parseMerchantScanPayload(payload, division.accountCode);
                        if (parsed.valid && parsed.txId) {
                          setMerchantTxId(parsed.txId);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-teal-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-teal-800 hover:bg-teal-50"
                    >
                      <ScanLine className="h-3 w-3" aria-hidden="true" />
                      <span>{lang === 'so' ? 'Scan QR Hadda' : 'Simulate Merchant Scan'}</span>
                    </button>
                  </div>
                  <p className="font-mono text-[11px] text-slate-700">
                    Zaad: {profile.zaadUssd} · eDahab: {profile.edahabUssd}
                  </p>
                  <div>
                    <label htmlFor="req-merchant-tx" className="block text-[11px] font-semibold text-slate-700">
                      {lang === 'so' ? 'Lambarka Xaqiijinta Merchant (TX ID)' : 'Merchant Scan TX ID'}
                    </label>
                    <input
                      id="req-merchant-tx"
                      type="text"
                      value={merchantTxId}
                      onChange={(e) => setMerchantTxId(e.target.value)}
                      placeholder={`MSCAN-${profile.merchantCode}-...`}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            );
          })()}

          {(paymentMethod === 'Visa Card' || paymentMethod === 'Mastercard') && (() => {
            const targetBrand: CardBrand = paymentMethod === 'Visa Card' ? 'visa' : 'mastercard';
            const demo = DEMO_TEST_CARDS[targetBrand];
            const detected = detectCardBrand(cardNumber);
            return (
              <div
                className={`rounded-xl border p-4 space-y-3 ${
                  targetBrand === 'visa'
                    ? 'border-blue-200 bg-blue-50/40'
                    : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {targetBrand === 'visa' ? (
                      <VisaWordmark className="h-4" />
                    ) : (
                      <MastercardMark className="h-5" showLabel />
                    )}
                    <span className="text-xs font-semibold text-slate-800">
                      {lang === 'so'
                        ? 'Xogta Kaadhka (Sandbox — Last-4 Only)'
                        : 'Card Checkout Details (Masked — Last-4 Only)'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCardHolder(customerName.trim() || demo.holderName);
                      setCardNumber(demo.cardNumber);
                      setCardExpiry(demo.expiry);
                      setCardCvv(demo.cvv);
                      setErrorMsg(null);
                    }}
                    className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    {demo.label}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="req-card-holder" className="block text-[11px] font-semibold text-slate-700">
                      {lang === 'so' ? 'Magaca Kaadhka' : 'Cardholder Name'}
                    </label>
                    <input
                      id="req-card-holder"
                      type="text"
                      autoComplete="cc-name"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder={customerName || demo.holderName}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="req-card-num" className="block text-[11px] font-semibold text-slate-700">
                        {lang === 'so' ? 'Lambarka Kaadhka (16) *' : 'Card Number (16 digits) *'}
                      </label>
                      {detected && (
                        <span className="text-[10px] font-semibold text-emerald-700">
                          {detected === 'visa' ? 'Visa' : 'Mastercard'}
                        </span>
                      )}
                    </div>
                    <input
                      id="req-card-num"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={19}
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder={targetBrand === 'visa' ? '4242 4242 4242 4242' : '5555 5555 5555 4444'}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:max-w-xs">
                  <div>
                    <label htmlFor="req-card-exp" className="block text-[11px] font-semibold text-slate-700">
                      Expiry (MM/YY) *
                    </label>
                    <input
                      id="req-card-exp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                      placeholder="12/29"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="req-card-cvv" className="block text-[11px] font-semibold text-slate-700">
                      CVV *
                    </label>
                    <input
                      id="req-card-cvv"
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={3}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(formatCvvInput(e.target.value))}
                      placeholder="•••"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-slate-600">
                  {lang === 'so'
                    ? 'Ammaan: Lambarka buuxa iyo CVV lama kaydiyo — kaliya 4-ta lambar ee u dambeeya ayaa lagu kaydiyaa rasiidhka.'
                    : 'Only card brand, last 4 digits, and transaction reference are saved — never full card numbers or CVV.'}
                </p>
              </div>
            );
          })()}

          <div>
            <label htmlFor="req-notes" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Faahfaahin Dheeraad ah' : 'Additional Request Notes'}
            </label>
            <textarea
              id="req-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                lang === 'so'
                  ? 'Geli wixii shuruud ah ee codsigan...'
                  : 'Passport pickup note, room preferences, or cargo instructions...'
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="submit"
            className={`rounded-lg px-6 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap ${division.accentBgClass}`}
          >
            {lang === 'so'
              ? 'Kaydi Codsiga & Lacag Bixinta'
              : 'Submit Request & Record Payment'}
          </button>
        </div>
      </form>

      {/* Right Live Request & Validity Summary Card */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="font-mono text-xs font-semibold text-slate-500">
            {division.accountCode}
          </p>
          <h3 className="mt-1 font-display text-base font-bold text-slate-900">
            {lang === 'so' ? 'Soo-koobidda Codsiga' : 'Live Booking Summary'}
          </h3>

          <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">{lang === 'so' ? 'Qaybta:' : 'Division:'}</dt>
              <dd className="font-semibold text-slate-900 text-right">
                {lang === 'so' ? division.nameSo : division.nameEn}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">{lang === 'so' ? 'Marinka:' : 'Route:'}</dt>
              <dd className="font-medium text-slate-800 text-right">
                {originCity} → {destinationCity}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">{lang === 'so' ? 'Muddada Waqtiga:' : 'Duration:'}</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {timeWindow.durationDays} {lang === 'so' ? 'Maalmood' : 'Days'}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">{lang === 'so' ? 'Xaaladda Waqtiga:' : 'Validity:'}</dt>
              <dd className="font-medium text-teal-800">
                {lang === 'so' ? timeWindow.remainingLabelSo : timeWindow.remainingLabelEn}
              </dd>
            </div>
            <div className="flex justify-between gap-2 border-t border-slate-100 pt-3">
              <dt className="text-slate-500">{lang === 'so' ? 'Wadarta Guud:' : 'Total Charge:'}</dt>
              <dd className="font-mono font-semibold tabular-nums text-slate-900">
                {formatUsd(amountUsd || 0)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">{lang === 'so' ? 'La Bixiyay:' : 'Paid Now:'}</dt>
              <dd className="font-mono font-semibold tabular-nums text-emerald-700">
                {formatUsd(paidUsd || 0)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">{lang === 'so' ? 'Lacagta Hadhay:' : 'Balance Due:'}</dt>
              <dd className="font-mono font-semibold tabular-nums text-amber-700">
                {formatUsd(Math.max(0, (amountUsd || 0) - (paidUsd || 0)))}
              </dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  );
};
