import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DIVISIONS } from '../data/divisions';
import type {
  BookingRequest,
  DivisionId,
  LanguageCode,
  LedgerEntry,
} from '../types/agency';
import { computeAllDivisionsSummary } from '../utils/agencyLogic';
import {
  formatCurrency,
  getDivisionDisplayName,
  pickLang,
  type CurrencyCode,
} from '../utils/international';

interface AgencyAccountsViewProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  bookings: BookingRequest[];
  ledgerEntries: LedgerEntry[];
  onOpenDivisionAccount: (divisionId: DivisionId) => void;
}

export const AgencyAccountsView: React.FC<AgencyAccountsViewProps> = ({
  lang,
  currency,
  bookings,
  ledgerEntries,
  onOpenDivisionAccount,
}) => {
  const summaries = computeAllDivisionsSummary(DIVISIONS, bookings, ledgerEntries);

  const totals = summaries.reduce(
    (acc, s) => ({
      collected: acc.collected + s.totalRevenueUsd,
      receivables: acc.receivables + s.outstandingReceivablesUsd,
      expenses: acc.expenses + s.totalExpensesUsd,
      net: acc.net + s.netBalanceUsd,
      bookings: acc.bookings + s.bookingCount,
    }),
    { collected: 0, receivables: 0, expenses: 0, net: 0, bookings: 0 }
  );

  return (
    <section aria-label="7 Independent Division Accounts" className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6">
        <p className="text-xs font-semibold text-teal-800">
          {pickLang(lang, {
            so: 'Xisaabaadka Gooni-goonida ah ee 7-da Qaybood',
            en: 'Isolated Financial Ledgers Across All 7 Divisions',
            ar: 'السجلات المالية المستقلة للأقسام السبعة',
            tr: '7 Bölümün Bağımsız Finansal Defterleri',
          })}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {pickLang(lang, {
            so: 'Warbixinta Xisaabaadka Shirkadda Al Jazeera',
            en: 'Al Jazeera Travel — 7 Division Accounts',
            ar: 'وكالة الجزيرة للسفر — حسابات الأقسام السبعة',
            tr: 'Al Jazeera Travel — 7 Bölüm Hesapları',
          })}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          {pickLang(lang, {
            so: 'Qayb kastaa waxay leedahay xisaab u gaar ah, kaydin u gaar ah, lacag-bixin, iyo boor xayeysiis (Background Dash) oo aan ku dhex milmin qaybaha kale.',
            en: 'Each of the 7 divisions maintains its own independent account code, payment receivables, expense ledger, and net balance.',
            ar: 'يحتفظ كل قسم برمز حساب مستقل ومستحقات وسجل نفقات ورصيد صافي خاص به.',
            tr: '7 bölümün her biri bağımsız hesap koduna, alacak takibine, gider defterine ve net bakiyeye sahiptir.',
          })}
        </p>
      </div>

      {/* Consolidated Strip */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="relative overflow-hidden rounded-xl border border-sky-200 bg-sky-50/50 p-4 pt-5">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-sky-600" />
          <p className="text-xs font-semibold text-sky-800">
            {lang === 'so' ? 'Dakhliga La Ururiyay (7 Qaybood)' : 'Total Collected Revenue'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-sky-950">
            {formatCurrency(totals.collected, currency)}
          </p>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-amber-200 bg-amber-50/50 p-4 pt-5">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-amber-500" />
          <p className="text-xs font-semibold text-amber-800">
            {lang === 'so' ? 'Lacagaha Maqan (Receivables)' : 'Pending Receivables'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700">
            {formatCurrency(totals.receivables, currency)}
          </p>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-rose-200 bg-rose-50/50 p-4 pt-5">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-rose-600" />
          <p className="text-xs font-semibold text-rose-800">
            {lang === 'so' ? 'Kharashaadka Qaybaha' : 'Total Division Expenses'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-700">
            {formatCurrency(totals.expenses, currency)}
          </p>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 pt-5">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-emerald-600" />
          <p className="text-xs font-semibold text-emerald-800">
            {lang === 'so' ? 'Faa’iidada Saafiga ah' : 'Combined Net Balance'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700">
            {formatCurrency(totals.net, currency)}
          </p>
        </div>
      </div>

      {/* Separate Ledger Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-indigo-100 bg-gradient-to-r from-slate-50 via-indigo-50/60 to-teal-50/60 text-slate-700">
                <th className="px-4 py-3 font-bold text-indigo-900">{lang === 'so' ? 'Qaybta' : 'Division'}</th>
                <th className="px-4 py-3 font-bold text-violet-800">{lang === 'so' ? 'Koodhka Xisaabta' : 'Account Code'}</th>
                <th className="px-4 py-3 text-right font-bold text-slate-700">{lang === 'so' ? 'Codsiyada' : 'Records'}</th>
                <th className="px-4 py-3 text-right font-bold text-sky-800">{lang === 'so' ? 'La Bixiyay' : 'Collected'}</th>
                <th className="px-4 py-3 text-right font-bold text-amber-800">{lang === 'so' ? 'Hadhay' : 'Receivables'}</th>
                <th className="px-4 py-3 text-right font-bold text-rose-800">{lang === 'so' ? 'Kharash' : 'Expenses'}</th>
                <th className="px-4 py-3 text-right font-bold text-emerald-800">{lang === 'so' ? 'Hadhaaga Saafiga' : 'Net Balance'}</th>
                <th className="px-4 py-3 text-right font-bold text-indigo-900">{lang === 'so' ? 'Fur' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DIVISIONS.map((div, idx) => {
                const s = summaries[idx];
                return (
                  <tr key={div.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold text-white shadow-2xs ${div.accentBgClass}`}
                        >
                          {div.numberLabel}
                        </span>
                        <div>
                          <p className={`font-bold ${div.accentTextClass}`}>
                            {getDivisionDisplayName(div, lang)}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            <span className="font-semibold text-emerald-700">{s.activeTimeCount} active</span> ·{' '}
                            <span className="font-semibold text-amber-700">{s.expiringSoonCount} expiring</span> ·{' '}
                            <span className="font-semibold text-rose-600">{s.expiredCount} expired</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={`px-4 py-3.5 font-mono text-[11px] font-semibold ${div.accentTextClass}`}>
                      {div.accountCode}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums text-indigo-800">
                      {s.bookingCount}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums text-sky-800">
                      {formatCurrency(s.totalRevenueUsd, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums text-amber-700">
                      {formatCurrency(s.outstandingReceivablesUsd, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums text-rose-700">
                      {formatCurrency(s.totalExpensesUsd, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums text-emerald-700">
                      {formatCurrency(s.netBalanceUsd, currency)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenDivisionAccount(div.id)}
                        className={`inline-flex items-center gap-1 rounded-md border border-transparent px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${div.softBgClass} ${div.accentTextClass} hover:opacity-90`}
                      >
                        <span>{lang === 'so' ? 'Xisaabta' : 'Open Ledger'}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
