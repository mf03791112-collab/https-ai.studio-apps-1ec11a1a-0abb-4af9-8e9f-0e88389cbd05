import React from 'react';
import { Wifi } from 'lucide-react';
import {
  buildMaskedPreviewDigits,
  detectCardBrand,
  type CardBrand,
} from '../utils/cardPayment';

export const VisaWordmark: React.FC<{ className?: string; tone?: 'color' | 'white' }> = ({
  className = 'h-4',
  tone = 'color',
}) => (
  <svg
    viewBox="0 0 48 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Visa"
    role="img"
  >
    <text
      x="0"
      y="16.5"
      fill={tone === 'white' ? '#FFFFFF' : '#1434CB'}
      fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
      fontWeight="800"
      fontStyle="italic"
      fontSize="20"
      letterSpacing="-0.5"
    >
      VISA
    </text>
  </svg>
);

export const MastercardMark: React.FC<{ className?: string; showLabel?: boolean }> = ({
  className = 'h-5',
  showLabel = false,
}) => (
  <span className="inline-flex items-center gap-1.5" role="img" aria-label="Mastercard">
    <svg
      viewBox="0 0 38 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="14" cy="12" r="10" fill="#EB001B" />
      <circle cx="24" cy="12" r="10" fill="#F79E1B" />
      <path
        d="M19 4.13A10 10 0 0 0 19 19.87A10 10 0 0 0 19 4.13Z"
        fill="#FF5F00"
      />
    </svg>
    {showLabel && (
      <span className="font-display text-xs font-bold tracking-tight text-current">
        mastercard
      </span>
    )}
  </span>
);

export const CardBrandBadge: React.FC<{
  brand?: CardBrand;
  last4?: string;
  compact?: boolean;
}> = ({ brand, last4, compact = false }) => {
  if (!brand) return null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 align-middle ${
        brand === 'visa'
          ? 'border-blue-200 bg-blue-50/70 text-blue-900'
          : 'border-amber-200 bg-amber-50/70 text-slate-900'
      }`}
    >
      {brand === 'visa' ? (
        <VisaWordmark className={compact ? 'h-2.5' : 'h-3'} />
      ) : (
        <MastercardMark className={compact ? 'h-3' : 'h-3.5'} />
      )}
      {last4 && (
        <span className="font-mono text-[10px] font-semibold tabular-nums">
          •••• {last4}
        </span>
      )}
    </span>
  );
};

interface LivePaymentCardPreviewProps {
  selectedBrand: CardBrand;
  cardNumber: string;
  holderName: string;
  expiry: string;
  accountCode: string;
  amountLabel: string;
}

export const LivePaymentCardPreview: React.FC<LivePaymentCardPreviewProps> = ({
  selectedBrand,
  cardNumber,
  holderName,
  expiry,
  accountCode,
  amountLabel,
}) => {
  const effectiveBrand: CardBrand = detectCardBrand(cardNumber) ?? selectedBrand;
  const maskedDigits = buildMaskedPreviewDigits(cardNumber, true);

  const surfaceClass =
    effectiveBrand === 'visa'
      ? 'bg-gradient-to-br from-[#0f296b] via-[#1434cb] to-[#0a1b47]'
      : 'bg-gradient-to-br from-[#141720] via-[#261b21] to-[#0b0d13]';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-5 text-white shadow-lg transition-colors duration-300 aspect-[1.62/1] flex flex-col justify-between ${surfaceClass}`}
      aria-label={`Live ${effectiveBrand === 'visa' ? 'Visa' : 'Mastercard'} card preview`}
    >
      {/* Subtle geometric card sheen */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full blur-2xl opacity-35 ${
          effectiveBrand === 'visa' ? 'bg-sky-300' : 'bg-amber-500'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-14 -left-10 h-40 w-40 rounded-full blur-2xl opacity-25 ${
          effectiveBrand === 'visa' ? 'bg-indigo-300' : 'bg-rose-600'
        }`}
      />

      {/* Top row: EMV Chip + Contactless + Brand */}
      <div className="relative flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            aria-hidden="true"
            className="h-7 w-10 rounded-md border border-amber-200/60 bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 shadow-inner"
          />
          <Wifi className="h-4 w-4 rotate-90 text-white/75" aria-hidden="true" />
        </div>

        <div className="flex items-center">
          {effectiveBrand === 'visa' ? (
            <VisaWordmark tone="white" className="h-5" />
          ) : (
            <MastercardMark className="h-7" showLabel />
          )}
        </div>
      </div>

      {/* Middle row: Masked Card Number */}
      <div className="relative">
        <p className="font-mono text-base sm:text-lg font-semibold tracking-[0.16em] tabular-nums text-white drop-shadow-xs">
          {maskedDigits}
        </p>
        <p className="mt-1 font-mono text-[10px] tracking-wider text-white/70">
          AL JAZEERA · {accountCode} · {amountLabel}
        </p>
      </div>

      {/* Bottom row: Holder + Expiry */}
      <div className="relative flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[9px] font-medium tracking-wider text-white/65">
            CARDHOLDER
          </p>
          <p className="truncate font-display text-xs sm:text-sm font-semibold tracking-wide text-white">
            {holderName.trim() ? holderName.trim().toUpperCase() : 'FULL NAME'}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[9px] font-medium tracking-wider text-white/65">
            VALID THRU
          </p>
          <p className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-white">
            {expiry.trim() || 'MM/YY'}
          </p>
        </div>
      </div>
    </div>
  );
};
