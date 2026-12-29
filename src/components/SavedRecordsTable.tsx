import React, { useMemo, useState } from 'react';
import { CalendarPlus, Check, CreditCard, QrCode, RotateCcw, Search, Trash2, X } from 'lucide-react';
import type {
  BookingRequest,
  DivisionConfig,
  LanguageCode,
} from '../types/agency';
import { computeTimeWindowStatus } from '../utils/agencyLogic';
import { filterDivisionBookings, type RecordValidityFilter } from '../utils/divisionSearch';
import { formatCurrency, pickLang, type CurrencyCode } from '../utils/international';
import { CardBrandBadge } from './CardBrandLogos';

interface SavedRecordsTableProps {
  division: DivisionConfig;
  bookings: BookingRequest[];
  lang: LanguageCode;
  currency?: CurrencyCode;
  searchQuery?: string;
  onClearSearch?: () => void;
  onCollectFullPayment: (bookingId: string) => void;
  onOpenMerchantScan: (booking: BookingRequest) => void;
  onOpenCardPayment: (booking: BookingRequest) => void;
  onExtendExpiry: (bookingId: string, extraDays: number) => void;
  onMarkCompleted: (bookingId: string) => void;
  onDeleteBooking: (bookingId: string) => void;
  onOpenRequestForm: () => void;
}

