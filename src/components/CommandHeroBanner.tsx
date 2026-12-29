import React from 'react';
import { CalendarCheck2, DollarSign, Globe, Megaphone, Palmtree, Plane, Plus, Wallet } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/divisions';
import type { LanguageCode } from '../types/agency';
import { formatCurrency, pickLang, type CurrencyCode } from '../utils/international';

interface CommandHeroBannerProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  totalRevenueUsd: number;
  netBalanceUsd: number;
  bookingCount: number;
  receivablesUsd: number;
  liveAdsCount: number;
  onNewRequest: () => void;
  onOpenTurkey: () => void;
  onOpenCountries: () => void;
}

export const CommandHeroBanner: React.FC<CommandHeroBannerProps> = ({
  lang,
  currency,
  totalRevenueUsd,
  netBalanceUsd,
  bookingCount,
  receivablesUsd,
  liveAdsCount,
  onNewRequest,
  onOpenTurkey,
  onOpenCountries,
}) => {
  return (
    <section
      aria-label="Agency Command Overview"
      className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1326] text-white"
    >
      {/* Background Atmospheric Horizon Image + Contrast Scrim */}
      <img
        src={IMAGE_ASSETS.commandHorizon}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#091124]/75 via-[#091124]/60 to-[#091124]/92"
      />
      {/* Subtle Live Aircraft Horizon Glide */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-3 overflow-hidden"
      >
        <div className="animate-flight-glide inline-flex items-center gap-2 text-sky-300/70">
          <span className="h-[1px] w-20 bg-gradient-to-r from-transparent to-sky-300/75" />
          <Plane className="h-4 w-4" />
        </div>
      </div>

      <div className="relative z-10 p-5 sm:p-7 space-y-6">
        {/* Top Greeting / Title & 3 Action Buttons */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-fit shrink-0 overflow-hidden rounded-xl bg-white p-1.5 sm:p-2 shadow-lg ring-1 ring-amber-400/70">
              <img
                src={IMAGE_ASSETS.brandLogo}
                alt="Al Jazeera Travel Agency official logo"
                referrerPolicy="no-referrer"
                className="h-16 sm:h-[76px] w-auto object-contain"
              />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-white text-balance sm:text-3xl">
                Al Jazeera Travel Agency
              </h1>
              <p className="mt-0.5 text-xs sm:text-sm font-semibold tracking-wide text-amber-300">
                Your World. Our Destination.
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-300">
                {pickLang(lang, {
                  so: 'Somalia · Somaliland & Caalamka — 7 Qaybood oo Xisaab Gooni ah, Turkey All-Inclusive & 195+ Waddan',
                  en: 'Global Travel Platform — 7 Independent Divisions, Turkey All-Inclusive & 195+ Countries',
                  ar: 'وكالة الجزيرة للسفر — ٧ أقسام مستقلة، رحلات تركيا الشاملة و١٩٥+ وجهة عالمية',
                  tr: 'Küresel Seyahat Platformu — 7 Bağımsız Bölüm, Türkiye Her Şey Dahil ve 195+ Ülke',
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onNewRequest}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {pickLang(lang, {
                  so: 'Codsi Cusub',
                  en: 'New Request',
                  ar: 'طلب جديد',
                  tr: 'Yeni Talep',
                })}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenTurkey}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-500 whitespace-nowrap"
            >
              <Palmtree className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {pickLang(lang, {
                  so: 'Turkiga All-Inclusive',
                  en: 'Turkey All-Inclusive',
                  ar: 'تركيا الشاملة',
                  tr: 'Türkiye Her Şey Dahil',
                })}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCountries}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {pickLang(lang, {
                  so: '195+ Waddan',
                  en: 'World Countries',
                  ar: '١٩٥+ دولة',
                  tr: '195+ Ülke',
                })}
              </span>
            </button>
          </div>
        </div>

        {/* 4 Glassmorphic Dark KPI Cards */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/45 p-4 backdrop-blur-sm">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-xs">
                <DollarSign className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold text-emerald-300">
                {pickLang(lang, {
                  so: '7 Xisaabood',
                  en: '7 Accounts',
                  ar: '٧ حسابات',
                  tr: '7 Hesap',
                })}
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-emerald-100">
              {formatCurrency(totalRevenueUsd, currency)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-emerald-200/85">
              {pickLang(lang, {
                so: 'Dakhliga La Ururiyay',
                en: 'Total Collected Revenue',
                ar: 'إجمالي الإيرادات المحصلة',
                tr: 'Toplam Tahsilat',
              })}
            </p>
          </div>

          <div className="rounded-xl border border-sky-400/35 bg-sky-950/45 p-4 backdrop-blur-sm">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500 text-white shadow-xs">
                <Wallet className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold text-sky-300">
                {pickLang(lang, {
                  so: 'Saafiga ah',
                  en: 'Net Equity',
                  ar: 'الصافي',
                  tr: 'Net Bakiye',
                })}
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-sky-100">
              {formatCurrency(netBalanceUsd, currency)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-sky-200/85">
              {pickLang(lang, {
                so: 'Hadhaaga 7-da Qaybood',
                en: 'Combined Net Balance',
                ar: 'الرصيد الصافي المجمع',
                tr: 'Toplam Net Bakiye',
              })}
            </p>
          </div>

          <div className="rounded-xl border border-violet-400/35 bg-violet-950/45 p-4 backdrop-blur-sm">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500 text-white shadow-xs">
                <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold text-violet-300">
                {pickLang(lang, {
                  so: 'Waqtiga Leh',
                  en: 'Time Windows',
                  ar: 'الفترات الزمنية',
                  tr: 'Zaman Pencereleri',
                })}
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-violet-100">
              {bookingCount}
            </p>
            <p className="mt-0.5 text-xs font-medium text-violet-200/85">
              {pickLang(lang, {
                so: 'Codsiyada Kaydsan',
                en: 'Active Customer Bookings',
                ar: 'الحجوزات النشطة',
                tr: 'Aktif Müşteri Rezervasyonları',
              })}
            </p>
          </div>

          <div className="rounded-xl border border-amber-400/35 bg-amber-950/45 p-4 backdrop-blur-sm">
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-slate-950 shadow-xs">
                <Megaphone className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold text-amber-300 tabular-nums">
                {liveAdsCount}{' '}
                {pickLang(lang, {
                  so: 'Postiyo',
                  en: 'Live Ads',
                  ar: 'إعلانات',
                  tr: 'Canlı İlan',
                })}
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-amber-100">
              {formatCurrency(receivablesUsd, currency)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-amber-200/85">
              {pickLang(lang, {
                so: 'Lacagta Maqan (Receivables)',
                en: 'Pending Receivables',
                ar: 'المستحقات المعلقة',
                tr: 'Bekleyen Alacaklar',
              })}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
