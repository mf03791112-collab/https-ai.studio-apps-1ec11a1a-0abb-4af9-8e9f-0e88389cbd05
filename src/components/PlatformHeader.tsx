import React, { useMemo, useState } from 'react';
import {
  Bird,
  Calculator,
  CalendarPlus,
  LogIn,
  Menu,
  Moon,
  QrCode,
  Search,
  Sun,
  UserCheck,
  Zap,
} from 'lucide-react';
import { DIVISIONS, IMAGE_ASSETS } from '../data/divisions';
import { WORLD_COUNTRIES } from '../data/worldCountries';
import { CountryFlag } from './CountryFlag';
import type { BookingRequest, DivisionId, LanguageCode, WorldCountry } from '../types/agency';
import type { SafeAccountSummary } from '../utils/authLogic';
import {
  CURRENCY_LIST,
  getDivisionDisplayName,
  LANGUAGE_OPTIONS,
  pickLang,
  type CurrencyCode,
} from '../utils/international';
import { THEME_OPTIONS, type ThemeMode } from '../utils/theme';

interface PlatformHeaderProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  bookings: BookingRequest[];
  activeAccount?: SafeAccountSummary | null;
  onChangeLang: (lang: LanguageCode) => void;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onOpenMobileMenu: () => void;
  onOpenMerchantScan: () => void;
  onOpenCalculator?: () => void;
  onOpenAuth: () => void;
  onPrimaryRequestClick: () => void;
  onJumpToDivision: (divId: DivisionId, tab?: 'storefront' | 'records') => void;
  onSelectCountry: (country: WorldCountry) => void;
}

const THEME_ICONS: Record<ThemeMode, typeof Sun> = {
  light: Sun,
  white: Bird,
  dark: Moon,
};

const NEXT_THEME_MAP: Record<ThemeMode, ThemeMode> = {
  light: 'white',
  white: 'dark',
  dark: 'light',
};

