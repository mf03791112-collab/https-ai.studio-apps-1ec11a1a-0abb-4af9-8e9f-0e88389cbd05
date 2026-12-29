import React from 'react';
import {
  Archive,
  Bird,
  Calculator,
  CalendarPlus,
  ChevronLeft,
  CreditCard,
  Crown,
  Globe,
  Home,
  Layers,
  LogIn,
  Megaphone,
  Moon,
  Palmtree,
  QrCode,
  Radar,
  RotateCcw,
  Server,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { DIVISIONS, IMAGE_ASSETS } from '../data/divisions';
import type {
  BookingRequest,
  DivisionId,
  LanguageCode,
  LedgerEntry,
  MainSection,
  WorkspaceTab,
} from '../types/agency';
import { computeDivisionAccountSummary } from '../utils/agencyLogic';
import {
  getUserInitials,
  resolveActiveAccount,
  type AccountScope,
  type ActiveSessionsMap,
  type StoredAccount,
} from '../utils/authLogic';
import {
  formatCurrency,
  getDivisionDisplayName,
  pickLang,
  type CurrencyCode,
} from '../utils/international';
import { THEME_OPTIONS, type ThemeMode } from '../utils/theme';

interface PlatformSidebarProps {
  activeSection: MainSection;
  activeDivisionId: DivisionId;
  activeTab: WorkspaceTab;
  lang: LanguageCode;
  currency: CurrencyCode;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  bookings: BookingRequest[];
  ledgerEntries: LedgerEntry[];
  accounts?: StoredAccount[];
  sessions?: ActiveSessionsMap;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectSection: (section: MainSection) => void;
  onSelectDivision: (divisionId: DivisionId, tab?: WorkspaceTab) => void;
  onSelectWorkspaceTab: (tab: WorkspaceTab) => void;
  onOpenMerchantScan: () => void;
  onOpenCardPayment: () => void;
  onOpenCalculator?: () => void;
  onOpenAuth?: (scope: AccountScope) => void;
  onResetDemo: () => void;
}

const THEME_ICONS: Record<ThemeMode, typeof Sun> = {
  light: Sun,
  white: Bird,
  dark: Moon,
};

export const PlatformSidebar: React.FC<PlatformSidebarProps> = ({
  activeSection,
  activeDivisionId,
  activeTab,
  lang,
  currency,
  theme,
  onChangeTheme,
  bookings,
  ledgerEntries,
  accounts = [],
  sessions = {},
  mobileOpen,
  onCloseMobile,
  onSelectSection,
  onSelectDivision,
  onSelectWorkspaceTab,
  onOpenMerchantScan,
  onOpenCardPayment,
  onOpenCalculator,
  onOpenAuth,
  onResetDemo,
}) => {
  const globalUser = resolveActiveAccount(accounts, sessions, 'global');
  const isWhite = theme === 'white';
  const primaryNav: Array<{
    id: MainSection;
    label: string;
    icon: typeof Home;
    badge?: string;
    iconColor: string;
    activeClass: string;
    badgeClass: string;
  }> = [
    {
      id: 'home',
      label: pickLang(lang, {
        so: 'Bogga Hore',
        en: 'Home',
        ar: 'الصفحة الرئيسية',
        tr: 'Ana Sayfa',
      }),
      icon: Home,
      iconColor: 'text-amber-300',
      activeClass: 'bg-amber-500 text-slate-950 font-semibold shadow-xs shadow-amber-900/40',
      badgeClass: 'bg-amber-500/20 text-amber-300',
    },
    {
      id: 'turkey',
      label: pickLang(lang, {
        so: 'Turkiga All-Inclusive',
        en: 'Turkey All-Inclusive',
        ar: 'تركيا الشاملة',
        tr: 'Türkiye Her Şey Dahil',
      }),
      icon: Palmtree,
      iconColor: 'text-rose-400',
      activeClass: 'bg-rose-600 text-white font-semibold shadow-xs shadow-rose-900/40',
      badgeClass: 'bg-rose-500/20 text-rose-300',
    },
    {
      id: 'countries',
      label: pickLang(lang, {
        so: 'Waddamada Caalamka',
        en: 'World Countries',
        ar: 'دول العالم',
        tr: 'Dünya Ülkeleri',
      }),
      icon: Globe,
      badge: '195',
      iconColor: 'text-emerald-400',
      activeClass: 'bg-emerald-600 text-white font-semibold shadow-xs shadow-emerald-900/40',
      badgeClass: 'bg-emerald-500/20 text-emerald-300',
    },
    {
      id: 'radar',
      label: pickLang(lang, {
        so: 'Radar-ka Diyaaradaha',
        en: 'Live Flight Radar',
        ar: 'رادار الطيران المباشر',
        tr: 'Canlı Uçuş Radarı',
      }),
      icon: Radar,
      badge: 'LIVE',
      iconColor: 'text-teal-400',
      activeClass: 'bg-teal-600 text-white font-semibold shadow-xs shadow-teal-900/40',
      badgeClass: 'bg-teal-500/20 text-teal-300',
    },
    {
      id: 'marhaba',
      label: pickLang(lang, {
        so: 'Marhaba Service',
        en: 'Marhaba Service',
        ar: 'خدمة مرحبا',
        tr: 'Marhaba Hizmeti',
      }),
      icon: Crown,
      badge: 'VIP',
      iconColor: 'text-amber-300',
      activeClass: 'bg-amber-500 text-slate-950 font-semibold shadow-xs shadow-amber-900/40',
      badgeClass: 'bg-amber-500/20 text-amber-300',
    },
    {
      id: 'advertising',
      label: pickLang(lang, {
        so: 'Xayeysiiska & Brand',
        en: 'Advertising & Brand',
        ar: 'الإعلانات والعلامة',
        tr: 'Reklam & Marka',
      }),
      icon: Megaphone,
      badge: 'ADS',
      iconColor: 'text-pink-400',
      activeClass: 'bg-pink-600 text-white font-semibold shadow-xs shadow-pink-900/40',
      badgeClass: 'bg-pink-500/20 text-pink-300',
    },
    {
      id: 'cards',
      label: pickLang(lang, {
        so: 'Mastercard & Visa Card',
        en: 'Mastercard & Visa',
        ar: 'ماستركارد وفيزا',
        tr: 'Mastercard & Visa',
      }),
      icon: CreditCard,
      badge: 'PAY',
      iconColor: 'text-amber-400',
      activeClass: 'bg-amber-600 text-white font-semibold shadow-xs shadow-amber-900/40',
      badgeClass: 'bg-amber-500/20 text-amber-300',
    },
    {
      id: 'accounts',
      label: pickLang(lang, {
        so: 'Xisaabaadka (7)',
        en: 'Agency Accounts',
        ar: 'الحسابات (٧)',
        tr: 'Bölüm Hesapları',
      }),
      icon: Calculator,
      iconColor: 'text-violet-400',
      activeClass: 'bg-violet-600 text-white font-semibold shadow-xs shadow-violet-900/40',
      badgeClass: 'bg-violet-500/20 text-violet-300',
    },
    {
      id: 'global-setup',
      label: pickLang(lang, {
        so: 'Google, Domain & Hosting',
        en: 'Google, Domain & Hosting',
        ar: 'Google والنطاق والاستضافة',
        tr: 'Google, Alan Adı & Hosting',
      }),
      icon: Server,
      badge: 'SEO',
      iconColor: 'text-cyan-400',
      activeClass: 'bg-cyan-600 text-white font-semibold shadow-xs shadow-cyan-900/40',
      badgeClass: 'bg-cyan-500/20 text-cyan-300',
    },
  ];

  const workspaceModules: Array<{
    id: WorkspaceTab;
    label: string;
    icon: typeof Layers;
    iconColor: string;
  }> = [
    {
      id: 'storefront',
      label: pickLang(lang, {
        so: 'Xayeysiiska & Adeegga',
        en: 'Storefront & Offers',
        ar: 'العروض والخدمات',
        tr: 'Vitrin ve Teklifler',
      }),
      icon: Layers,
      iconColor: 'text-sky-400',
    },
    {
      id: 'request',
      label: pickLang(lang, {
        so: 'Codsiga & Waqtiga',
        en: 'Customer Request',
        ar: 'طلب العميل',
        tr: 'Müşteri Talebi',
      }),
      icon: CalendarPlus,
      iconColor: 'text-indigo-400',
    },
    {
      id: 'records',
      label: pickLang(lang, {
        so: 'Kaydinta & Lacagta',
        en: 'Saved Records & Pay',
        ar: 'السجلات والمدفوعات',
        tr: 'Kayıtlar ve Ödeme',
      }),
      icon: Archive,
      iconColor: 'text-emerald-400',
    },
    {
      id: 'account',
      label: pickLang(lang, {
        so: 'Xisaabta Qaybta',
        en: 'Division Ledger',
        ar: 'دفتر القسم',
        tr: 'Bölüm Defteri',
      }),
      icon: Calculator,
      iconColor: 'text-violet-400',
    },
    {
      id: 'ads',
      label: pickLang(lang, {
        so: 'Backroud Dash (Ads)',
        en: 'Background Ad Dash',
        ar: 'لوحة الإعلانات',
        tr: 'Reklam Panosu',
      }),
      icon: Megaphone,
      iconColor: 'text-pink-400',
    },
  ];

  const sidebarContent = (
    <div
      className={`flex h-full flex-col transition-colors duration-200 ${
        isWhite ? 'bg-white text-slate-700' : 'bg-[#0c1427] text-slate-300'
      }`}
    >
      {/* Brand Lockup */}
      <div
        className={`flex items-center justify-between gap-2 border-b px-3.5 py-3.5 ${
          isWhite ? 'border-slate-200' : 'border-slate-800/80'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onSelectSection('home');
            onCloseMobile();
          }}
          data-preserve-surface="true"
          className={`flex-1 min-w-0 overflow-hidden rounded-xl bg-white px-2.5 py-2 shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
            isWhite ? 'ring-1 ring-slate-200' : 'ring-1 ring-amber-400/60'
          }`}
        >
          <img
            src={IMAGE_ASSETS.brandLogo}
            alt="Al Jazeera Travel Agency logo"
            referrerPolicy="no-referrer"
            className="mx-auto h-auto max-h-[84px] w-full object-contain"
          />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className={`rounded-md p-1 lg:hidden ${
            isWhite
              ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <span
          className={`hidden rounded-md p-1 lg:inline-flex ${
            isWhite ? 'text-slate-400' : 'text-slate-500'
          }`}
          aria-hidden="true"
        >
          <ChevronLeft className="h-4 w-4" />
        </span>
      </div>

      {/* Scrollable Navigation Body */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {/* Compact Platform Scope Box */}
        <div
          className={`rounded-xl border p-3 ${
            isWhite
              ? 'border-slate-200 bg-slate-50/90'
              : 'border-sky-500/25 bg-gradient-to-br from-slate-900 to-indigo-950/70'
          }`}
        >
          <div className="flex items-center justify-between text-[11px]">
            <span className={`font-semibold ${isWhite ? 'text-sky-700' : 'text-sky-300'}`}>
              {pickLang(lang, { so: 'XARUNTA', en: 'GLOBAL HUB', ar: 'المركز', tr: 'MERKEZ' })}
            </span>
            <span className={`font-semibold ${isWhite ? 'text-emerald-700' : 'text-emerald-400'}`}>
              Somalia · Global
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2 text-center">
            <div
              className={`rounded-lg border px-2 py-1.5 ${
                isWhite
                  ? 'border-sky-200 bg-white'
                  : 'border-sky-500/25 bg-sky-950/40'
              }`}
            >
              <p
                className={`font-mono text-sm font-bold tabular-nums ${
                  isWhite ? 'text-sky-700' : 'text-sky-300'
                }`}
              >
                7
              </p>
              <p
                className={`text-[10px] font-medium ${
                  isWhite ? 'text-slate-600' : 'text-sky-200/80'
                }`}
              >
                {pickLang(lang, { so: 'Qaybood', en: 'Divisions', ar: 'أقسام', tr: 'Bölüm' })}
              </p>
            </div>
            <div
              className={`rounded-lg border px-2 py-1.5 ${
                isWhite
                  ? 'border-emerald-200 bg-white'
                  : 'border-emerald-500/25 bg-emerald-950/40'
              }`}
            >
              <p
                className={`font-mono text-sm font-bold tabular-nums ${
                  isWhite ? 'text-emerald-700' : 'text-emerald-300'
                }`}
              >
                195+
              </p>
              <p
                className={`text-[10px] font-medium ${
                  isWhite ? 'text-slate-600' : 'text-emerald-200/80'
                }`}
              >
                {pickLang(lang, { so: 'Waddamo', en: 'Countries', ar: 'دولة', tr: 'Ülke' })}
              </p>
            </div>
          </div>
        </div>

        {/* Main Navigation */}
        <nav aria-label="Primary sidebar navigation" className="space-y-1">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const isLightActive = isActive && (item.id === 'home' || item.id === 'marhaba');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? item.activeClass
                    : isWhite
                    ? 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                    : 'text-slate-200 hover:bg-slate-800/80 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isLightActive
                        ? 'text-slate-950'
                        : isActive
                        ? 'text-white'
                        : isWhite
                        ? item.id === 'home' || item.id === 'marhaba' || item.id === 'cards'
                          ? 'text-amber-600'
                          : item.iconColor.replace('-300', '-600').replace('-400', '-600')
                        : item.iconColor
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums leading-none ${
                      isLightActive
                        ? 'bg-slate-950/15 text-slate-950'
                        : isActive
                        ? 'bg-white/20 text-white'
                        : isWhite
                        ? 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
                        : item.badgeClass
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Division Operations */}
        <div>
          <p
            className={`px-3 text-[10px] font-semibold tracking-wider ${
              isWhite ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {pickLang(lang, {
              so: 'MAAMULKA QAYBTA',
              en: 'OPERATIONS',
              ar: 'العمليات',
              tr: 'OPERASYONLAR',
            })}
          </p>
          <div className="mt-1.5 space-y-0.5">
            {workspaceModules.map((mod) => {
              const Icon = mod.icon;
              const isSelected = activeSection === 'divisions' && activeTab === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    onSelectSection('divisions');
                    onSelectWorkspaceTab(mod.id);
                    onCloseMobile();
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs transition-colors ${
                    isSelected
                      ? isWhite
                        ? 'bg-slate-100 font-semibold text-slate-950 ring-1 ring-slate-200'
                        : 'bg-slate-800 font-semibold text-white'
                      : isWhite
                      ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isSelected
                        ? isWhite
                          ? 'text-slate-900'
                          : 'text-white'
                        : isWhite
                        ? mod.iconColor.replace('-400', '-600')
                        : mod.iconColor
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{mod.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                onOpenMerchantScan();
                onCloseMobile();
              }}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                isWhite
                  ? 'text-teal-700 hover:bg-teal-50 hover:text-teal-900'
                  : 'text-teal-300 hover:bg-slate-800/70 hover:text-teal-200'
              }`}
            >
              <QrCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Merchant Scan (QR)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenCardPayment();
                onCloseMobile();
              }}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                isWhite
                  ? 'text-amber-700 hover:bg-amber-50 hover:text-amber-900'
                  : 'text-amber-300 hover:bg-slate-800/70 hover:text-amber-200'
              }`}
            >
              <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Visa &amp; Mastercard</span>
            </button>

            {onOpenCalculator && (
              <button
                type="button"
                onClick={() => {
                  onOpenCalculator();
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  isWhite
                    ? 'text-cyan-700 hover:bg-cyan-50 hover:text-cyan-900'
                    : 'text-cyan-300 hover:bg-slate-800/70 hover:text-cyan-200'
                }`}
              >
                <Calculator className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {pickLang(lang, {
                    so: 'Xisaabiye (Calculator)',
                    en: 'Calculator & Currency',
                    ar: 'الحاسبة والعملات',
                    tr: 'Hesap Makinesi',
                  })}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* All 7 Independent Divisions */}
        <div>
          <p
            className={`px-3 text-[10px] font-semibold tracking-wider ${
              isWhite ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {pickLang(lang, {
              so: '7-DA QAYBOOD (XISAAB GOONI)',
              en: '7 DIVISIONS (ISOLATED)',
              ar: '٧ أقسام مستقلة',
              tr: '7 BAĞIMSIZ BÖLÜM',
            })}
          </p>
          <div className="mt-2 space-y-1.5">
            {DIVISIONS.map((div) => {
              const summary = computeDivisionAccountSummary(div.id, bookings, ledgerEntries);
              const isSelected = activeSection === 'divisions' && activeDivisionId === div.id;
              const divUser = resolveActiveAccount(accounts, sessions, div.id);
              const displayName = getDivisionDisplayName(div, lang);
              return (
                <button
                  key={div.id}
                  type="button"
                  onClick={() => {
                    onSelectDivision(div.id, activeTab);
                    onCloseMobile();
                  }}
                  className={`group flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-all duration-150 ${
                    isSelected
                      ? isWhite
                        ? 'bg-slate-100 text-slate-950 font-semibold ring-1 ring-slate-300/90 shadow-sm'
                        : 'bg-slate-800/95 text-white font-semibold ring-1 ring-white/20 shadow-sm'
                      : isWhite
                      ? 'text-slate-700 hover:bg-slate-100/90 hover:text-slate-950 ring-1 ring-transparent hover:ring-slate-200'
                      : 'text-slate-300 hover:bg-slate-800/65 hover:text-white ring-1 ring-transparent hover:ring-white/10'
                  }`}
                >
                  {/* Division photo thumbnail + colored number badge */}
                  <span
                    data-preserve-surface="true"
                    className={`relative h-9 w-12 shrink-0 overflow-hidden rounded-lg ring-1 transition-all duration-200 ${
                      isSelected
                        ? isWhite
                          ? 'ring-slate-400/80 shadow-sm'
                          : 'ring-white/35 shadow-sm'
                        : isWhite
                        ? 'ring-slate-300/80 group-hover:ring-slate-400'
                        : 'ring-white/15 group-hover:ring-white/30'
                    }`}
                    style={{
                      boxShadow: isSelected ? `0 0 0 2px ${div.accentHex}` : undefined,
                    }}
                  >
                    {div.heroImageUrl ? (
                      <>
                        <img
                          src={div.heroImageUrl}
                          alt={displayName}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/10 to-transparent"
                        />
                      </>
                    ) : (
                      <span
                        aria-hidden="true"
                        className={`flex h-full w-full items-center justify-center ${div.accentBgClass}`}
                      />
                    )}
                    <span
                      className={`absolute bottom-0.5 left-0.5 inline-flex items-center justify-center rounded px-1 py-[1px] font-mono text-[8px] font-bold leading-none text-white shadow-sm ${div.accentBgClass}`}
                    >
                      {div.numberLabel}
                    </span>
                  </span>

                  {/* Clean two-line label + isolated account code + balance */}
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate text-[11.5px] leading-tight ${
                        isSelected
                          ? isWhite
                            ? 'text-slate-950 font-semibold'
                            : 'text-white font-semibold'
                          : isWhite
                          ? 'text-slate-800 font-medium group-hover:text-slate-950'
                          : 'text-slate-200 font-medium group-hover:text-white'
                      }`}
                    >
                      {displayName}
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-1.5">
                      <span className="flex min-w-0 items-center gap-1">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${div.accentDotClass}`}
                          aria-hidden="true"
                        />
                        <span
                          className={`truncate pr-0.5 font-mono text-[9px] ${
                            isWhite ? 'text-slate-500' : 'text-slate-400'
                          }`}
                        >
                          {div.accountCode}
                        </span>
                        {divUser && (
                          <ShieldCheck
                            className={`h-3 w-3 shrink-0 ${
                              isWhite ? 'text-emerald-600' : 'text-emerald-400'
                            }`}
                            aria-label={`Signed in: ${divUser.fullName}`}
                          />
                        )}
                      </span>
                      <span
                        className={`shrink-0 font-mono text-[10px] font-semibold tabular-nums ${
                          isWhite ? 'text-emerald-700' : 'text-emerald-300/95'
                        }`}
                      >
                        {formatCurrency(summary.netBalanceUsd, currency)}
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Agency Hub Footer + 3-Mode Theme Switcher */}
      <div
        className={`border-t p-3 space-y-2 ${
          isWhite ? 'border-slate-200 bg-white' : 'border-slate-800/80'
        }`}
      >
        {/* Switchable Website Colors: Light / White Light / Dark */}
        <div
          role="group"
          aria-label={pickLang(lang, {
            so: 'Midabka website-ka',
            en: 'Website theme',
            ar: 'لون الموقع',
            tr: 'Site teması',
          })}
          className={`grid grid-cols-3 gap-1 rounded-lg border p-1 ${
            isWhite
              ? 'border-slate-200 bg-slate-50'
              : 'border-slate-800 bg-slate-900/90'
          }`}
        >
          {THEME_OPTIONS.map((opt) => {
            const Icon = THEME_ICONS[opt.id];
            const isActive = theme === opt.id;
            const shortLabel =
              opt.id === 'white'
                ? pickLang(lang, { so: 'White', en: 'White', ar: 'أبيض', tr: 'Beyaz' })
                : opt.labels[lang];
            const activeStyles =
              opt.id === 'dark'
                ? 'bg-[#081122] text-indigo-300 ring-1 ring-indigo-400/60'
                : opt.id === 'white'
                ? 'bg-amber-50 text-amber-700 shadow-xs ring-1 ring-amber-400/80'
                : 'bg-sky-600 text-white shadow-xs ring-1 ring-sky-500/60';
            const inactiveIconColor =
              opt.id === 'dark'
                ? isWhite
                  ? 'text-indigo-600'
                  : 'text-indigo-400'
                : opt.id === 'white'
                ? isWhite
                  ? 'text-amber-500'
                  : 'text-amber-400'
                : isWhite
                ? 'text-sky-600'
                : 'text-sky-400';
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeTheme(opt.id)}
                title={opt.labels[lang]}
                aria-pressed={isActive}
                className={`flex items-center justify-center gap-1 rounded-md px-1.5 py-1.5 text-[10px] font-semibold transition-colors whitespace-nowrap ${
                  isActive
                    ? activeStyles
                    : isWhite
                    ? 'text-slate-600 hover:bg-white hover:text-slate-900'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-3 w-3 shrink-0 ${isActive ? '' : inactiveIconColor}`}
                  aria-hidden="true"
                />
                <span className="truncate">{shortLabel}</span>
              </button>
            );
          })}
        </div>

        {onOpenAuth && (
          <button
            type="button"
            onClick={() => {
              onOpenAuth('global');
              onCloseMobile();
            }}
            className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
              isWhite
                ? 'border-slate-200 bg-slate-50 hover:border-sky-300 hover:bg-slate-100'
                : 'border-slate-700/80 bg-slate-900 hover:border-sky-500/60 hover:bg-slate-800'
            }`}
          >
            {globalUser ? (
              <>
                <span className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-mono text-[10px] font-bold text-white">
                    {getUserInitials(globalUser.fullName)}
                  </span>
                  <span
                    className={`truncate font-semibold ${
                      isWhite ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {globalUser.fullName}
                  </span>
                </span>
                <ShieldCheck
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isWhite ? 'text-emerald-600' : 'text-emerald-400'
                  }`}
                  aria-hidden="true"
                />
              </>
            ) : (
              <>
                <span
                  className={`flex items-center gap-2 font-semibold ${
                    isWhite ? 'text-sky-700' : 'text-sky-300'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {pickLang(lang, {
                      so: 'Sign In / Sign Up',
                      en: 'Sign In / Sign Up',
                      ar: 'تسجيل الدخول / إنشاء حساب',
                      tr: 'Giriş / Kayıt',
                    })}
                  </span>
                </span>
                <span
                  className={`font-mono text-[10px] ${
                    isWhite ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  7 DIV
                </span>
              </>
            )}
          </button>
        )}

        <div
          className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 ${
            isWhite
              ? 'border border-slate-200 bg-slate-50'
              : 'bg-slate-900/90'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={IMAGE_ASSETS.brandLogo}
              alt="Al Jazeera Travel Agency"
              referrerPolicy="no-referrer"
              data-preserve-surface="true"
              className={`h-8 w-12 shrink-0 rounded-md bg-white object-contain p-0.5 ring-1 ${
                isWhite ? 'ring-slate-200' : 'ring-amber-400/60'
              }`}
            />
            <div className="min-w-0">
              <p
                className={`truncate text-xs font-semibold ${
                  isWhite ? 'text-slate-900' : 'text-white'
                }`}
              >
                Al Jazeera Agency
              </p>
              <p
                className={`truncate font-mono text-[10px] ${
                  isWhite ? 'text-slate-500' : 'text-slate-400'
                }`}
              >
                0634474215 · HGA
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onResetDemo}
            title={lang === 'so' ? 'Dib u celi xogta bilowga' : 'Reset seed data'}
            aria-label={lang === 'so' ? 'Dib u celi' : 'Reset data'}
            className={`rounded-md p-1.5 shrink-0 ${
              isWhite
                ? 'text-slate-500 hover:bg-slate-200 hover:text-slate-900'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        aria-label="Platform navigation sidebar"
        className={`hidden lg:block lg:w-[272px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r transition-colors duration-200 ${
          isWhite ? 'border-slate-200' : 'border-slate-800/80'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[280px] max-w-[86vw] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
