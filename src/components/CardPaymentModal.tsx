import React, { useEffect, useMemo, useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import type { BookingRequest, DivisionConfig, LanguageCode } from '../types/agency';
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
import { formatCurrency, pickLang, type CurrencyCode } from '../utils/international';
import { LivePaymentCardPreview, MastercardMark, VisaWordmark } from './CardBrandLogos';

interface CardPaymentModalProps {
  isOpen: boolean;
  division: DivisionConfig;
  booking: BookingRequest | null;
  lang: LanguageCode;
  currency: CurrencyCode;
  initialBrand?: CardBrand;
  onConfirmCardPayment: (params: {
    divisionId: DivisionConfig['id'];
    amountUsd: number;
    cardBrand: CardBrand;
    cardLast4: string;
    cardTxId: string;
    bookingId?: string;
    referenceCode?: string;
    holderName: string;
  }) => void;
  onClose: () => void;
}

export const CardPaymentModal: React.FC<CardPaymentModalProps> = ({
  isOpen,
  division,
  booking,
  lang,
  currency,
  initialBrand = 'visa',
  onConfirmCardPayment,
  onClose,
}) => {
  const defaultAmount = useMemo(() => {
    if (booking) {
      const due = Math.max(0, booking.amountUsd - booking.paidUsd);
      return due > 0 ? due : booking.amountUsd;
    }
    return division.catalog[0]?.priceUsd ?? 100;
  }, [booking, division]);

  const [selectedBrand, setSelectedBrand] = useState<CardBrand>(initialBrand);
  const [amountUsd, setAmountUsd] = useState<number>(defaultAmount);
  const [holderName, setHolderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedBrand(initialBrand);
    setAmountUsd(defaultAmount);
    setHolderName('');
    setCardNumber('');
    setExpiry('');
    setCvv('');
    setErrorMsg(null);
  }, [isOpen, defaultAmount, division.id, booking?.id, initialBrand]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const detectedBrand = detectCardBrand(cardNumber);
  const effectiveBrand = detectedBrand ?? selectedBrand;
  const safeAmount = Number.isFinite(amountUsd) && amountUsd > 0 ? amountUsd : 0;

  const applyDemoCard = (brand: CardBrand) => {
    const demo = DEMO_TEST_CARDS[brand];
    setSelectedBrand(brand);
    setHolderName(booking?.customerName || demo.holderName);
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
      return;
    }

    const cardTxId = buildCardTxId(validation.brand, division, validation.last4, safeAmount);

    // Only pass masked brand + last4 + TX ID; never persist PAN or CVV.
    onConfirmCardPayment({
      divisionId: division.id,
      amountUsd: safeAmount,
      cardBrand: validation.brand,
      cardLast4: validation.last4,
      cardTxId,
      bookingId: booking?.id,
      referenceCode: booking?.referenceCode,
      holderName: holderName.trim(),
    });

    // Wipe ephemeral card inputs immediately
    setCardNumber('');
    setExpiry('');
    setCvv('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-pay-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <p className="font-mono text-xs font-semibold text-blue-800">
              {division.numberLabel} · {division.accountCode} · VISA &amp; MASTERCARD
            </p>
            <h2
              id="card-pay-modal-title"
              className="mt-0.5 font-display text-lg font-bold text-slate-900"
            >
              {pickLang(lang, {
                so: 'Lacag Bixin Kaadh — Visa & Mastercard',
                en: 'Card Payment — Visa & Mastercard',
                ar: 'الدفع بالبطاقة — فيزا وماستركارد',
                tr: 'Kartla Ödeme — Visa & Mastercard',
              })}
            </h2>
            {booking ? (
              <p className="mt-0.5 text-xs text-slate-600">
                {lang === 'so' ? 'Codsiga:' : 'Settling booking:'}{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {booking.referenceCode}
                </span>{' '}
                · {booking.customerName} ({lang === 'so' ? 'Hadhay' : 'Balance'}:{' '}
                <span className="font-mono font-semibold text-amber-700 tabular-nums">
                  {formatCurrency(Math.max(0, booking.amountUsd - booking.paidUsd), currency)}
                </span>
                )
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-slate-600">
                {pickLang(lang, {
                  so: 'Ka ururi lacag bixin caalami ah Visa ama Mastercard oo toos ugu dhacaysa xisaabta qaybtan.',
                  en: 'Record a masked Visa or Mastercard settlement directly into this division account.',
                  ar: 'سجل عملية دفع بالبطاقة مباشرة في حساب هذا القسم.',
                  tr: 'Bu bölümün hesabına doğrudan Visa veya Mastercard ödemesi kaydedin.',
                })}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'so' ? 'Xidh daaqadda kaadhka' : 'Close card payment modal'}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12">
          {/* Left: Live Card Preview + Brand Toggle */}
          <div className="space-y-4 md:col-span-5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedBrand('visa')}
                aria-pressed={effectiveBrand === 'visa'}
                className={`flex h-11 items-center justify-center rounded-lg border px-3 transition-colors ${
                  effectiveBrand === 'visa'
                    ? 'border-blue-700 bg-blue-50 ring-1 ring-blue-700'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <VisaWordmark className="h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedBrand('mastercard')}
                aria-pressed={effectiveBrand === 'mastercard'}
                className={`flex h-11 items-center justify-center rounded-lg border px-3 transition-colors ${
                  effectiveBrand === 'mastercard'
                    ? 'border-slate-900 bg-amber-50/60 ring-1 ring-slate-900'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <MastercardMark className="h-5" showLabel />
              </button>
            </div>

            <LivePaymentCardPreview
              selectedBrand={selectedBrand}
              cardNumber={cardNumber}
              holderName={holderName}
              expiry={expiry}
              accountCode={division.accountCode}
              amountLabel={formatCurrency(safeAmount, currency)}
            />

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 space-y-2">
              <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                <Lock className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>
                  {pickLang(lang, {
                    so: 'Ammaan & Tijaabo (Sandbox)',
                    en: 'Sandbox-Safe & Masked',
                    ar: 'آمن ووضع تجريبي',
                    tr: 'Güvenli ve Test Modu',
                  })}
                </span>
              </p>
              <p className="leading-relaxed">
                {pickLang(lang, {
                  so: 'Lambarka buuxa iyo CVV lama kaydiyo — kaliya 4-ta lambar ee u dambeeya iyo tixraaca ayaa la kaydiyaa. Ku tijaabi kaadhadhkan demo:',
                  en: 'Full card numbers and CVV are never saved — only brand, last 4 digits, and TX ID. Try demo test cards:',
                  ar: 'لا يتم حفظ رقم البطاقة الكامل أو CVV — يتم حفظ آخر 4 أرقام فقط.',
                  tr: 'Tam kart numarası ve CVV kaydedilmez — yalnızca son 4 hane saklanır.',
                })}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyDemoCard('visa')}
                  className="rounded-md border border-blue-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-blue-800 hover:bg-blue-50"
                >
                  Use Demo Visa
                </button>
                <button
                  type="button"
                  onClick={() => applyDemoCard('mastercard')}
                  className="rounded-md border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-900 hover:bg-amber-50"
                >
                  Use Demo Mastercard
                </button>
              </div>
            </div>
          </div>

          {/* Right: Card Fields */}
          <div className="flex flex-col justify-between space-y-4 md:col-span-7">
            <div className="space-y-3.5">
              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
                >
                  {errorMsg}
                </div>
              )}

              <div>
                <label htmlFor="cmodal-amount" className="block text-xs font-semibold text-slate-700">
                  {lang === 'so' ? 'Lacagta la Bixinayo (USD) *' : 'Payment Amount (USD) *'}
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    id="cmodal-amount"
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

              <div>
                <label htmlFor="cmodal-holder" className="block text-xs font-semibold text-slate-700">
                  {lang === 'so' ? 'Magaca Kaadhka Ku Qoran *' : 'Cardholder Name *'}
                </label>
                <input
                  id="cmodal-holder"
                  type="text"
                  autoComplete="cc-name"
                  required
                  value={holderName}
                  onChange={(e) => {
                    setHolderName(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="e.g. Cabdi Maxamed Nuur"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="cmodal-number" className="block text-xs font-semibold text-slate-700">
                    {lang === 'so' ? 'Lambarka Kaadhka (16 Lambar) *' : 'Card Number (16 digits) *'}
                  </label>
                  {detectedBrand && (
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {detectedBrand === 'visa' ? 'Visa detected' : 'Mastercard detected'}
                    </span>
                  )}
                </div>
                <input
                  id="cmodal-number"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => {
                    const next = formatCardNumber(e.target.value);
                    setCardNumber(next);
                    const b = detectCardBrand(next);
                    if (b) setSelectedBrand(b);
                    setErrorMsg(null);
                  }}
                  placeholder="4242 •••• •••• 4242"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs tabular-nums tracking-wider text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cmodal-expiry" className="block text-xs font-semibold text-slate-700">
                    {lang === 'so' ? 'Taariikhda Dhicitaanka *' : 'Expiry (MM/YY) *'}
                  </label>
                  <input
                    id="cmodal-expiry"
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
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cmodal-cvv" className="block text-xs font-semibold text-slate-700">
                    CVV / CVC *
                  </label>
                  <input
                    id="cmodal-cvv"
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
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
              </div>

              <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>
                  {pickLang(lang, {
                    so: 'Waxay u baahan tahay Stripe/Paystack server key si lacag dhab ah loo jaro.',
                    en: 'Sandbox checkout mode — connect a server gateway (Stripe, Paystack, DPO) for live charges.',
                    ar: 'وضع تجريبي — اربط بوابة دفع على الخادم للخصم الفعلي.',
                    tr: 'Test modu — canlı tahsilat için sunucu tarafı ödeme geçidi bağlayın.',
                  })}
                </span>
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {lang === 'so' ? 'Ka noqo' : 'Cancel'}
              </button>
              <button
                type="submit"
                className={`rounded-lg px-5 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap ${
                  effectiveBrand === 'visa'
                    ? 'bg-[#1434CB] hover:bg-blue-900'
                    : 'bg-slate-900 hover:bg-slate-800'
                }`}
              >
                {effectiveBrand === 'visa'
                  ? pickLang(lang, {
                      so: `Ku Bixi Visa · ${formatCurrency(safeAmount, currency)}`,
                      en: `Pay with Visa · ${formatCurrency(safeAmount, currency)}`,
                      ar: `ادفع عبر Visa · ${formatCurrency(safeAmount, currency)}`,
                      tr: `Visa ile Öde · ${formatCurrency(safeAmount, currency)}`,
                    })
                  : pickLang(lang, {
                      so: `Ku Bixi Mastercard · ${formatCurrency(safeAmount, currency)}`,
                      en: `Pay with Mastercard · ${formatCurrency(safeAmount, currency)}`,
                      ar: `ادفع عبر Mastercard · ${formatCurrency(safeAmount, currency)}`,
                      tr: `Mastercard ile Öde · ${formatCurrency(safeAmount, currency)}`,
                    })}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