export const SavedRecordsTable: React.FC<SavedRecordsTableProps> = ({
  division,
  bookings,
  lang,
  currency = 'USD',
  searchQuery = '',
  onClearSearch,
  onCollectFullPayment,
  onOpenMerchantScan,
  onOpenCardPayment,
  onExtendExpiry,
  onMarkCompleted,
  onDeleteBooking,
  onOpenRequestForm,
}) => {
  const [localSearch, setLocalSearch] = useState('');
  const [validityFilter, setValidityFilter] = useState<RecordValidityFilter>('all');

  const combinedQuery = [searchQuery, localSearch].filter(Boolean).join(' ').trim();

  const filtered = useMemo(
    () => filterDivisionBookings(bookings, combinedQuery, validityFilter),
    [bookings, combinedQuery, validityFilter]
  );

  const handleResetFilters = () => {
    setLocalSearch('');
    setValidityFilter('all');
    if (onClearSearch) onClearSearch();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {lang === 'so'
              ? `Kaydinta & Lacag Bixinta — ${division.nameSo}`
              : `Saved Records & Payments — ${division.nameEn}`}
            <span className={`ml-2 font-mono text-xs font-semibold ${division.accentTextClass}`}>
              ({filtered.length}/{bookings.length})
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            {lang === 'so'
              ? 'La soco wakhtiga la qabsaday ilaa wakhtiga uu ku eg yahay codsi kasta iyo xaaladda lacag bixinta.'
              : 'Track start-to-expiration validity windows, remaining hours, and payment settlements.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenRequestForm}
          className={`rounded-lg px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-90 ${division.accentBgClass}`}
        >
          {lang === 'so' ? '+ Codsi Cusub' : '+ Add New Request'}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', labelEn: 'All Records', labelSo: 'Dhammaan' },
            { id: 'active', labelEn: 'Active Window', labelSo: 'Firfircoon' },
            { id: 'expiring_soon', labelEn: 'Expiring ≤48h', labelSo: 'Dhowaan Dhacaya' },
            { id: 'expired', labelEn: 'Expired', labelSo: 'Dhacay' },
            { id: 'unpaid', labelEn: 'Balance Due', labelSo: 'Lacag Hadhay' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setValidityFilter(tab.id as RecordValidityFilter)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                validityFilter === tab.id
                  ? `${division.accentBgClass} text-white`
                  : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {lang === 'so' ? tab.labelSo : tab.labelEn}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-2 h-3.5 w-3.5 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={lang === 'so' ? 'Raadi magac, tixraac, tel...' : 'Search name, ref, phone...'}
            aria-label="Search division records"
            className={`w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-8 pr-8 text-xs text-slate-900 focus:bg-white focus:outline-none ${division.focusBorderClass}`}
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => setLocalSearch('')}
              aria-label="Clear record search"
              className="absolute right-2 top-1.5 rounded p-0.5 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Records Table */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            {combinedQuery || validityFilter !== 'all'
              ? pickLang(lang, {
                  so: 'Wax codsi ah kuma habboona raadhinta ama shaandhada aad dooratay.',
                  en: 'No booking records match your current search or filter.',
                  ar: 'لا توجد سجلات تطابق البحث أو التصفية الحالية.',
                  tr: 'Mevcut arama veya filtre ile eşleşen kayıt yok.',
                })
              : pickLang(lang, {
                  so: 'Wax codsi ah lagama helin qaybtan.',
                  en: 'No matching booking records in this division.',
                  ar: 'لا توجد حجوزات مسجلة في هذا القسم.',
                  tr: 'Bu bölümde henüz kayıt bulunmuyor.',
                })}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {(combinedQuery || validityFilter !== 'all') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'so' ? 'Nadiifi Raadhinta' : 'Reset Filters'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenRequestForm}
              className={`rounded-lg px-4 py-2 text-xs font-semibold text-white hover:opacity-90 ${division.accentBgClass}`}
            >
              {lang === 'so' ? 'Samee Codsiga Ugu Horreeya' : 'Create First Request'}
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-4 py-3 font-semibold">{lang === 'so' ? 'Tixraac & Macmiil' : 'Ref & Customer'}</th>
                  <th className="px-4 py-3 font-semibold">{lang === 'so' ? 'Adeegga & Marinka' : 'Service & Route'}</th>
                  <th className="px-4 py-3 font-semibold">{lang === 'so' ? 'Bilow → Dhammaad (Waqtiga)' : 'Booked Start → Expiry Window'}</th>
                  <th className="px-4 py-3 text-right font-semibold">{lang === 'so' ? 'Lacag Bixinta' : 'Payment'}</th>
                  <th className="px-4 py-3 text-right font-semibold">{lang === 'so' ? 'Tallaabo' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((b) => {
                  const tw = computeTimeWindowStatus(b.bookedStartAt, b.expiresAt);
                  const balance = Math.max(0, b.amountUsd - b.paidUsd);

                  const stateBadgeClass =
                    tw.state === 'expired'
                      ? 'bg-rose-50 text-rose-800 border-rose-200'
                      : tw.state === 'expiring_soon'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200';

                  return (
                    <tr key={b.id} className="align-top hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className={`font-mono text-[11px] font-semibold ${division.accentTextClass}`}>
                          {b.referenceCode}
                        </p>
                        <p className="mt-0.5 font-semibold text-slate-900">{b.customerName}</p>
                        <p className="text-[11px] text-slate-500">{b.customerPhone}</p>
                      </td>

                      <td className="px-4 py-3.5 max-w-[260px]">
                        <p className="font-medium text-slate-900">{b.serviceItem}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {b.originCity} → {b.destinationCity} ({b.destinationCountry})
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500 truncate">
                          {Object.entries(b.customDetails)
                            .filter(([, v]) => Boolean(v))
                            .map(([k, v]) => {
                              const spec = division.customFields.find((f) => f.key === k);
                              const label = spec ? (lang === 'so' ? spec.labelSo : spec.labelEn) : k;
                              return `${label}: ${v}`;
                            })
                            .join(' · ')}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-mono text-[11px] tabular-nums text-slate-700">
                          <p>
                            {lang === 'so' ? 'Bilow:' : 'Start:'} {b.bookedStartAt.replace('T', ' ')}
                          </p>
                          <p>
                            {lang === 'so' ? 'Dhammaad:' : 'Expiry:'} {b.expiresAt.replace('T', ' ')}
                          </p>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <span
                            className={`inline-block rounded border px-2 py-0.5 text-[11px] font-semibold ${stateBadgeClass}`}
                          >
                            {lang === 'so' ? tw.remainingLabelSo : tw.remainingLabelEn}
                          </span>
                          <span className="text-[11px] text-slate-500 tabular-nums">
                            ({tw.durationDays}d)
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <p className="font-mono font-semibold tabular-nums text-slate-900">
                          {formatCurrency(b.paidUsd, currency)} / {formatCurrency(b.amountUsd, currency)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {b.cardBrand ? (
                            <span className="mr-1.5 inline-block align-middle">
                              <CardBrandBadge brand={b.cardBrand} last4={b.cardLast4} compact />
                            </span>
                          ) : (
                            b.paymentMethod
                          )}
                          {b.merchantTxId ? (
                            <span className="font-mono text-slate-600"> · {b.merchantTxId}</span>
                          ) : null}{' '}
                          ·{' '}
                          <span
                            className={
                              balance === 0 ? 'font-semibold text-emerald-700' : 'font-semibold text-amber-700'
                            }
                          >
                            {balance === 0
                              ? lang === 'so'
                                ? 'La Bixiyay'
                                : 'Paid in Full'
                              : `${lang === 'so' ? 'Hadhay' : 'Due'} ${formatCurrency(balance, currency)}`}
                          </span>
                        </p>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {balance > 0 && (
                            <>
                              <button
                                type="button"
                                onClick={() => onOpenMerchantScan(b)}
                                title="Pay balance with Merchant QR Scan"
                                aria-label={`Merchant scan payment for ${b.customerName}`}
                                className="inline-flex items-center gap-1 rounded border border-teal-300 bg-teal-50 px-2 py-1 text-[11px] font-medium text-teal-800 hover:bg-teal-100 whitespace-nowrap"
                              >
                                <QrCode className="h-3 w-3" aria-hidden="true" />
                                <span>Merchant Scan</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenCardPayment(b)}
                                title="Pay balance with Visa or Mastercard"
                                aria-label={`Visa or Mastercard payment for ${b.customerName}`}
                                className="inline-flex items-center gap-1 rounded border border-blue-300 bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-900 hover:bg-blue-100 whitespace-nowrap"
                              >
                                <CreditCard className="h-3 w-3" aria-hidden="true" />
                                <span>Visa / MC</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onCollectFullPayment(b.id)}
                                title="Collect remaining payment"
                                aria-label={`Collect payment for ${b.customerName}`}
                                className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                              >
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>{lang === 'so' ? 'Bixi' : 'Mark Paid'}</span>
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => onExtendExpiry(b.id, 7)}
                            title="Extend expiration by 7 days"
                            aria-label={`Extend expiry for ${b.customerName}`}
                            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                          >
                            <CalendarPlus className="h-3 w-3" aria-hidden="true" />
                            <span>+7d</span>
                          </button>
                          {b.recordStatus !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => onMarkCompleted(b.id)}
                              title="Mark completed"
                              aria-label={`Complete booking for ${b.customerName}`}
                              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                            >
                              <Check className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteBooking(b.id)}
                            title="Delete record"
                            aria-label={`Delete booking ${b.referenceCode}`}
                            className="inline-flex items-center rounded border border-rose-200 bg-white px-2 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
