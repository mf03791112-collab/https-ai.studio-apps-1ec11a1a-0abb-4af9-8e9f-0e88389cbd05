import React, { useMemo, useState } from 'react';
import { CreditCard, PlusCircle, QrCode, RotateCcw, Search, X } from 'lucide-react';
import type {
  BookingRequest,
  DivisionConfig,
  LanguageCode,
  LedgerEntry,
  PaymentMethod,
} from '../types/agency';
import { computeDivisionAccountSummary } from '../utils/agencyLogic';
import {
  filterDivisionBookings,
  filterDivisionLedger,
  type LedgerTypeFilter,
} from '../utils/divisionSearch';
import { formatCurrency, pickLang, type CurrencyCode } from '../utils/international';
import { getDivisionMerchantProfile } from '../utils/merchantScan';
import { CardBrandBadge } from './CardBrandLogos';

interface DivisionAccountPanelProps {
  division: DivisionConfig;
  bookings: BookingRequest[];
  ledgerEntries: LedgerEntry[];
  lang: LanguageCode;
  currency?: CurrencyCode;
  searchQuery?: string;
  onClearSearch?: () => void;
  onAddLedgerEntry: (entry: LedgerEntry) => void;
  onOpenMerchantScan?: () => void;
  onOpenCardPayment?: () => void;
}

