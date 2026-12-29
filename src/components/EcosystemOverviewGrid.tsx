import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  Clock,
  Hotel,
  Landmark,
  Megaphone,
  Package,
  Plane,
  QrCode,
  Search,
  Store,
  X,
} from 'lucide-react';
import { DIVISIONS } from '../data/divisions';
import type {
  BookingRequest,
  DivisionConfig,
  DivisionId,
  LanguageCode,
  LedgerEntry,
  PromoPost,
} from '../types/agency';
import { computeDivisionAccountSummary, computeTimeWindowStatus } from '../utils/agencyLogic';
import { filterDivisions } from '../utils/divisionSearch';
import {
  formatCurrency,
  getDivisionDisplayName,
  pickLang,
  type CurrencyCode,
} from '../utils/international';
import { getDivisionMerchantProfile } from '../utils/merchantScan';

interface EcosystemOverviewGridProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  activeDivisionId: DivisionId;
  bookings: BookingRequest[];
  ledgerEntries: LedgerEntry[];
  promoPosts: PromoPost[];
  onSelectDivisionCard: (divisionId: DivisionId) => void;
  onViewAllAccounts: () => void;
  onOpenBookingRecord: (divisionId: DivisionId) => void;
}

export const DIVISION_ICONS: Record<DivisionId, typeof Landmark> = {
  'hajj-umrah': Landmark,
  cargo: Package,
  'booking-hotel': Hotel,
  'real-estate': Building2,
  'car-sale-rental': Car,
  'travel-scholarship-health': Plane,
  'showroom-marketing': Store,
};