export const PlatformHeader: React.FC<PlatformHeaderProps> = ({
  lang,
  currency,
  theme,
  onChangeTheme,
  bookings,
  activeAccount = null,
  onChangeLang,
  onChangeCurrency,
  onOpenMobileMenu,
  onOpenMerchantScan,
  onOpenCalculator,
  onOpenAuth,
  onPrimaryRequestClick,
  onJumpToDivision,
  onSelectCountry,
}) => {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { divisions: [], bookings: [], countries: [] };

    return {
      divisions: DIVISIONS.filter(
        (d) =>
          d.nameEn.toLowerCase().includes(q) ||
          d.nameSo.toLowerCase().includes(q) ||
          d.accountCode.toLowerCase().includes(q)
      ).slice(0, 4),
      bookings: bookings
        .filter(
          (b) =>
            b.customerName.toLowerCase().includes(q) ||
            b.referenceCode.toLowerCase().includes(q) ||
            b.destinationCountry.toLowerCase().includes(q) ||
            b.serviceItem.toLowerCase().includes(q)
        )
        .slice(0, 4),
      countries: WORLD_COUNTRIES.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.featuredHub && c.featuredHub.toLowerCase().includes(q))
      ).slice(0, 4),
    };
  }, [query, bookings]);

  const hasResults =
    searchResults.divisions.length > 0 ||
    searchResults.bookings.length > 0 ||
    searchResults.countries.length > 0;

  const ActiveThemeIcon = THEME_ICONS[theme];
  const currentThemeMeta = THEME_OPTIONS.find((opt) => opt.id === theme) ?? THEME_OPTIONS[0];

  const getShortThemeLabel = (id: ThemeMode) => {
    if (id === 'white') {
      return pickLang(lang, { so: 'White', en: 'White', ar: 'أبيض', tr: 'Beyaz' });
    }
    const opt = THEME_OPTIONS.find((t) => t.id === id);
    return opt ? opt.labels[lang] : id;
  };

  return (
    <header className="app-topbar sticky top-0 z-30 border-b border-slate-200 bg-white dark:border-[#243454] dark:bg-[#0c162c]">
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-1.5 sm:gap-2.5 px-2.5 sm:px-5 py-2 sm:py-2.5">
        {/* Left: Mobile drawer trigger + brand logo + desktop search */}
        <div className="flex items-center gap-1.5 shrink-0 sm:min-w-0 sm:flex-1 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label={pickLang(lang, {
              so: 'Fur liiska qaybaha',
              en: 'Open navigation sidebar',
              ar: 'افتح قائمة التنقل',
              tr: 'Menüyü aç',
            })}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#2a3c5e] dark:bg-[#13203d] dark:text-slate-200 dark:hover:bg-[#1b2d52] lg:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          <img
            src={IMAGE_ASSETS.brandLogo}
            alt="Al Jazeera Travel Agency"
            referrerPolicy="no-referrer"
            data-preserve-surface="true"
            className="h-7 w-10 shrink-0 rounded-md bg-white object-contain p-0.5 ring-1 ring-slate-200 lg:hidden"
          />

          {/* Desktop/Tablet Inline Search */}
          <div className="relative hidden sm:block w-full max-w-sm lg:max-w-md min-w-0">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={pickLang(lang, {
                so: 'Raadi qaybaha, codsiyada, ama waddamada',
                en: 'Search divisions, bookings, and countries',
                ar: 'ابحث عن الأقسام والحجوزات والدول',
                tr: 'Bölümleri, rezervasyonları ve ülkeleri ara',
              })}
              placeholder={pickLang(lang, {
                so: 'Raadi codsiyada, qaybaha, Turkiga, Somaliland...',
                en: 'Search divisions, bookings, Turkey, global...',
                ar: 'ابحث عن الحجوزات، تركيا، الدول...',
                tr: 'Bölüm, rezervasyon, Türkiye, ülke ara...',
              })}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none dark:border-[#2a3c5e] dark:bg-[#0a1428] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-[#0f1a33]"
            />

            {searchFocused && query.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-[#2a3c5e] dark:bg-[#0f1a33]">
                {!hasResults ? (
                  <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                    {pickLang(lang, {
                      so: 'Waxba lagama helin raadintaada.',
                      en: 'No matching divisions, bookings, or countries.',
                      ar: 'لا توجد نتائج مطابقة لبحثك.',
                      tr: 'Eşleşen sonuç bulunamadı.',
                    })}
                  </p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {searchResults.divisions.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onMouseDown={() => {
                          onJumpToDivision(d.id, 'storefront');
                          setQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-[#1a2a4a]"
                      >
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {d.numberLabel} · {getDivisionDisplayName(d, lang)}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          {d.accountCode}
                        </span>
                      </button>
                    ))}
                    {searchResults.bookings.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onMouseDown={() => {
                          onJumpToDivision(b.divisionId, 'records');
                          setQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-[#1a2a4a]"
                      >
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                          {b.customerName} — {b.serviceItem}
                        </span>
                        <span className="ml-2 shrink-0 font-mono text-[10px] text-sky-700 dark:text-sky-400">
                          {b.referenceCode}
                        </span>
                      </button>
                    ))}
                    {searchResults.countries.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onMouseDown={() => {
                          onSelectCountry(c);
                          setQuery('');
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-[#1a2a4a]"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <CountryFlag code={c.code} size="xs" />
                          <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                            {c.name}
                          </span>
                        </span>
                        <span className="shrink-0 text-[10px] text-slate-500 dark:text-slate-400">
                          {c.continent}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Theme Switcher (Light / White Light / Dark), Currency, Language, Auth, Calc, Scan, Request */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Desktop/Tablet 3-Mode Theme Switcher */}
          <div
            role="group"
            aria-label={pickLang(lang, {
              so: 'Midabka website-ka (Light, White Light, Dark)',
              en: 'Website theme (Light, White Light, Dark)',
              ar: 'لون الموقع (فاتح، أبيض ناصع، داكن)',
              tr: 'Site teması (Açık, Saf Beyaz, Koyu)',
            })}
            className="hidden sm:flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] dark:border-[#2a3c5e] dark:bg-[#13203d]"
          >
            {THEME_OPTIONS.map((opt) => {
              const Icon = THEME_ICONS[opt.id];
              const isActive = theme === opt.id;
              const activeStyles =
                opt.id === 'dark'
                  ? 'bg-[#081122] text-indigo-300 shadow-xs ring-1 ring-indigo-400/60'
                  : opt.id === 'white'
                  ? 'bg-amber-50 text-amber-600 shadow-xs ring-1 ring-amber-400/80 dark:bg-amber-400/15 dark:text-amber-300 dark:ring-amber-400/70'
                  : 'bg-sky-600 text-white shadow-xs ring-1 ring-sky-500/60';
              const inactiveIconColor =
                opt.id === 'dark'
                  ? 'text-indigo-500 dark:text-indigo-400'
                  : opt.id === 'white'
                  ? 'text-amber-500 dark:text-amber-400'
                  : 'text-sky-600 dark:text-sky-400';
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeTheme(opt.id)}
                  title={opt.labels[lang]}
                  aria-label={opt.labels[lang]}
                  aria-pressed={isActive}
                  className={`inline-flex items-center gap-1 rounded-md px-1.5 xl:px-2 py-1 font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? activeStyles
                      : 'text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${isActive ? '' : inactiveIconColor}`}
                    aria-hidden="true"
                  />
                  <span className="hidden 2xl:inline">{getShortThemeLabel(opt.id)}</span>
                </button>
              );
            })}
          </div>

          <label className="sr-only" htmlFor="header-currency-select">
            Display Currency
          </label>
          <select
            id="header-currency-select"
            value={currency}
            onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
            aria-label="Select international currency"
            className="rounded-lg border border-slate-200 bg-slate-50 px-1.5 sm:px-2 py-1.5 font-mono text-[10px] sm:text-[11px] font-semibold text-slate-800 focus:border-sky-600 focus:bg-white focus:outline-none dark:border-[#2a3c5e] dark:bg-[#13203d] dark:text-slate-100 dark:focus:border-sky-400"
          >
            {CURRENCY_LIST.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Language switch"
            className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[10px] sm:text-[11px] dark:border-[#2a3c5e] dark:bg-[#13203d]"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLang(opt.code)}
                title={opt.nativeLabel}
                aria-pressed={lang === opt.code}
                className={`rounded-md px-1 sm:px-2 py-1 font-semibold transition-colors whitespace-nowrap ${
                  lang === opt.code
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#081122] dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={
              activeAccount
                ? `${activeAccount.fullName} — Account`
                : pickLang(lang, {
                    so: 'Gal ama Sameyso Akoon',
                    en: 'Sign In or Sign Up',
                    ar: 'تسجيل الدخول أو إنشاء حساب',
                    tr: 'Giriş Yap veya Kayıt Ol',
                  })
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-1.5 sm:px-2.5 py-1.5 sm:py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeAccount
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-700/60 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-950'
                : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-[#2a3c5e] dark:bg-[#13203d] dark:text-slate-100 dark:hover:bg-[#1b2d52]'
            }`}
          >
            {activeAccount ? (
              <>
                <UserCheck className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span className="hidden md:inline max-w-[96px] truncate">
                  {activeAccount.fullName.split(/\s+/)[0]}
                </span>
              </>
            ) : (
              <>
                <LogIn className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" aria-hidden="true" />
                <span className="hidden md:inline">Sign In</span>
              </>
            )}
          </button>

          {onOpenCalculator && (
            <button
              type="button"
              onClick={onOpenCalculator}
              aria-label={pickLang(lang, {
                so: 'Fur Xisaabiyaha (Calculator)',
                en: 'Open Calculator',
                ar: 'افتح الحاسبة',
                tr: 'Hesap Makinesini Aç',
              })}
              title={pickLang(lang, {
                so: 'Xisaabiye & Sarif',
                en: 'Calculator & Currency',
                ar: 'الحاسبة والعملات',
                tr: 'Hesap Makinesi',
              })}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2 sm:px-2.5 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200 dark:hover:bg-amber-500/25 whitespace-nowrap shrink-0"
            >
              <Calculator className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300" aria-hidden="true" />
              <span className="hidden xl:inline">
                {pickLang(lang, { so: 'Xisaabiye', en: 'Calc', ar: 'حاسبة', tr: 'Hesap' })}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenMerchantScan}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-1.5 sm:px-3 py-1.5 sm:py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <Zap className="h-3.5 w-3.5 hidden sm:inline" aria-hidden="true" />
            <QrCode className="h-3.5 w-3.5 sm:hidden" aria-hidden="true" />
            <span className="hidden md:inline">Merchant Scan</span>
          </button>

          <button
            type="button"
            onClick={onPrimaryRequestClick}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-[#2a3c5e] dark:bg-[#13203d] dark:text-slate-100 dark:hover:bg-[#1b2d52] whitespace-nowrap shrink-0"
          >
            <CalendarPlus className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
            <span>
              {pickLang(lang, {
                so: 'Codsiga Cusub',
                en: 'New Request',
                ar: 'طلب جديد',
                tr: 'Yeni Talep',
              })}
            </span>
          </button>
        </div>

        {/* Mobile Full-Width Search Row + Compact Theme Cycle Button */}
        <div className="flex w-full items-center gap-2 sm:hidden">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={pickLang(lang, {
                so: 'Raadi qaybaha, codsiyada, ama waddamada',
                en: 'Search divisions, bookings, and countries',
                ar: 'ابحث عن الأقسام والحجوزات والدول',
                tr: 'Bölümleri, rezervasyonları ve ülkeleri ara',
              })}
              placeholder={pickLang(lang, {
                so: 'Raadi codsiyada, qaybaha, Turkiga...',
                en: 'Search divisions, bookings, Turkey...',
                ar: 'ابحث عن الحجوزات، تركيا، الدول...',
                tr: 'Bölüm, rezervasyon, Türkiye ara...',
              })}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none dark:border-[#2a3c5e] dark:bg-[#0a1428] dark:text-slate-100 dark:placeholder:text-slate-500"
            />

            {searchFocused && query.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-[#2a3c5e] dark:bg-[#0f1a33]">
                {!hasResults ? (
                  <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
                    {pickLang(lang, {
                      so: 'Waxba lagama helin raadintaada.',
                      en: 'No matching divisions, bookings, or countries.',
                      ar: 'لا توجد نتائج مطابقة لبحثك.',
                      tr: 'Eşleşen sonuç bulunamadı.',
                    })}
                  </p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {searchResults.divisions.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onMouseDown={() => {
                          onJumpToDivision(d.id, 'storefront');
                          setQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-[#1a2a4a]"
                      >
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {d.numberLabel} · {getDivisionDisplayName(d, lang)}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          {d.accountCode}
                        </span>
                      </button>
                    ))}
                    {searchResults.bookings.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onMouseDown={() => {
                          onJumpToDivision(b.divisionId, 'records');
                          setQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-[#1a2a4a]"
                      >
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                          {b.customerName} — {b.serviceItem}
                        </span>
                        <span className="ml-2 shrink-0 font-mono text-[10px] text-sky-700 dark:text-sky-400">
                          {b.referenceCode}
                        </span>
                      </button>
                    ))}
                    {searchResults.countries.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onMouseDown={() => {
                          onSelectCountry(c);
                          setQuery('');
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left hover:bg-slate-100 dark:hover:bg-[#1a2a4a]"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <CountryFlag code={c.code} size="xs" />
                          <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                            {c.name}
                          </span>
                        </span>
                        <span className="shrink-0 text-[10px] text-slate-500 dark:text-slate-400">
                          {c.continent}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onChangeTheme(NEXT_THEME_MAP[theme])}
            aria-label={`${pickLang(lang, {
              so: 'Beddel midabka',
              en: 'Switch theme',
              ar: 'تبديل اللون',
              tr: 'Tema değiştir',
            })}: ${currentThemeMeta.labels[lang]}`}
            title={currentThemeMeta.labels[lang]}
            className={`inline-flex h-[34px] shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
              theme === 'white'
                ? 'border-amber-400/80 bg-amber-50 text-amber-700 hover:bg-amber-100'
                : theme === 'dark'
                ? 'border-indigo-400/60 bg-[#081122] text-indigo-300 hover:bg-[#13203d]'
                : 'border-sky-300 bg-sky-50 text-sky-700 hover:bg-sky-100'
            }`}
          >
            <ActiveThemeIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{getShortThemeLabel(theme)}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