export const DivisionAccountPanel: React.FC<DivisionAccountPanelProps> = ({
  division,
  bookings,
  ledgerEntries,
  lang,
  currency = 'USD',
  searchQuery = '',
  onClearSearch,
  onAddLedgerEntry,
  onOpenMerchantScan,
  onOpenCardPayment,
}) => {
  const summary = computeDivisionAccountSummary(division.id, bookings, ledgerEntries);
  const merchantProfile = getDivisionMerchantProfile(division);

  const [entryType, setEntryType] = useState<'expense' | 'income'>('expense');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [amountUsd, setAmountUsd] = useState<number>(100);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Zaad');

  const [localSearch, setLocalSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<LedgerTypeFilter>('all');

  const combinedQuery = [searchQuery, localSearch].filter(Boolean).join(' ').trim();

  const filteredBookings = useMemo(() => {
    if (typeFilter === 'expense') return [];
    return filterDivisionBookings(bookings, combinedQuery, 'all');
  }, [bookings, combinedQuery, typeFilter]);

  const filteredLedger = useMemo(
    () => filterDivisionLedger(ledgerEntries, combinedQuery, typeFilter),
    [ledgerEntries, combinedQuery, typeFilter]
  );

  const totalMatches = filteredBookings.length + filteredLedger.length;
  const totalRows = bookings.length + ledgerEntries.length;

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category.trim() || !description.trim() || amountUsd <= 0) return;

    onAddLedgerEntry({
      id: `led-${Date.now()}`,
      divisionId: division.id,
      type: entryType,
      category: category.trim(),
      description: description.trim(),
      amountUsd: Number(amountUsd),
      paymentMethod,
      date: new Date().toISOString().slice(0, 10),
    });

    setCategory('');
    setDescription('');
    setAmountUsd(100);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className={`font-mono text-xs font-semibold ${division.accentTextClass}`}>
            {division.accountCode} · MERCHANT #{merchantProfile.merchantCode} ·{' '}
            {lang === 'so' ? 'Xisaab Gooni ah' : 'Independent Division Account'}
          </p>
          <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900">
            {lang === 'so'
              ? `Xisaabta Qaybta — ${division.nameSo}`
              : `Financial Ledger — ${division.nameEn}`}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenCardPayment && (
            <button
              type="button"
              onClick={onOpenCardPayment}
              className="inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-900 hover:bg-blue-100 whitespace-nowrap"
            >
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              <span>Visa &amp; Mastercard</span>
            </button>
          )}
          {onOpenMerchantScan && (
            <button
              type="button"
              onClick={onOpenMerchantScan}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold whitespace-nowrap ${division.accentBorderClass} ${division.softBgClass} ${division.accentTextClass} hover:opacity-90`}
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
              <span>Merchant Scan (#{merchantProfile.merchantCode})</span>
            </button>
          )}
        </div>
      </div>

      {/* Isolated 4-KPI Financial Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className={`rounded-xl border p-4 bg-white ${division.accentBorderClass}`}>
          <p className="text-xs text-slate-500">
            {lang === 'so' ? 'Dakhliga La Ururiyay' : 'Collected Revenue'}
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {formatCurrency(summary.totalRevenueUsd, currency)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
            {summary.paidCount}/{summary.bookingCount} paid in full
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">
            {lang === 'so' ? 'Lacagta Maqan (Receivables)' : 'Pending Receivables'}
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-700">
            {formatCurrency(summary.outstandingReceivablesUsd, currency)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
            Total billed {formatCurrency(summary.bookingTotalUsd, currency)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">
            {lang === 'so' ? 'Kharashaadka Qaybta' : 'Operational Expenses'}
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-rose-700">
            {formatCurrency(summary.totalExpensesUsd, currency)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {ledgerEntries.filter((l) => l.type === 'expense').length} expense entries
          </p>
        </div>

        <div className={`rounded-xl border p-4 ${division.accentBorderClass} ${division.softBgClass}/60`}>
          <p className="text-xs text-slate-600">
            {lang === 'so' ? 'Hadhaaga Saafiga ah' : 'Net Division Balance'}
          </p>
          <p
            className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
              summary.netBalanceUsd >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            {formatCurrency(summary.netBalanceUsd, currency)}
          </p>
          <p className={`mt-1 text-[11px] font-medium ${division.accentTextClass}`}>
            Isolated to {division.accountCode}
          </p>
        </div>
      </div>

      {/* Form + Ledger Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAddEntry}
          className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4 space-y-4"
        >
          <h3 className="font-display text-sm font-bold text-slate-900">
            {lang === 'so' ? 'Ku dar Diiwaanka Xisaabta' : 'Add Division Ledger Entry'}
          </h3>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setEntryType('expense')}
              className={`rounded-lg border py-2 text-xs font-semibold ${
                entryType === 'expense'
                  ? 'border-rose-700 bg-rose-700 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {lang === 'so' ? 'Kharash (Expense)' : 'Expense'}
            </button>
            <button
              type="button"
              onClick={() => setEntryType('income')}
              className={`rounded-lg border py-2 text-xs font-semibold ${
                entryType === 'income'
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {lang === 'so' ? 'Dakhli (Income)' : 'Extra Income'}
            </button>
          </div>

          <div>
            <label htmlFor="led-category" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Qaybta Kharashka / Dakhliga' : 'Category'}
            </label>
            <input
              id="led-category"
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Supplier Settlement / Visa Fee"
              className={`mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none ${division.focusBorderClass}`}
            />
          </div>

          <div>
            <label htmlFor="led-desc" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Faahfaahin' : 'Description'}
            </label>
            <input
              id="led-desc"
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Reference or receipt description"
              className={`mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none ${division.focusBorderClass}`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="led-amount" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Lacagta (USD)' : 'Amount (USD)'}
              </label>
              <input
                id="led-amount"
                type="number"
                min={1}
                step="0.5"
                required
                value={amountUsd}
                onChange={(e) => setAmountUsd(Number(e.target.value))}
                className={`mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs tabular-nums text-slate-900 focus:outline-none ${division.focusBorderClass}`}
              />
            </div>

            <div>
              <label htmlFor="led-method" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Habka' : 'Method'}
              </label>
              <select
                id="led-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className={`mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:outline-none ${division.focusBorderClass}`}
              >
                <option value="Zaad">Zaad</option>
                <option value="eDahab">eDahab</option>
                <option value="WaafiPay">WaafiPay</option>
                <option value="Merchant Scan">Merchant Scan</option>
                <option value="Visa Card">Visa Card</option>
                <option value="Mastercard">Mastercard</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold text-white hover:opacity-90 ${division.accentBgClass}`}
          >
            <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'so' ? 'Kaydi Diiwaanka' : 'Save Ledger Entry'}</span>
          </button>
        </form>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-8">
          <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900">
              {lang === 'so'
                ? 'Dhaqdhaqaaqa Xisaabta Qaybta'
                : 'Division Transactions & Settlements'}
              <span className={`ml-2 font-mono text-xs font-semibold ${division.accentTextClass}`}>
                ({totalMatches}/{totalRows})
              </span>
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'all', so: 'Dhammaan', en: 'All' },
                    { id: 'income', so: 'Dakhli', en: 'Income' },
                    { id: 'expense', so: 'Kharash', en: 'Expense' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTypeFilter(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      typeFilter === opt.id
                        ? `${division.accentBgClass} text-white`
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {lang === 'so' ? opt.so : opt.en}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-44">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1.5 h-3.5 w-3.5 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder={lang === 'so' ? 'Raadi xisaabta...' : 'Search ledger...'}
                  aria-label="Search division ledger"
                  className={`w-full rounded-lg border border-slate-300 bg-white py-1 pl-7 pr-7 text-[11px] text-slate-900 focus:outline-none ${division.focusBorderClass}`}
                />
                {localSearch && (
                  <button
                    type="button"
                    onClick={() => setLocalSearch('')}
                    aria-label="Clear ledger search"
                    className="absolute right-1.5 top-1 rounded p-0.5 text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {totalMatches === 0 ? (
            <div className="p-8 text-center">
              <p className="text-xs font-medium text-slate-700">
                {pickLang(lang, {
                  so: 'Wax dhaqdhaqaaq xisaabeed ah laguma helin raadhinta.',
                  en: 'No transactions match your search or filter.',
                  ar: 'لا توجد معاملات تطابق البحث أو التصفية.',
                  tr: 'Arama veya filtre ile eşleşen işlem yok.',
                })}
              </p>
              <button
                type="button"
                onClick={() => {
                  setLocalSearch('');
                  setTypeFilter('all');
                  if (onClearSearch) onClearSearch();
                }}
                className={`mt-3 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 ${division.accentBgClass}`}
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>{lang === 'so' ? 'Nadiifi' : 'Reset'}</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="px-4 py-2.5 font-semibold">Date</th>
                    <th className="px-4 py-2.5 font-semibold">Category</th>
                    <th className="px-4 py-2.5 font-semibold">Description</th>
                    <th className="px-4 py-2.5 font-semibold">Method</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-slate-500">
                        {b.createdAt.slice(0, 10)}
                      </td>
                      <td className="px-4 py-3 font-medium text-emerald-800">
                        Customer Booking ({b.referenceCode})
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {b.customerName} — {b.serviceItem}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {b.cardBrand ? (
                          <CardBrandBadge brand={b.cardBrand} last4={b.cardLast4} compact />
                        ) : (
                          b.paymentMethod
                        )}
                        {b.merchantTxId ? (
                          <span className="block font-mono text-[10px] text-teal-700">{b.merchantTxId}</span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-emerald-700">
                        +{formatCurrency(b.paidUsd, currency)}
                      </td>
                    </tr>
                  ))}

                  {filteredLedger.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-slate-500">
                        {entry.date}
                      </td>
                      <td
                        className={`px-4 py-3 font-medium ${
                          entry.type === 'income' ? 'text-emerald-800' : 'text-rose-800'
                        }`}
                      >
                        {entry.category}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{entry.description}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {entry.cardBrand ? (
                          <CardBrandBadge brand={entry.cardBrand} last4={entry.cardLast4} compact />
                        ) : (
                          entry.paymentMethod
                        )}
                        {entry.merchantTxId ? (
                          <span className="block font-mono text-[10px] text-teal-700">
                            {entry.merchantTxId}
                          </span>
                        ) : null}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                          entry.type === 'income' ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {entry.type === 'income' ? '+' : '-'}
                        {formatCurrency(entry.amountUsd, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