function DivisionCardMedia({
  division,
  lang,
  merchantCode,
  liveAds,
  isSelected,
}: {
  division: DivisionConfig;
  lang: LanguageCode;
  merchantCode: string;
  liveAds: number;
  isSelected: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const Icon = DIVISION_ICONS[division.id];

  return (
    <div
      className="relative h-28 w-full overflow-hidden"
      style={{ backgroundColor: division.accentHex }}
    >
      {division.heroImageUrl && !imgFailed ? (
        <img
          src={division.heroImageUrl}
          alt={getDivisionDisplayName(division, lang)}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : null}

      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-t ${division.heroScrimClass}`}
      />

      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 bg-black/30 text-white backdrop-blur-xs">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>

        <span className="rounded-md bg-slate-950/55 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-white backdrop-blur-xs">
          {division.numberLabel} · #{merchantCode}
        </span>
      </div>

      <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
        <p className="truncate font-display text-sm font-bold text-white drop-shadow-xs">
          {getDivisionDisplayName(division, lang)}
        </p>
        <span className="shrink-0 font-mono text-[10px] font-medium text-white/90 tabular-nums">
          {liveAds}{' '}
          {pickLang(lang, {
            so: 'ad',
            en: 'live',
            ar: 'إعلان',
            tr: 'ilan',
          })}
        </span>
      </div>
    </div>
  );
}

export const EcosystemOverviewGrid: React.FC<EcosystemOverviewGridProps> = ({
  lang,
  currency,
  activeDivisionId,
  bookings,
  ledgerEntries,
  promoPosts,
  onSelectDivisionCard,
  onViewAllAccounts,
  onOpenBookingRecord,
}) => {
  const [divisionQuery, setDivisionQuery] = useState('');

  const visibleDivisions = useMemo(
    () =>
      filterDivisions(DIVISIONS, divisionQuery, (div) => {
        const merchant = getDivisionMerchantProfile(div);
        return [
          merchant.merchantCode,
          merchant.zaadUssd,
          merchant.edahabUssd,
          merchant.waafiCode,
          getDivisionDisplayName(div, 'ar'),
          getDivisionDisplayName(div, 'tr'),
        ];
      }),
    [divisionQuery]
  );

  // Build real recent activity items from bookings & ledger entries
  const activityItems = [
    ...bookings.map((b) => {
      const div = DIVISIONS.find((d) => d.id === b.divisionId);
      const tw = computeTimeWindowStatus(b.bookedStartAt, b.expiresAt);
      const isMscan = Boolean(b.merchantTxId);
      return {
        id: b.id,
        divisionId: b.divisionId,
        sortKey: b.createdAt,
        title: isMscan
          ? `Merchant Scan · ${b.customerName}`
          : `${b.customerName} · ${b.referenceCode}`,
        subtitle: `${b.serviceItem} (${b.originCity} → ${b.destinationCity})`,
        meta: `${div ? getDivisionDisplayName(div, lang) : ''} · ${
          div?.accountCode ?? ''
        } · ${formatCurrency(b.paidUsd, currency)} / ${formatCurrency(b.amountUsd, currency)}`,
        dateLabel: b.createdAt.slice(0, 10),
        stateLabel: lang === 'so' ? tw.remainingLabelSo : tw.remainingLabelEn,
        kind: isMscan
          ? ('scan' as const)
          : tw.state === 'expiring_soon'
          ? ('warn' as const)
          : ('booking' as const),
      };
    }),
    ...ledgerEntries.slice(0, 5).map((l) => {
      const div = DIVISIONS.find((d) => d.id === l.divisionId);
      return {
        id: l.id,
        divisionId: l.divisionId,
        sortKey: l.date,
        title: `${l.category} · ${l.paymentMethod}`,
        subtitle: l.description,
        meta: `${div?.accountCode ?? ''} · ${l.type === 'income' ? '+' : '-'}${formatCurrency(
          l.amountUsd,
          currency
        )}`,
        dateLabel: l.date,
        stateLabel: l.merchantTxId || l.paymentMethod,
        kind: l.merchantTxId ? ('scan' as const) : ('ledger' as const),
      };
    }),
  ]
    .sort((a, b) => (a.sortKey < b.sortKey ? 1 : -1))
    .slice(0, 8);

  return (
    <section
      aria-label="Al Jazeera Ecosystem and Recent Activity"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      {/* Left 8-Column Ecosystem Grid */}
      <div className="lg:col-span-8 space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="bg-gradient-to-r from-sky-800 via-teal-700 to-indigo-800 bg-clip-text font-display text-lg font-extrabold text-transparent">
              {pickLang(lang, {
                so: 'Nidaamka Al Jazeera (7-da Qaybood)',
                en: 'Al Jazeera Ecosystem (7 Divisions)',
                ar: 'منظومة الجزيرة (٧ أقسام)',
                tr: 'Al Jazeera Ekosistemi (7 Bölüm)',
              })}
            </h2>
            <p className="text-xs font-medium text-slate-600">
              {pickLang(lang, {
                so: 'Mid walba wuxuu leeyahay midab u gaar ah, sawir u gaar ah, xisaab gooniya & baadhitaan toos ah.',
                en: 'Each division features its own signature color theme, dedicated photography, isolated account, and live search.',
                ar: 'لكل قسم لونه المميز وصورته الخاصة وحسابه المستقل وبحثه المباشر.',
                tr: 'Her bölümün kendine özgü renk teması, fotoğrafı, bağımsız hesabı ve canlı araması vardır.',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={onViewAllAccounts}
            className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 whitespace-nowrap shrink-0"
          >
            <span>
              {pickLang(lang, {
                so: 'Eeg Xisaabaadka',
                en: 'View All Accounts',
                ar: 'عرض جميع الحسابات',
                tr: 'Tüm Hesapları Gör',
              })}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Ecosystem Division Search Bar */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={divisionQuery}
              onChange={(e) => setDivisionQuery(e.target.value)}
              placeholder={pickLang(lang, {
                so: 'Raadi qaybta: Haj & Omrah, Cargo, Hotels, Real Estate, Cars, Tickets/Visa/Scholarship/Tourism/Health, Carwooyinka...',
                en: 'Search divisions by name, service, account code, or merchant #...',
                ar: 'ابحث عن القسم بالاسم أو الخدمة أو رمز الحساب أو رقم التاجر...',
                tr: 'Bölüm adı, hizmet, hesap kodu veya işyeri # ile ara...',
              })}
              aria-label={pickLang(lang, {
                so: 'Raadi 7-da qaybood',
                en: 'Search the 7 divisions',
                ar: 'ابحث في الأقسام السبعة',
                tr: '7 bölümde ara',
              })}
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/15"
            />
            {divisionQuery && (
              <button
                type="button"
                onClick={() => setDivisionQuery('')}
                aria-label="Clear division search"
                className="absolute right-2.5 top-2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="shrink-0 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 font-mono text-[11px] font-bold tabular-nums text-sky-800">
            {visibleDivisions.length}/{DIVISIONS.length}{' '}
            {pickLang(lang, {
              so: 'qaybood',
              en: 'systems',
              ar: 'أقسام',
              tr: 'sistem',
            })}
          </p>
        </div>

        {visibleDivisions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-700">
              {pickLang(lang, {
                so: `Qayb laguma helin raadhinta "${divisionQuery}".`,
                en: `No division matches "${divisionQuery}".`,
                ar: `لا يوجد قسم يطابق "${divisionQuery}".`,
                tr: `"${divisionQuery}" ile eşleşen bölüm yok.`,
              })}
            </p>
            <button
              type="button"
              onClick={() => setDivisionQuery('')}
              className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {pickLang(lang, {
                so: 'Muuji Dhammaan 7-da',
                en: 'Show All 7 Divisions',
                ar: 'عرض جميع الأقسام السبعة',
                tr: 'Tüm 7 Bölümü Göster',
              })}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {visibleDivisions.map((div, idx) => {
              const summary = computeDivisionAccountSummary(div.id, bookings, ledgerEntries);
              const liveAds = promoPosts.filter((p) => p.divisionId === div.id && p.published).length;
              const merchant = getDivisionMerchantProfile(div);
              const isSelected = div.id === activeDivisionId;
              const isTrailingOddCard =
                visibleDivisions.length % 2 === 1 && idx === visibleDivisions.length - 1;

              return (
                <button
                  key={div.id}
                  type="button"
                  onClick={() => onSelectDivisionCard(div.id)}
                  aria-pressed={isSelected}
                  className={`group flex flex-col overflow-hidden rounded-xl border bg-white text-left transition-all ${
                    isTrailingOddCard ? 'sm:col-span-2' : ''
                  } ${
                    isSelected
                      ? `${div.activeRingClass} shadow-sm`
                      : `border-slate-200 ${div.hoverBorderClass} hover:shadow-sm`
                  }`}
                >
                  <DivisionCardMedia
                    division={div}
                    lang={lang}
                    merchantCode={merchant.merchantCode}
                    liveAds={liveAds}
                    isSelected={isSelected}
                  />

                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className={`font-mono font-semibold ${div.accentTextClass}`}>
                          {div.accountCode}
                        </span>
                        <span className="text-slate-400">
                          {div.catalog.length}{' '}
                          {pickLang(lang, { so: 'adeeg', en: 'offers', ar: 'عروض', tr: 'paket' })}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {lang === 'so' ? div.taglineSo : div.taglineEn}
                      </p>
                    </div>

                    <div className="mt-3.5 flex items-end justify-between gap-2 border-t border-slate-100 pt-3">
                      <div className="flex items-center gap-4">
                        <div>
                          <p className={`font-mono text-sm font-bold tabular-nums ${div.accentTextClass}`}>
                            {formatCurrency(summary.netBalanceUsd, currency)}
                          </p>
                          <p className="text-[10px] font-medium text-slate-500">
                            {pickLang(lang, {
                              so: 'Hadhaaga',
                              en: 'Net Balance',
                              ar: 'الصافي',
                              tr: 'Net Bakiye',
                            })}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-sm font-bold tabular-nums text-indigo-800">
                            {summary.bookingCount}
                          </p>
                          <p className="text-[10px] font-medium text-slate-500">
                            {pickLang(lang, {
                              so: 'Codsiyo',
                              en: 'Bookings',
                              ar: 'الحجوزات',
                              tr: 'Talepler',
                            })}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition-colors ${
                          isSelected
                            ? `${div.accentBgClass} text-white shadow-2xs`
                            : `${div.softBgClass} ${div.accentTextClass}`
                        }`}
                      >
                        {isSelected
                          ? pickLang(lang, { so: 'Furan', en: 'Active', ar: 'مفتوح', tr: 'Açık' })
                          : pickLang(lang, { so: 'Fur →', en: 'Open →', ar: 'فتح ←', tr: 'Aç →' })}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right 4-Column Recent Activity Rail */}
      <aside className="lg:col-span-4 lg:sticky lg:top-20 lg:self-start">
        <div className="relative flex flex-col overflow-hidden rounded-xl border border-indigo-200/80 bg-white shadow-2xs">
          <span
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-sky-500 via-indigo-500 to-teal-500"
          />
          <div className="flex items-center justify-between border-b border-indigo-100/80 bg-gradient-to-r from-sky-50/70 to-indigo-50/50 px-4 py-3.5">
            <div>
              <h2 className="font-display text-sm font-bold text-indigo-950">
                {pickLang(lang, {
                  so: 'Dhaqdhaqaaqa Ugu Dambeeyay',
                  en: 'Recent Activity',
                  ar: 'النشاط الأخير',
                  tr: 'Son İşlemler',
                })}
              </h2>
              <p className="text-[11px] font-medium text-indigo-700/80">
                {pickLang(lang, {
                  so: 'Codsiyada, lacagaha & Merchant Scan',
                  en: 'Real updates across all 7 divisions',
                  ar: 'تحديثات فورية عبر الأقسام السبعة',
                  tr: '7 bölümdeki güncel hareketler',
                })}
              </p>
            </div>
            <span className="rounded-md bg-teal-600 px-2 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums shadow-2xs">
              {bookings.length}{' '}
              {pickLang(lang, { so: 'Codsi', en: 'Total', ar: 'إجمالي', tr: 'Toplam' })}
            </span>
          </div>

          <div className="flex-1 divide-y divide-slate-100">
            {activityItems.map((item) => {
              const div = DIVISIONS.find((d) => d.id === item.divisionId);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenBookingRecord(item.divisionId)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50"
                >
                  <span className="mt-0.5 shrink-0">
                    {item.kind === 'scan' ? (
                      <QrCode className="h-4 w-4 text-teal-700" aria-hidden="true" />
                    ) : item.kind === 'warn' ? (
                      <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
                    ) : item.kind === 'ledger' ? (
                      <Megaphone className={`h-4 w-4 ${div?.accentTextClass ?? 'text-sky-700'}`} aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className={`h-4 w-4 ${div?.accentTextClass ?? 'text-emerald-700'}`} aria-hidden="true" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <span className="shrink-0 font-mono text-[10px] tabular-nums text-slate-400">
                        {item.dateLabel}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-600">
                      {item.subtitle}
                    </p>
                    <p className="mt-1 truncate font-mono text-[10px] text-slate-500">
                      <span className={`font-semibold ${div?.accentTextClass ?? ''}`}>
                        {div?.accountCode}
                      </span>{' '}
                      · {item.stateLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-100 px-4 py-3 text-center">
            <button
              type="button"
              onClick={onViewAllAccounts}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
            >
              <span>
                {pickLang(lang, {
                  so: 'Eeg Dhammaan Dhaqdhaqaaqa',
                  en: 'View All Activity',
                  ar: 'عرض كل النشاطات',
                  tr: 'Tüm Hareketleri Gör',
                })}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </section>
  );
};
