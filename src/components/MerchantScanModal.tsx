import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, QrCode, ScanLine, ShieldCheck, X } from 'lucide-react';
import type { BookingRequest, DivisionConfig, LanguageCode } from '../types/agency';
import { formatUsd } from '../utils/agencyLogic';
import {
  buildMerchantQrPayload,
  getDivisionMerchantProfile,
  parseMerchantScanPayload,
} from '../utils/merchantScan';
import { MerchantQrSvg } from './MerchantQrSvg';

interface MerchantScanModalProps {
  isOpen: boolean;
  division: DivisionConfig;
  booking: BookingRequest | null;
  lang: LanguageCode;
  onConfirmScanPayment: (params: {
    amountUsd: number;
    merchantTxId: string;
    bookingId?: string;
    referenceCode?: string;
  }) => void;
  onClose: () => void;
}

export const MerchantScanModal: React.FC<MerchantScanModalProps> = ({
  isOpen,
  division,
  booking,
  lang,
  onConfirmScanPayment,
  onClose,
}) => {
  const defaultAmount = useMemo(() => {
    if (booking) {
      const due = Math.max(0, booking.amountUsd - booking.paidUsd);
      return due > 0 ? due : booking.amountUsd;
    }
    return division.catalog[0]?.priceUsd ?? 100;
  }, [booking, division]);

  const [amountUsd, setAmountUsd] = useState<number>(defaultAmount);
  const [scanInput, setScanInput] = useState('');
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setAmountUsd(defaultAmount);
    setScanInput('');
    setCopiedPayload(false);
    setErrorMsg(null);
  }, [isOpen, defaultAmount, division.id, booking?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const safeAmount = Number.isFinite(amountUsd) && amountUsd > 0 ? amountUsd : 0;
  const profile = getDivisionMerchantProfile(division, safeAmount);
  const refCode = booking?.referenceCode ?? 'POS-DIRECT';
  const qrPayload = buildMerchantQrPayload(division, safeAmount, refCode);

  const liveParse = scanInput.trim()
    ? parseMerchantScanPayload(scanInput, division.accountCode)
    : null;

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(qrPayload);
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts; fall back silently
      setScanInput(qrPayload);
    }
  };

  const handleSimulateQrScan = () => {
    if (safeAmount <= 0) {
      setErrorMsg(
        lang === 'so'
          ? 'Fadlan geli lacag ka badan $0.'
          : 'Please enter a valid USD amount above $0.'
      );
      return;
    }
    setScanInput(qrPayload);
    setErrorMsg(null);
  };

  const handleSimulateUssdScan = () => {
    if (safeAmount <= 0) {
      setErrorMsg(
        lang === 'so'
          ? 'Fadlan geli lacag ka badan $0.'
          : 'Please enter a valid USD amount above $0.'
      );
      return;
    }
    setScanInput(profile.zaadUssd);
    setErrorMsg(null);
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseMerchantScanPayload(scanInput, division.accountCode);
    if (!parsed.valid || !parsed.amountUsd || !parsed.txId) {
      setErrorMsg(
        parsed.error ||
          (lang === 'so'
            ? 'Koodhka Merchant-ka ma saxna.'
            : 'Invalid merchant QR or USSD payload.')
      );
      return;
    }

    if (parsed.merchantCode && parsed.merchantCode !== profile.merchantCode) {
      setErrorMsg(
        lang === 'so'
          ? `Koodhka ${parsed.merchantCode} ma laha qaybtan (${profile.merchantCode}).`
          : `Merchant shortcode ${parsed.merchantCode} belongs to another division (expected ${profile.merchantCode}).`
      );
      return;
    }

    onConfirmScanPayment({
      amountUsd: parsed.amountUsd,
      merchantTxId: parsed.txId,
      bookingId: booking?.id,
      referenceCode: parsed.referenceCode,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="merchant-scan-title"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <p className="font-mono text-xs font-semibold text-teal-800">
              {division.numberLabel} · {division.accountCode} · MERCHANT {profile.merchantCode}
            </p>
            <h2 id="merchant-scan-title" className="mt-0.5 font-display text-lg font-bold text-slate-900">
              {lang === 'so'
                ? `Merchant Scan & QR — ${division.nameSo}`
                : `Merchant QR & Scan Settlement — ${division.nameEn}`}
            </h2>
            {booking ? (
              <p className="mt-0.5 text-xs text-slate-600">
                {lang === 'so' ? 'Codsiga:' : 'Settling booking:'}{' '}
                <span className="font-mono font-semibold text-slate-900">{booking.referenceCode}</span> ·{' '}
                {booking.customerName} ({lang === 'so' ? 'Hadhay' : 'Balance'}:{' '}
                <span className="font-mono font-semibold text-amber-700">
                  {formatUsd(Math.max(0, booking.amountUsd - booking.paidUsd))}
                </span>
                )
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-slate-600">
                {lang === 'so'
                  ? 'Ka ururi lacag bixinta tooska ah adigoo adeegsanaya Merchant QR ama Zaad/eDahab.'
                  : 'Collect direct POS payment into this division’s isolated account via QR or USSD.'}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'so' ? 'Xidh Merchant Scan' : 'Close Merchant Scan'}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12">
          {/* Left: Live Division Merchant QR & USSD */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 md:col-span-5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                <QrCode className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>{lang === 'so' ? 'QR-ka Qaybta' : 'Division Merchant QR'}</span>
              </span>
              <span className="font-mono font-bold text-slate-900">#{profile.merchantCode}</span>
            </div>

            <div className="flex justify-center py-1">
              <MerchantQrSvg
                payload={qrPayload}
                size={172}
                label={`${division.nameEn} merchant QR code ${profile.merchantCode}`}
              />
            </div>

            <div>
              <label htmlFor="mscan-amount" className="block text-[11px] font-semibold text-slate-700">
                {lang === 'so' ? 'Lacagta la Codsanayo (USD)' : 'Payment Amount (USD)'}
              </label>
              <input
                id="mscan-amount"
                type="number"
                min={1}
                step="0.5"
                value={amountUsd}
                onChange={(e) => setAmountUsd(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs tabular-nums text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>

            <dl className="space-y-1.5 border-t border-slate-200 pt-3 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Zaad Merchant:</dt>
                <dd className="font-mono font-semibold text-slate-900">{profile.zaadUssd}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">eDahab Merchant:</dt>
                <dd className="font-mono font-semibold text-slate-900">{profile.edahabUssd}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">WaafiPay ID:</dt>
                <dd className="font-mono font-semibold text-slate-900">{profile.waafiCode}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleCopyPayload}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              {copiedPayload ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>{lang === 'so' ? 'Waa la koobiyay' : 'QR Payload Copied'}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'so' ? 'Koobi QR Payload' : 'Copy QR Payload'}</span>
                </>
              )}
            </button>
          </div>

          {/* Right: Scan & Verify Settlement */}
          <form onSubmit={handleConfirm} className="flex flex-col justify-between space-y-4 md:col-span-7">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <ScanLine className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>
                  {lang === 'so'
                    ? 'Scan garee ama Xaqiiji Rasiidhka Merchant-ka'
                    : 'Scan / Verify Merchant Payment'}
                </span>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
                <p className="font-medium text-slate-800">
                  {lang === 'so' ? 'Habka Hubinta Degdegga ah:' : 'Quick POS / Scanner Actions:'}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleSimulateQrScan}
                    className={`rounded-md px-3 py-1.5 text-[11px] font-semibold text-white whitespace-nowrap ${division.accentBgClass}`}
                  >
                    {lang === 'so' ? 'Scan QR Hadda' : 'Simulate QR Scan'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateUssdScan}
                    className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                  >
                    {lang === 'so' ? 'Isticmaal Zaad USSD' : 'Use Zaad USSD'}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="mscan-payload" className="block text-xs font-semibold text-slate-700">
                  {lang === 'so'
                    ? 'Koodhka QR-ka ama Rasiidhka USSD *'
                    : 'Scanned Merchant QR Payload or USSD Receipt *'}
                </label>
                <textarea
                  id="mscan-payload"
                  rows={3}
                  value={scanInput}
                  onChange={(e) => {
                    setScanInput(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder={`AJ-MERCHANT|${division.accountCode}|${profile.merchantCode}|${safeAmount || 100}|REF:${refCode}`}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-800"
                >
                  {errorMsg}
                </div>
              )}

              {liveParse && liveParse.valid && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>
                      {lang === 'so' ? 'QR & Xisaab Waa La Xaqiijiyay' : 'Verified Merchant Payload'}
                    </span>
                  </div>
                  <dl className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <dt className="text-emerald-700">TX ID:</dt>
                      <dd className="font-mono font-semibold">{liveParse.txId}</dd>
                    </div>
                    <div>
                      <dt className="text-emerald-700">{lang === 'so' ? 'Lacagta:' : 'Amount:'}</dt>
                      <dd className="font-mono font-semibold tabular-nums">
                        {formatUsd(liveParse.amountUsd ?? 0)}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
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
                className={`rounded-lg px-5 py-2 text-xs font-semibold text-white hover:opacity-95 whitespace-nowrap ${division.accentBgClass}`}
              >
                {lang === 'so'
                  ? 'Xaqiiji & Kaydi Lacag Bixinta'
                  : 'Verify & Record Payment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
