import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  Calculator,
  CalendarPlus,
  CheckCircle2,
  CreditCard,
  Layers,
  LogIn,
  Megaphone,
  QrCode,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AgencyAccountsView } from './components/AgencyAccountsView';
import { AuthModal } from './components/AuthModal';
import { BackgroundAdDashboard } from './components/BackgroundAdDashboard';
import { BookingRequestForm, type PrefillRequestDraft } from './components/BookingRequestForm';
import { CardPaymentModal } from './components/CardPaymentModal';
import { CardPaymentsView } from './components/CardPaymentsView';
import { DivisionAccountPanel } from './components/DivisionAccountPanel';
import { DivisionStorefront } from './components/DivisionStorefront';
import { DomainHostingSeoView } from './components/DomainHostingSeoView';
import { DIVISION_ICONS } from './components/EcosystemOverviewGrid';
import { FrontWelcomeHero } from './components/FrontWelcomeHero';
import { GlobalAdvertisingView } from './components/GlobalAdvertisingView';
import { GlobalCalculatorDrawer } from './components/GlobalCalculatorDrawer';
import { GlobalFlightRadar } from './components/GlobalFlightRadar';
import { MarhabaServiceView } from './components/MarhabaServiceView';
import { MerchantScanModal } from './components/MerchantScanModal';
import { PlatformHeader } from './components/PlatformHeader';
import { PlatformSidebar } from './components/PlatformSidebar';
import { SavedRecordsTable } from './components/SavedRecordsTable';
import { TrustedAirlinesMarquee } from './components/TrustedAirlinesMarquee';
import { TurkeyAllInclusiveView } from './components/TurkeyAllInclusiveView';
import { WorldCountriesView } from './components/WorldCountriesView';
import { DIVISIONS, getDivisionById } from './data/divisions';
import {
  INITIAL_BOOKINGS,
  INITIAL_LEDGER_ENTRIES,
  INITIAL_PROMO_POSTS,
} from './data/seedState';
import type {
  BookingRequest,
  DivisionCatalogItem,
  DivisionId,
  LanguageCode,
  LedgerEntry,
  MainSection,
  PromoPost,
  TurkeyResort,
  WorldCountry,
  WorkspaceTab,
} from './types/agency';
import {
  computeDivisionAccountSummary,
  formatUsd,
} from './utils/agencyLogic';
import {
  authenticateAccount,
  registerAccount,
  resolveActiveAccount,
  type AccountScope,
  type ActiveSessionsMap,
  type SignUpInput,
  type StoredAccount,
} from './utils/authLogic';
import type { CardBrand } from './utils/cardPayment';
import {
  buildCanonicalOrigin,
  DEFAULT_DOMAIN_HOSTING_CONFIG,
  normalizeDomain,
  type DomainHostingConfig,
} from './utils/domainHosting';
import {
  CURRENCIES,
  formatCurrency,
  getDivisionDisplayName,
  pickLang,
  type CurrencyCode,
} from './utils/international';
import { buildSeoDescriptor, syncDocumentSeoAndHtmlLang } from './utils/seo';
import {
  applyThemeToDocument,
  loadInitialTheme,
  type ThemeMode,
} from './utils/theme';

const STORAGE_KEY = 'al_jazeera_travel_agency_v2';
const LEGACY_STORAGE_KEY_V1 = 'al_jazeera_travel_agency_v1';
const DOMAIN_CONFIG_STORAGE_KEY = 'al_jazeera_domain_config_v1';
const ACCOUNTS_STORAGE_KEY = 'al_jazeera_accounts_v1';
const SESSIONS_STORAGE_KEY = 'al_jazeera_sessions_v1';

function loadAccounts(): StoredAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function loadSessions(): ActiveSessionsMap {
  try {
    const raw = window.localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as ActiveSessionsMap;
    }
    return {};
  } catch {
    return {};
  }
}

const LEGACY_DIVISION_ID_MAP: Record<string, DivisionId> = {
  'hajj-umrah': 'hajj-umrah',
  cargo: 'cargo',
  'booking-hotel': 'booking-hotel',
  'rental-home': 'real-estate',
  'real-estate': 'real-estate',
  'car-sale-rental': 'car-sale-rental',
  tourism: 'travel-scholarship-health',
  'flight-tickets': 'travel-scholarship-health',
  'visa-services': 'travel-scholarship-health',
  'vip-transfers': 'travel-scholarship-health',
  'travel-scholarship-health': 'travel-scholarship-health',
  'showroom-marketing': 'showroom-marketing',
};

function resolveDivisionId(raw: string | null | undefined): DivisionId | null {
  if (!raw) return null;
  if (DIVISIONS.some((d) => d.id === raw)) return raw as DivisionId;
  return LEGACY_DIVISION_ID_MAP[raw] ?? null;
}

interface PersistedState {
  bookings: BookingRequest[];
  ledgerEntries: LedgerEntry[];
  promoPosts: PromoPost[];
}

function loadDomainConfig(): DomainHostingConfig {
  try {
    const raw = window.localStorage.getItem(DOMAIN_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DomainHostingConfig>;
      return {
        ...DEFAULT_DOMAIN_HOSTING_CONFIG,
        ...parsed,
        primaryDomain: normalizeDomain(
          parsed.primaryDomain ?? DEFAULT_DOMAIN_HOSTING_CONFIG.primaryDomain
        ),
      };
    }
  } catch {
    // Ignore malformed domain config
  }
  return DEFAULT_DOMAIN_HOSTING_CONFIG;
}

function parseInitialUrlNavigation(fallbackLang: LanguageCode, fallbackCurrency: CurrencyCode): {
  section: MainSection;
  divisionId: DivisionId;
  lang: LanguageCode;
  currency: CurrencyCode;
} {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawSec = params.get('section');
    const validSections: MainSection[] = ['home', 'divisions', 'turkey', 'countries', 'radar', 'marhaba', 'advertising', 'cards', 'accounts', 'global-setup'];
    const section: MainSection = validSections.includes(rawSec as MainSection)
      ? (rawSec as MainSection)
      : 'home';

    const rawDiv = params.get('division');
    const divisionId: DivisionId = resolveDivisionId(rawDiv) ?? 'hajj-umrah';

    const rawLang = params.get('lang');
    const validLangs: LanguageCode[] = ['so', 'en', 'ar', 'tr'];
    const lang: LanguageCode = validLangs.includes(rawLang as LanguageCode)
      ? (rawLang as LanguageCode)
      : fallbackLang;

    const rawCurr = params.get('currency');
    const currency: CurrencyCode =
      rawCurr && rawCurr in CURRENCIES ? (rawCurr as CurrencyCode) : fallbackCurrency;

    return { section, divisionId, lang, currency };
  } catch {
    return {
      section: 'home',
      divisionId: 'hajj-umrah',
      lang: fallbackLang,
      currency: fallbackCurrency,
    };
  }
}

function migrateSeedPromoPosts(posts: PromoPost[]): PromoPost[] {
  const seedById = new Map(INITIAL_PROMO_POSTS.map((p) => [p.id, p]));
  return posts.map((post) => {
    const seed = seedById.get(post.id);
    if (!seed) return post;
    return {
      ...post,
      imageUrl: seed.imageUrl,
      themeVariant: seed.themeVariant,
    };
  });
}

function migrateSeedCardMetadata(
  bookings: BookingRequest[],
  ledgerEntries: LedgerEntry[]
): { bookings: BookingRequest[]; ledgerEntries: LedgerEntry[] } {
  const seedBkMap = new Map(INITIAL_BOOKINGS.map((b) => [b.id, b]));
  const seedLedMap = new Map(INITIAL_LEDGER_ENTRIES.map((l) => [l.id, l]));

  return {
    bookings: bookings.map((b) => {
      const seed = seedBkMap.get(b.id);
      if (seed && seed.cardBrand && !b.cardBrand && b.paymentMethod === 'Card') {
        return {
          ...b,
          paymentMethod: seed.paymentMethod,
          cardBrand: seed.cardBrand,
          cardLast4: seed.cardLast4,
          merchantTxId: b.merchantTxId || seed.merchantTxId,
        };
      }
      return b;
    }),
    ledgerEntries: ledgerEntries.map((l) => {
      const seed = seedLedMap.get(l.id);
      if (seed && seed.cardBrand && !l.cardBrand && l.paymentMethod === 'Card') {
        return {
          ...l,
          paymentMethod: seed.paymentMethod,
          cardBrand: seed.cardBrand,
          cardLast4: seed.cardLast4,
          merchantTxId: l.merchantTxId || seed.merchantTxId,
        };
      }
      return l;
    }),
  };
}

const LEGACY_SEED_IDS = new Set([
  'ad-hajj-1', 'ad-rental-1', 'ad-hotel-1', 'ad-car-1', 'ad-cargo-1',
  'ad-greedy-1', 'ad-tourism-1', 'ad-flight-1', 'ad-visa-1', 'ad-vip-1',
  'bk-hajj-101', 'bk-rental-201', 'bk-hotel-301', 'bk-car-401', 'bk-cargo-501',
  'bk-greedy-601', 'bk-tourism-701', 'bk-flight-801', 'bk-visa-901', 'bk-vip-1001',
  'led-hajj-1', 'led-rental-1', 'led-hotel-1', 'led-car-1', 'led-cargo-1',
  'led-greedy-1', 'led-tourism-1', 'led-flight-1', 'led-visa-1', 'led-vip-1',
]);

function loadInitialState(): PersistedState {
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.bookings) &&
        Array.isArray(parsed.ledgerEntries) &&
        Array.isArray(parsed.promoPosts)
      ) {
        const validBookings = parsed.bookings
          .map((b) => {
            const mapped = resolveDivisionId(b.divisionId);
            return mapped ? { ...b, divisionId: mapped } : null;
          })
          .filter((b): b is BookingRequest => b !== null);
        const validLedger = parsed.ledgerEntries
          .map((l) => {
            const mapped = resolveDivisionId(l.divisionId);
            return mapped ? { ...l, divisionId: mapped } : null;
          })
          .filter((l): l is LedgerEntry => l !== null);
        const validPromos = parsed.promoPosts
          .map((p) => {
            const mapped = resolveDivisionId(p.divisionId);
            return mapped ? { ...p, divisionId: mapped } : null;
          })
          .filter((p): p is PromoPost => p !== null);

        const migratedCards = migrateSeedCardMetadata(validBookings, validLedger);
        return {
          bookings: migratedCards.bookings,
          ledgerEntries: migratedCards.ledgerEntries,
          promoPosts: migrateSeedPromoPosts(validPromos),
        };
      }
    }

    // One-time migration from v1 (10 divisions) preserving custom user-created records
    const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY_V1);
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as Partial<PersistedState>;
      const customBookings = Array.isArray(parsed.bookings)
        ? parsed.bookings
            .filter((b) => !LEGACY_SEED_IDS.has(b.id))
            .map((b) => {
              const mapped = resolveDivisionId(b.divisionId);
              return mapped ? { ...b, divisionId: mapped } : null;
            })
            .filter((b): b is BookingRequest => b !== null)
        : [];
      const customLedger = Array.isArray(parsed.ledgerEntries)
        ? parsed.ledgerEntries
            .filter((l) => !LEGACY_SEED_IDS.has(l.id))
            .map((l) => {
              const mapped = resolveDivisionId(l.divisionId);
              return mapped ? { ...l, divisionId: mapped } : null;
            })
            .filter((l): l is LedgerEntry => l !== null)
        : [];
      const customPromos = Array.isArray(parsed.promoPosts)
        ? parsed.promoPosts
            .filter((p) => !LEGACY_SEED_IDS.has(p.id))
            .map((p) => {
              const mapped = resolveDivisionId(p.divisionId);
              return mapped ? { ...p, divisionId: mapped } : null;
            })
            .filter((p): p is PromoPost => p !== null)
        : [];

      return {
        bookings: [...customBookings, ...INITIAL_BOOKINGS],
        ledgerEntries: [...customLedger, ...INITIAL_LEDGER_ENTRIES],
        promoPosts: [...customPromos, ...INITIAL_PROMO_POSTS],
      };
    }
  } catch {
    // Ignore malformed localStorage and fall back to seed state
  }
  return {
    bookings: INITIAL_BOOKINGS,
    ledgerEntries: INITIAL_LEDGER_ENTRIES,
    promoPosts: INITIAL_PROMO_POSTS,
  };
}

export default function App() {
  const [domainConfig, setDomainConfig] = useState<DomainHostingConfig>(() => loadDomainConfig());
  const initialNav = useMemo(
    () => parseInitialUrlNavigation(domainConfig.defaultLanguage, domainConfig.defaultCurrency),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [lang, setLang] = useState<LanguageCode>(initialNav.lang);
  const [currency, setCurrency] = useState<CurrencyCode>(initialNav.currency);
  const [theme, setTheme] = useState<ThemeMode>(() => loadInitialTheme());
  const [activeSection, setActiveSection] = useState<MainSection>(initialNav.section);
  const [activeDivisionId, setActiveDivisionId] = useState<DivisionId>(initialNav.divisionId);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('storefront');
  const [divisionSearchQuery, setDivisionSearchQuery] = useState('');
  const [prefillDraft, setPrefillDraft] = useState<PrefillRequestDraft | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [merchantScanTarget, setMerchantScanTarget] = useState<{
    open: boolean;
    booking: BookingRequest | null;
  }>({ open: false, booking: null });
  const [cardPaymentTarget, setCardPaymentTarget] = useState<{
    open: boolean;
    booking: BookingRequest | null;
  }>({ open: false, booking: null });
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [authModalTarget, setAuthModalTarget] = useState<{
    open: boolean;
    scope: AccountScope;
    mode: 'signin' | 'signup';
  }>({ open: false, scope: 'global', mode: 'signin' });
  const [accounts, setAccounts] = useState<StoredAccount[]>(() => loadAccounts());
  const [sessions, setSessions] = useState<ActiveSessionsMap>(() => loadSessions());
  const [merchantToast, setMerchantToast] = useState<string | null>(null);
  const workspaceRef = useRef<HTMLElement | null>(null);

  const [state, setState] = useState<PersistedState>(() => loadInitialState());

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DOMAIN_CONFIG_STORAGE_KEY, JSON.stringify(domainConfig));
    } catch {
      // Ignore storage quota errors
    }
  }, [domainConfig]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage quota errors
    }
  }, [accounts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore storage quota errors
    }
  }, [sessions]);

  const activeDivision = useMemo(
    () => getDivisionById(activeDivisionId),
    [activeDivisionId]
  );

  const globalActiveAccount = useMemo(
    () => resolveActiveAccount(accounts, sessions, 'global'),
    [accounts, sessions]
  );

  const activeDivisionAccount = useMemo(
    () => resolveActiveAccount(accounts, sessions, activeDivisionId),
    [accounts, sessions, activeDivisionId]
  );

  const modalActiveAccount = useMemo(
    () => resolveActiveAccount(accounts, sessions, authModalTarget.scope),
    [accounts, sessions, authModalTarget.scope]
  );

  const modalDivision =
    authModalTarget.scope === 'global' ? null : getDivisionById(authModalTarget.scope);

  useEffect(() => {
    const origin =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? buildCanonicalOrigin(domainConfig)
        : window.location.origin;

    const seoDescriptor = buildSeoDescriptor(activeSection, activeDivision, lang, origin);
    syncDocumentSeoAndHtmlLang(seoDescriptor, lang, domainConfig);

    try {
      const nextParams = new URLSearchParams(window.location.search);
      nextParams.set('section', activeSection);
      if (activeSection === 'divisions') {
        nextParams.set('division', activeDivisionId);
      } else {
        nextParams.delete('division');
      }
      nextParams.set('lang', lang);
      nextParams.set('currency', currency);
      const nextUrl = `${window.location.pathname}?${nextParams.toString()}`;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // Ignore history errors in restricted environments
    }
  }, [activeSection, activeDivision, activeDivisionId, lang, currency, domainConfig]);

  const divisionBookings = useMemo(
    () => state.bookings.filter((b) => b.divisionId === activeDivisionId),
    [state.bookings, activeDivisionId]
  );

  const divisionLedger = useMemo(
    () => state.ledgerEntries.filter((l) => l.divisionId === activeDivisionId),
    [state.ledgerEntries, activeDivisionId]
  );

  const divisionPosts = useMemo(
    () => state.promoPosts.filter((p) => p.divisionId === activeDivisionId),
    [state.promoPosts, activeDivisionId]
  );

  const divisionSummary = useMemo(
    () => computeDivisionAccountSummary(activeDivisionId, state.bookings, state.ledgerEntries),
    [activeDivisionId, state.bookings, state.ledgerEntries]
  );

  const scrollToWorkspace = () => {
    requestAnimationFrame(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  // Handlers
  const handleSelectDivision = (
    divId: DivisionId,
    nextTab: WorkspaceTab = 'storefront',
    shouldScroll = false
  ) => {
    setActiveDivisionId(divId);
    setActiveSection('divisions');
    setActiveTab(nextTab);
    setDivisionSearchQuery('');
    setPrefillDraft(null);
    if (shouldScroll) {
      scrollToWorkspace();
    }
  };

  const handleCreateBooking = (booking: BookingRequest) => {
    setState((prev) => ({
      ...prev,
      bookings: [booking, ...prev.bookings],
    }));
  };

  const handleCollectFullPayment = (bookingId: string) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, paidUsd: b.amountUsd, paymentStatus: 'paid' }
          : b
      ),
    }));
  };

  const handleExtendExpiry = (bookingId: string, extraDays: number) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => {
        if (b.id !== bookingId) return b;
        const currentEnd = Date.parse(b.expiresAt);
        const base = Number.isNaN(currentEnd) ? Date.now() : Math.max(currentEnd, Date.now());
        const nextIso = new Date(base + extraDays * 24 * 60 * 60 * 1000)
          .toISOString()
          .slice(0, 16);
        return { ...b, expiresAt: nextIso };
      }),
    }));
  };

  const handleMarkCompleted = (bookingId: string) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, recordStatus: 'completed' } : b
      ),
    }));
  };

  const handleDeleteBooking = (bookingId: string) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.filter((b) => b.id !== bookingId),
    }));
  };

  const handleAddLedgerEntry = (entry: LedgerEntry) => {
    setState((prev) => ({
      ...prev,
      ledgerEntries: [entry, ...prev.ledgerEntries],
    }));
  };

  const handleMerchantScanConfirm = ({
    amountUsd,
    merchantTxId,
    bookingId,
    referenceCode,
  }: {
    amountUsd: number;
    merchantTxId: string;
    bookingId?: string;
    referenceCode?: string;
  }) => {
    if (bookingId) {
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => {
          if (b.id !== bookingId) return b;
          const nextPaid = Math.min(
            b.amountUsd,
            Math.round((b.paidUsd + amountUsd) * 100) / 100
          );
          return {
            ...b,
            paidUsd: nextPaid,
            paymentMethod: 'Merchant Scan',
            merchantTxId,
            paymentStatus:
              nextPaid >= b.amountUsd ? 'paid' : nextPaid > 0 ? 'partial' : 'pending',
          };
        }),
      }));
      setMerchantToast(
        lang === 'so'
          ? `Merchant Scan waa la xaqiijiyay (${merchantTxId}) · +${formatUsd(amountUsd)}`
          : `Merchant Scan verified (${merchantTxId}) · +${formatUsd(amountUsd)} applied`
      );
      return;
    }

    const directEntry: LedgerEntry = {
      id: `led-ms-${Date.now()}`,
      divisionId: activeDivisionId,
      type: 'income',
      category: 'Merchant Scan POS',
      description: `Merchant QR Settlement (${referenceCode || activeDivision.accountCode})`,
      amountUsd,
      paymentMethod: 'Merchant Scan',
      merchantTxId,
      date: new Date().toISOString().slice(0, 10),
    };
    handleAddLedgerEntry(directEntry);
    setMerchantToast(
      lang === 'so'
        ? `Lacagta Merchant Scan (${merchantTxId}) · +${formatUsd(amountUsd)} waa la diiwaangeliyay`
        : `Direct Merchant Scan (${merchantTxId}) · +${formatUsd(amountUsd)} recorded`
    );
  };

  const handleCardPaymentConfirm = ({
    divisionId,
    amountUsd,
    cardBrand,
    cardLast4,
    cardTxId,
    bookingId,
    referenceCode,
    holderName,
  }: {
    divisionId: DivisionId;
    amountUsd: number;
    cardBrand: CardBrand;
    cardLast4: string;
    cardTxId: string;
    bookingId?: string;
    referenceCode?: string;
    holderName: string;
  }) => {
    const methodLabel = cardBrand === 'visa' ? 'Visa Card' : 'Mastercard';
    const targetDiv = getDivisionById(divisionId);

    if (bookingId) {
      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => {
          if (b.id !== bookingId) return b;
          const nextPaid = Math.min(
            b.amountUsd,
            Math.round((b.paidUsd + amountUsd) * 100) / 100
          );
          return {
            ...b,
            paidUsd: nextPaid,
            paymentMethod: methodLabel,
            merchantTxId: cardTxId,
            cardBrand,
            cardLast4,
            paymentStatus:
              nextPaid >= b.amountUsd ? 'paid' : nextPaid > 0 ? 'partial' : 'pending',
          };
        }),
      }));
      setMerchantToast(
        lang === 'so'
          ? `${methodLabel} (•••• ${cardLast4}) waa la xaqiijiyay (${cardTxId}) · +${formatUsd(amountUsd)}`
          : `${methodLabel} (•••• ${cardLast4}) verified (${cardTxId}) · +${formatUsd(amountUsd)} applied`
      );
      return;
    }

    const directEntry: LedgerEntry = {
      id: `led-card-${Date.now()}`,
      divisionId,
      type: 'income',
      category: `${methodLabel} Payment`,
      description: `${holderName} · ${referenceCode || targetDiv.accountCode} (${methodLabel} •••• ${cardLast4})`,
      amountUsd,
      paymentMethod: methodLabel,
      merchantTxId: cardTxId,
      cardBrand,
      cardLast4,
      date: new Date().toISOString().slice(0, 10),
    };
    handleAddLedgerEntry(directEntry);
    setMerchantToast(
      lang === 'so'
        ? `${methodLabel} (•••• ${cardLast4}) · +${formatUsd(amountUsd)} waa lagu kaydiyay ${targetDiv.accountCode}`
        : `${methodLabel} (•••• ${cardLast4}) · +${formatUsd(amountUsd)} recorded in ${targetDiv.accountCode}`
    );
  };

  const handleAddPromoPost = (post: PromoPost) => {
    setState((prev) => ({
      ...prev,
      promoPosts: [post, ...prev.promoPosts],
    }));
  };

  const handleTogglePublishPost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      promoPosts: prev.promoPosts.map((p) =>
        p.id === postId ? { ...p, published: !p.published } : p
      ),
    }));
  };

  const handleDeletePromoPost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      promoPosts: prev.promoPosts.filter((p) => p.id !== postId),
    }));
  };

  const handleSelectCatalogItem = (item: DivisionCatalogItem) => {
    setPrefillDraft({
      serviceItem: item.title,
      amountUsd: item.priceUsd,
      durationDays: item.durationHintDays,
    });
    setActiveTab('request');
  };

  const handleSelectPromoPost = (post: PromoPost) => {
    setPrefillDraft({
      serviceItem: post.title,
      notes: `Campaign inquiry: ${post.offerHighlight} (Valid until ${post.validUntil})`,
    });
    setActiveTab('request');
  };

  const handleBookTurkeyResort = (resort: TurkeyResort) => {
    setActiveDivisionId('travel-scholarship-health');
    setActiveSection('divisions');
    setPrefillDraft({
      serviceItem: `${resort.name} (${resort.durationNights} Nights · ${resort.boardBasis})`,
      amountUsd: resort.pricePerPersonUsd,
      destinationCountry: 'Turkey',
      destinationCity: resort.subRegion,
      durationDays: resort.durationNights,
      notes: `Turkey All-Inclusive Resort (${resort.stars}★, ${resort.boardBasis})`,
    });
    setActiveTab('request');
  };

  const handleSelectCountryForDivision = (country: WorldCountry, divId: DivisionId) => {
    setActiveDivisionId(divId);
    setActiveSection('divisions');
    setPrefillDraft({
      destinationCountry: country.name,
      destinationCity: country.featuredHub || country.name,
      notes: `Destination route: ${country.name} (${country.visaSummary})`,
    });
    setActiveTab('request');
  };

  const handleSignIn = async (
    identifier: string,
    password: string,
    scope: AccountScope
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    const res = await authenticateAccount(accounts, identifier, password, scope, lang);
    if (!res.ok) return res;
    setAccounts(res.updatedAccounts);
    const sessionKey: AccountScope = res.account.scope === 'global' ? 'global' : scope;
    setSessions((prev) => ({ ...prev, [sessionKey]: res.account.id }));
    setMerchantToast(
      pickLang(lang, {
        so: `Ku soo dhawoow ${res.account.fullName} — waa lagu soo galay.`,
        en: `Welcome back, ${res.account.fullName} — signed in.`,
        ar: `مرحبًا بعودتك، ${res.account.fullName}.`,
        tr: `Tekrar hoş geldiniz, ${res.account.fullName}.`,
      })
    );
    return { ok: true };
  };

  const handleSignUp = async (
    input: SignUpInput
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    const res = await registerAccount(accounts, input, lang);
    if (!res.ok) return res;
    setAccounts(res.accounts);
    setSessions((prev) => ({ ...prev, [input.scope]: res.account.id }));
    setMerchantToast(
      pickLang(lang, {
        so: `Akoonkaagu waa diyaar, ${res.account.fullName}!`,
        en: `Account created and signed in as ${res.account.fullName}.`,
        ar: `تم إنشاء الحساب وتسجيل الدخول باسم ${res.account.fullName}.`,
        tr: `Hesap oluşturuldu ve ${res.account.fullName} olarak giriş yapıldı.`,
      })
    );
    return { ok: true };
  };

  const handleSignOut = (scope: AccountScope) => {
    setSessions((prev) => {
      const next = { ...prev };
      delete next[scope];
      return next;
    });
    setMerchantToast(
      pickLang(lang, {
        so: 'Si nabad ah ayaad uga baxday akoonka.',
        en: 'Signed out successfully.',
        ar: 'تم تسجيل الخروج بنجاح.',
        tr: 'Başarıyla çıkış yapıldı.',
      })
    );
  };

  const handleResetDemo = () => {
    const fresh: PersistedState = {
      bookings: INITIAL_BOOKINGS,
      ledgerEntries: INITIAL_LEDGER_ENTRIES,
      promoPosts: INITIAL_PROMO_POSTS,
    };
    setState(fresh);
  };

  const divisionTabs: Array<{
    id: WorkspaceTab;
    labelEn: string;
    labelSo: string;
    icon: typeof Layers;
  }> = [
    { id: 'storefront', labelEn: 'Storefront & Offers', labelSo: 'Xayeysiiska & Adeegga', icon: Layers },
    { id: 'request', labelEn: 'Customer Request', labelSo: 'Codsiga & Waqtiga', icon: CalendarPlus },
    { id: 'records', labelEn: 'Saved Records & Pay', labelSo: 'Kaydinta & Lacagta', icon: Archive },
    { id: 'account', labelEn: 'Division Account', labelSo: 'Xisaabta Qaybta', icon: Calculator },
    { id: 'ads', labelEn: 'Background Ad Dash', labelSo: 'Backroud Dash (Ads)', icon: Megaphone },
  ];

  return (
    <div id="app-shell" className="min-h-screen bg-[#f8fafc] text-slate-900 flex">
      <PlatformSidebar
        activeSection={activeSection}
        activeDivisionId={activeDivisionId}
        activeTab={activeTab}
        lang={lang}
        currency={currency}
        theme={theme}
        onChangeTheme={setTheme}
        bookings={state.bookings}
        ledgerEntries={state.ledgerEntries}
        accounts={accounts}
        sessions={sessions}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectSection={(sec) => setActiveSection(sec)}
        onSelectDivision={(divId, tab) => handleSelectDivision(divId, tab ?? activeTab, true)}
        onSelectWorkspaceTab={(tab) => {
          setActiveTab(tab);
          scrollToWorkspace();
        }}
        onOpenMerchantScan={() => setMerchantScanTarget({ open: true, booking: null })}
        onOpenCardPayment={() => setCardPaymentTarget({ open: true, booking: null })}
        onOpenCalculator={() => setCalculatorOpen(true)}
        onOpenAuth={(scope) => setAuthModalTarget({ open: true, scope, mode: 'signin' })}
        onResetDemo={handleResetDemo}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <PlatformHeader
          lang={lang}
          currency={currency}
          theme={theme}
          onChangeTheme={setTheme}
          bookings={state.bookings}
          activeAccount={globalActiveAccount}
          onChangeLang={(nextLang) => setLang(nextLang)}
          onChangeCurrency={(nextCurr) => setCurrency(nextCurr)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenMerchantScan={() => setMerchantScanTarget({ open: true, booking: null })}
          onOpenCalculator={() => setCalculatorOpen(true)}
          onOpenAuth={() => setAuthModalTarget({ open: true, scope: 'global', mode: 'signin' })}
          onPrimaryRequestClick={() => {
            setActiveSection('divisions');
            setActiveTab('request');
            scrollToWorkspace();
          }}
          onJumpToDivision={(divId, tab) => handleSelectDivision(divId, tab ?? 'storefront', true)}
          onSelectCountry={(country) => handleSelectCountryForDivision(country, 'travel-scholarship-health')}
        />

        <main id="app-main" className="flex-1">
          {activeSection === 'home' && (
            <div className="relative flex flex-col">
              <div className="relative z-20">
                <FrontWelcomeHero
                  lang={lang}
                  currency={currency}
                  onOpenSection={(sec) => {
                    setActiveSection(sec);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenDivision={(divId) => handleSelectDivision(divId, 'storefront', false)}
                  onSelectAirline={(airline) => {
                    handleSelectDivision('travel-scholarship-health', 'request', false);
                    setPrefillDraft({
                      serviceItem: `${airline.name} (${airline.code}) Flight Booking`,
                      amountUsd: 420,
                      destinationCity: airline.hub,
                      notes: `Preferred airline: ${airline.name} (${airline.code}) · Hub: ${airline.hub}`,
                      durationDays: 1,
                    });
                  }}
                  onSelectHotel={(hotel) => {
                    handleSelectDivision('booking-hotel', 'request', false);
                    setPrefillDraft({
                      serviceItem: hotel.title,
                      amountUsd: hotel.priceUsd,
                      destinationCity: hotel.city || hotel.location,
                      durationDays: hotel.durationHintDays,
                    });
                  }}
                  onSelectCountry={(country) =>
                    handleSelectCountryForDivision(country, 'travel-scholarship-health')
                  }
                  onSelectTurkeyResort={handleBookTurkeyResort}
                  onOpenMobileMenu={() => setMobileMenuOpen(true)}
                />
              </div>

              <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6">
                <TrustedAirlinesMarquee
                  lang={lang}
                  variant="showcase"
                  showDirectoryToggle
                  onOpenRadar={() => {
                    setActiveSection('radar');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenFlightBookings={() =>
                    handleSelectDivision('travel-scholarship-health', 'storefront', false)
                  }
                  onSelectAirline={(airline) => {
                    handleSelectDivision('travel-scholarship-health', 'request', false);
                    setPrefillDraft({
                      serviceItem: `${airline.name} (${airline.code}) Flight Booking`,
                      amountUsd: 420,
                      destinationCity: airline.hub,
                      notes: `Preferred airline: ${airline.name} (${airline.code}) · Hub: ${airline.hub}`,
                      durationDays: 1,
                    });
                  }}
                />
              </div>
            </div>
          )}

          {activeSection === 'turkey' && (
            <div className="space-y-4">
              <div className="mx-auto max-w-[1360px] px-4 pt-5 sm:px-6 lg:px-8">
                <button
                  type="button"
                  onClick={() => setActiveSection('home')}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900"
                >
                  ← {pickLang(lang, {
                    so: 'Ku laabo Bogga Hore',
                    en: 'Back to Home',
                    ar: 'العودة إلى الرئيسية',
                    tr: 'Ana Sayfaya Dön',
                  })}
                </button>
              </div>
              <TurkeyAllInclusiveView lang={lang} currency={currency} onBookResort={handleBookTurkeyResort} />
            </div>
          )}

          {activeSection === 'countries' && (
            <div className="space-y-4">
              <div className="mx-auto max-w-[1360px] px-4 pt-5 sm:px-6 lg:px-8">
                <button
                  type="button"
                  onClick={() => setActiveSection('home')}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900"
                >
                  ← {pickLang(lang, {
                    so: 'Ku laabo Bogga Hore',
                    en: 'Back to Home',
                    ar: 'العودة إلى الرئيسية',
                    tr: 'Ana Sayfaya Dön',
                  })}
                </button>
              </div>
              <WorldCountriesView
                lang={lang}
                onSelectDestinationForDivision={handleSelectCountryForDivision}
              />
            </div>
          )}

          {activeSection === 'cards' && (
            <div className="space-y-4">
              <div className="mx-auto max-w-[1360px] px-4 pt-5 sm:px-6 lg:px-8">
                <button
                  type="button"
                  onClick={() => setActiveSection('home')}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900"
                >
                  ← {pickLang(lang, {
                    so: 'Ku laabo Bogga Hore',
                    en: 'Back to Home',
                    ar: 'العودة إلى الرئيسية',
                    tr: 'Ana Sayfaya Dön',
                  })}
                </button>
              </div>
              <CardPaymentsView
                lang={lang}
                currency={currency}
                bookings={state.bookings}
                ledgerEntries={state.ledgerEntries}
                onConfirmCardPayment={handleCardPaymentConfirm}
                onOpenDivisionRecords={(divId) => handleSelectDivision(divId, 'records', true)}
              />
            </div>
          )}

          {activeSection === 'accounts' && (
            <div className="space-y-4">
              <div className="mx-auto max-w-[1360px] px-4 pt-5 sm:px-6 lg:px-8">
                <button
                  type="button"
                  onClick={() => setActiveSection('home')}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900"
                >
                  ← {pickLang(lang, {
                    so: 'Ku laabo Bogga Hore',
                    en: 'Back to Home',
                    ar: 'العودة إلى الرئيسية',
                    tr: 'Ana Sayfaya Dön',
                  })}
                </button>
              </div>
              <AgencyAccountsView
                lang={lang}
                currency={currency}
                bookings={state.bookings}
                ledgerEntries={state.ledgerEntries}
                onOpenDivisionAccount={(divId) => handleSelectDivision(divId, 'account', true)}
              />
            </div>
          )}

          {activeSection === 'global-setup' && (
            <div className="space-y-4">
              <div className="mx-auto max-w-[1360px] px-4 pt-5 sm:px-6 lg:px-8">
                <button
                  type="button"
                  onClick={() => setActiveSection('home')}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900"
                >
                  ← {pickLang(lang, {
                    so: 'Ku laabo Bogga Hore',
                    en: 'Back to Home',
                    ar: 'العودة إلى الرئيسية',
                    tr: 'Ana Sayfaya Dön',
                  })}
                </button>
              </div>
              <DomainHostingSeoView
                lang={lang}
                config={domainConfig}
                onSaveConfig={(nextConfig) => setDomainConfig(nextConfig)}
                onApplyLanguageAndCurrency={(nextLang, nextCurr) => {
                  setLang(nextLang);
                  setCurrency(nextCurr);
                }}
              />
            </div>
          )}

          {activeSection === 'advertising' && (
            <div className="space-y-4">
              <div className="mx-auto max-w-[1360px] px-4 pt-5 sm:px-6 lg:px-8">
                <button
                  type="button"
                  onClick={() => setActiveSection('home')}
                  className="text-xs font-semibold text-pink-700 hover:text-pink-900"
                >
                  ← {pickLang(lang, {
                    so: 'Ku laabo Bogga Hore',
                    en: 'Back to Home',
                    ar: 'العودة إلى الرئيسية',
                    tr: 'Ana Sayfaya Dön',
                  })}
                </button>
              </div>
              <GlobalAdvertisingView
                lang={lang}
                onNavigateSection={(sec, divId) => {
                  if (sec === 'divisions' && divId) {
                    handleSelectDivision(divId, 'storefront', true);
                  } else {
                    setActiveSection(sec);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              />
            </div>
          )}

          {activeSection === 'radar' && (
            <div className="mx-auto max-w-[1360px] space-y-6 px-4 py-5 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSection('home')}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900"
                >
                  ← {pickLang(lang, {
                    so: 'Ku laabo Bogga Hore',
                    en: 'Back to Home',
                    ar: 'العودة إلى الرئيسية',
                    tr: 'Ana Sayfaya Dön',
                  })}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDivision('travel-scholarship-health', 'storefront', true)}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900 underline underline-offset-2"
                >
                  {pickLang(lang, {
                    so: 'Fur Qaybta Tigidhada & Fiisaha →',
                    en: 'Open Tickets & Visa Division →',
                    ar: 'افتح قسم التذاكر والتأشيرات ←',
                    tr: 'Bilet & Vize Bölümünü Aç →',
                  })}
                </button>
              </div>
              <GlobalFlightRadar
                lang={lang}
                currency={currency}
                defaultExpanded
                onBookCorridor={(corridor) => {
                  handleSelectDivision('travel-scholarship-health', 'request', true);
                  setPrefillDraft({
                    serviceItem: `${corridor.fromCity} (${corridor.fromCode}) → ${corridor.toCity} (${corridor.toCode}) Flight`,
                    amountUsd: corridor.typicalPriceUsd,
                    destinationCity: corridor.toCity,
                    durationDays: 1,
                    notes: `Corridor: ${corridor.fromCode}-${corridor.toCode} · Airlines: ${corridor.airlines} · Est. ${corridor.durationHint}`,
                  });
                }}
              />
              <TrustedAirlinesMarquee
                lang={lang}
                variant="division"
                showDirectoryToggle
                onSelectAirline={(airline) => {
                  handleSelectDivision('travel-scholarship-health', 'request', true);
                  setPrefillDraft({
                    serviceItem: `${airline.name} (${airline.code}) Flight Booking`,
                    amountUsd: 420,
                    destinationCity: airline.hub,
                    notes: `Preferred airline: ${airline.name} (${airline.code}) · Hub: ${airline.hub}`,
                    durationDays: 1,
                  });
                }}
              />
            </div>
          )}

          {activeSection === 'marhaba' && (
            <div className="space-y-4">
              <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-4 pt-5 sm:px-6 lg:px-8">
                <button
                  type="button"
                  onClick={() => setActiveSection('home')}
                  className="text-xs font-semibold text-amber-700 hover:text-amber-900"
                >
                  ← {pickLang(lang, {
                    so: 'Ku laabo Bogga Hore',
                    en: 'Back to Home',
                    ar: 'العودة إلى الرئيسية',
                    tr: 'Ana Sayfaya Dön',
                  })}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('radar')}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
                >
                  {pickLang(lang, {
                    so: 'Eeg Radar-ka Diyaaradaha →',
                    en: 'View Live Flight Radar →',
                    ar: 'عرض رادار الطيران ←',
                    tr: 'Canlı Uçuş Radarını Gör →',
                  })}
                </button>
              </div>
              <MarhabaServiceView
                lang={lang}
                currency={currency}
                onOpenCalculator={() => setCalculatorOpen(true)}
                onBookPackage={(pkg, selectedHub) => {
                  handleSelectDivision('travel-scholarship-health', 'request', true);
                  setPrefillDraft({
                    serviceItem: `Marhaba — ${pkg.titleEn}${selectedHub ? ` (${selectedHub.code})` : ''}`,
                    amountUsd: pkg.priceUsd,
                    destinationCountry: selectedHub?.country,
                    destinationCity: selectedHub?.city,
                    durationDays: 1,
                    notes: `Marhaba Service (${pkg.tierLabel}) · ${pkg.durationHint}${
                      selectedHub ? ` · Hub: ${selectedHub.city} (${selectedHub.code})` : ' · All-in-One Platform'
                    }`,
                  });
                }}
              />
            </div>
          )}

          {activeSection === 'divisions' && (
            <div className="mx-auto max-w-[1360px] px-4 py-5 sm:px-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSection('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900"
                >
                  ← {pickLang(lang, {
                    so: 'Ku laabo Bogga Hore',
                    en: 'Back to Home',
                    ar: 'العودة إلى الرئيسية',
                    tr: 'Ana Sayfaya Dön',
                  })}
                </button>
                <span className="text-[11px] font-medium text-slate-500">
                  {activeDivision.numberLabel} · {activeDivision.accountCode}
                </span>
              </div>

              {/* Active Division Full Workspace Container */}
              <section
                ref={workspaceRef}
                aria-label={`Workspace for ${activeDivision.nameEn}`}
                className={`scroll-mt-20 overflow-hidden rounded-2xl border bg-white ${activeDivision.accentBorderClass}`}
              >
                {/* Full-Bleed Themed Division Hero Banner */}
                <div
                  className="relative min-h-[200px] overflow-hidden"
                  style={{ backgroundColor: activeDivision.accentHex }}
                >
                  {activeDivision.heroImageUrl && (
                    <img
                      src={activeDivision.heroImageUrl}
                      alt={getDivisionDisplayName(activeDivision, lang)}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 bg-gradient-to-r ${activeDivision.heroScrimClass}`}
                  />

                  <div className="relative flex flex-col justify-between gap-5 p-5 sm:p-6 lg:flex-row lg:items-end">
                    <div className="max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        {(() => {
                          const ActiveIcon = DIVISION_ICONS[activeDivision.id];
                          return (
                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-black/30 text-white backdrop-blur-xs">
                              <ActiveIcon className="h-5 w-5" aria-hidden="true" />
                            </span>
                          );
                        })()}
                        <span className={`font-mono font-semibold ${activeDivision.lightAccentTextClass}`}>
                          {activeDivision.numberLabel} · {activeDivision.accountCode}
                        </span>
                        <span aria-hidden="true" className="text-white/50">·</span>
                        <span className="text-white/85">
                          {lang === 'so' ? activeDivision.nameEn : activeDivision.nameSo}
                        </span>
                      </div>
                      <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white text-balance drop-shadow-xs">
                        {getDivisionDisplayName(activeDivision, lang)}
                      </h2>
                      <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-white/90">
                        {lang === 'so' ? activeDivision.taglineSo : activeDivision.taglineEn}
                      </p>
                    </div>

                    {/* Isolated Quick Account Figures + Merchant Scan */}
                    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/20 bg-slate-950/45 p-3.5 backdrop-blur-xs">
                      <div className="grid grid-cols-3 gap-4 sm:gap-5">
                        <div>
                          <p className="text-[10px] font-medium text-white/70">
                            {lang === 'so' ? 'Dakhliga' : 'Collected'}
                          </p>
                          <p className="font-mono text-sm sm:text-base font-bold tabular-nums text-white">
                            {formatCurrency(divisionSummary.totalRevenueUsd, currency)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-white/70">
                            {lang === 'so' ? 'Hadhaaga' : 'Net Balance'}
                          </p>
                          <p className={`font-mono text-sm sm:text-base font-bold tabular-nums ${activeDivision.lightAccentTextClass}`}>
                            {formatCurrency(divisionSummary.netBalanceUsd, currency)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-white/70">
                            {lang === 'so' ? 'Xayeysiis' : 'Live Ads'}
                          </p>
                          <p className="font-mono text-sm sm:text-base font-bold tabular-nums text-white">
                            {divisionPosts.filter((p) => p.published).length}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setAuthModalTarget({
                              open: true,
                              scope: activeDivisionId,
                              mode: 'signin',
                            })
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                            activeDivisionAccount
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'border border-white/30 bg-white/15 text-white hover:bg-white/25 backdrop-blur-xs'
                          }`}
                        >
                          {activeDivisionAccount ? (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="max-w-[120px] truncate">
                                {activeDivisionAccount.fullName.split(/\s+/)[0]}
                              </span>
                            </>
                          ) : (
                            <>
                              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Sign In / Up</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setCardPaymentTarget({ open: true, booking: null })}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1434CB] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-900 whitespace-nowrap shrink-0"
                        >
                          <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Visa / MC</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setMerchantScanTarget({ open: true, booking: null })}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100 whitespace-nowrap shrink-0"
                        >
                          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Merchant Scan</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Inner Workspace Body */}
                <div className="p-4 sm:p-6">
                  {merchantToast && (
                    <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-950/60 dark:text-emerald-200">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                        <span>{merchantToast}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMerchantToast(null)}
                        className="text-[11px] font-semibold underline underline-offset-2 hover:text-emerald-950"
                      >
                        {lang === 'so' ? 'Xidh' : 'Dismiss'}
                      </button>
                    </div>
                  )}

                  {/* Per-Division Navigation Tabs + Unified Division Search */}
                  <div className="mb-6 space-y-3 border-b border-slate-100 pb-4">
                    <div
                      role="tablist"
                      aria-label="Division modules"
                      className="flex flex-wrap gap-1.5"
                    >
                      {divisionTabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveTab(tab.id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              isActive
                                ? `${activeDivision.accentBgClass} text-white`
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{lang === 'so' ? tab.labelSo : tab.labelEn}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Dedicated Per-Division Live Search Bar */}
                    <div className="relative w-full">
                      <Search
                        className={`pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 ${activeDivision.accentTextClass}`}
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={divisionSearchQuery}
                        onChange={(e) => {
                          setDivisionSearchQuery(e.target.value);
                          if (activeTab === 'request') {
                            setActiveTab('storefront');
                          }
                        }}
                        placeholder={pickLang(lang, {
                          so: `Raadi adeegyada, xayeysiisyada, diiwaanka & xisaabta — ${activeDivision.nameSo}...`,
                          en: `Search offers, promos, saved records & ledger in ${activeDivision.nameEn}...`,
                          ar: `ابحث عن العروض والإعلانات والسجلات والحسابات في ${getDivisionDisplayName(activeDivision, 'ar')}...`,
                          tr: `${getDivisionDisplayName(activeDivision, 'tr')} içinde teklif, kampanya, kayıt ve hesap ara...`,
                        })}
                        aria-label={`Search inside ${activeDivision.nameEn}`}
                        className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none ${activeDivision.accentBorderClass} ${activeDivision.softBgClass}/40 ${activeDivision.focusBorderClass}`}
                      />
                      {divisionSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setDivisionSearchQuery('')}
                          aria-label={`Clear ${activeDivision.nameEn} search`}
                          className="absolute right-3 top-2 rounded-md p-1 text-slate-500 hover:bg-white hover:text-slate-800"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Active Division Tab Panel */}
                  {activeTab === 'storefront' && (
                    <DivisionStorefront
                      division={activeDivision}
                      promoPosts={divisionPosts}
                      lang={lang}
                      currency={currency}
                      searchQuery={divisionSearchQuery}
                      onClearSearch={() => setDivisionSearchQuery('')}
                      onSelectCatalogItem={handleSelectCatalogItem}
                      onSelectPromoPost={handleSelectPromoPost}
                      onOpenAdDashboard={() => setActiveTab('ads')}
                      onOpenTurkeyAllInclusive={
                        activeDivision.id === 'travel-scholarship-health'
                          ? () => setActiveSection('turkey')
                          : undefined
                      }
                      onNavigateSection={(sec) => {
                        setActiveSection(sec);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onOpenCalculator={() => setCalculatorOpen(true)}
                    />
                  )}

                  {activeTab === 'request' && (
                    <BookingRequestForm
                      division={activeDivision}
                      lang={lang}
                      prefill={prefillDraft}
                      onCreateBooking={handleCreateBooking}
                      onGoToRecords={() => setActiveTab('records')}
                    />
                  )}

                  {activeTab === 'records' && (
                    <SavedRecordsTable
                      division={activeDivision}
                      bookings={divisionBookings}
                      lang={lang}
                      currency={currency}
                      searchQuery={divisionSearchQuery}
                      onClearSearch={() => setDivisionSearchQuery('')}
                      onCollectFullPayment={handleCollectFullPayment}
                      onOpenMerchantScan={(booking) =>
                        setMerchantScanTarget({ open: true, booking })
                      }
                      onOpenCardPayment={(booking) =>
                        setCardPaymentTarget({ open: true, booking })
                      }
                      onExtendExpiry={handleExtendExpiry}
                      onMarkCompleted={handleMarkCompleted}
                      onDeleteBooking={handleDeleteBooking}
                      onOpenRequestForm={() => setActiveTab('request')}
                    />
                  )}

                  {activeTab === 'account' && (
                    <DivisionAccountPanel
                      division={activeDivision}
                      bookings={divisionBookings}
                      ledgerEntries={divisionLedger}
                      lang={lang}
                      currency={currency}
                      searchQuery={divisionSearchQuery}
                      onClearSearch={() => setDivisionSearchQuery('')}
                      onAddLedgerEntry={handleAddLedgerEntry}
                      onOpenMerchantScan={() =>
                        setMerchantScanTarget({ open: true, booking: null })
                      }
                      onOpenCardPayment={() =>
                        setCardPaymentTarget({ open: true, booking: null })
                      }
                    />
                  )}

                  {activeTab === 'ads' && (
                    <BackgroundAdDashboard
                      division={activeDivision}
                      promoPosts={divisionPosts}
                      lang={lang}
                      searchQuery={divisionSearchQuery}
                      onClearSearch={() => setDivisionSearchQuery('')}
                      onAddPromoPost={handleAddPromoPost}
                      onTogglePublish={handleTogglePublishPost}
                      onDeletePromoPost={handleDeletePromoPost}
                    />
                  )}
                </div>
              </section>
            </div>
          )}
        </main>

        <MerchantScanModal
          isOpen={merchantScanTarget.open}
          division={activeDivision}
          booking={merchantScanTarget.booking}
          lang={lang}
          onConfirmScanPayment={handleMerchantScanConfirm}
          onClose={() => setMerchantScanTarget({ open: false, booking: null })}
        />

        <CardPaymentModal
          isOpen={cardPaymentTarget.open}
          division={activeDivision}
          booking={cardPaymentTarget.booking}
          lang={lang}
          currency={currency}
          onConfirmCardPayment={handleCardPaymentConfirm}
          onClose={() => setCardPaymentTarget({ open: false, booking: null })}
        />

        <AuthModal
          isOpen={authModalTarget.open}
          initialMode={authModalTarget.mode}
          targetScope={authModalTarget.scope}
          division={modalDivision}
          lang={lang}
          accounts={accounts}
          activeAccount={modalActiveAccount}
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
          onSignOut={handleSignOut}
          onClose={() => setAuthModalTarget((prev) => ({ ...prev, open: false }))}
        />

        <GlobalCalculatorDrawer
          isOpen={calculatorOpen}
          onClose={() => setCalculatorOpen(false)}
          lang={lang}
          currency={currency}
          activeSection={activeSection}
          activeDivision={activeDivision}
        />

        {/* Persistent Floating Calculator Trigger — visible on every website section */}
        <button
          type="button"
          onClick={() => setCalculatorOpen(true)}
          aria-label={pickLang(lang, {
            so: 'Fur Xisaabiyaha (Calculator)',
            en: 'Open Calculator',
            ar: 'افتح الحاسبة',
            tr: 'Hesap Makinesini Aç',
          })}
          className="fixed bottom-5 right-5 z-[900] inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-[#0b1326] px-3.5 py-2.5 text-xs font-bold text-white shadow-xl transition-all hover:scale-105 hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-slate-950">
            <Calculator className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">
            {pickLang(lang, {
              so: 'Xisaabiye',
              en: 'Calculator',
              ar: 'حاسبة',
              tr: 'Hesap Makinesi',
            })}
          </span>
        </button>

        {activeSection !== 'home' && (
        <footer className="app-footer border-t border-slate-200 bg-white dark:border-[#243454] dark:bg-[#0c162c]">
          <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-3 px-4 py-4 text-xs text-slate-500 dark:text-slate-400 md:flex-row md:items-center sm:px-6">
            <div>
              <p className="font-medium text-slate-700 dark:text-slate-200">
                © 2026 Al Jazeera Travel Agency · {buildCanonicalOrigin(domainConfig)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Somalia &amp; Somaliland (Hargeisa, Berbera, Mogadishu, Bosaso) · Istanbul · Dubai · London · {domainConfig.supportEmail}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveSection('radar');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
              >
                {pickLang(lang, {
                  so: 'Radar-ka Diyaaradaha',
                  en: 'Live Flight Radar',
                  ar: 'رادار الطيران',
                  tr: 'Canlı Uçuş Radarı',
                })}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  handleSelectDivision('cargo', 'storefront', false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="font-semibold text-[#b91c1c] hover:text-red-900 underline underline-offset-2"
              >
                Cargo &amp; Logistics
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  setActiveSection('marhaba');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="font-semibold text-amber-700 hover:text-amber-900 underline underline-offset-2"
              >
                Marhaba Service
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActiveSection('advertising')}
                className="font-semibold text-pink-700 hover:text-pink-900 underline underline-offset-2"
              >
                {pickLang(lang, {
                  so: 'Xayeysiiska & Brand',
                  en: 'Advertising & Brand',
                  ar: 'الإعلانات والعلامة',
                  tr: 'Reklam & Marka',
                })}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActiveSection('cards')}
                className="font-semibold text-blue-800 hover:text-blue-950 underline underline-offset-2"
              >
                Visa &amp; Mastercard
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActiveSection('global-setup')}
                className="font-semibold text-sky-700 hover:text-sky-900 underline underline-offset-2"
              >
                {pickLang(lang, {
                  so: 'Google Search, Domain & Hosting',
                  en: 'Google Search, Domain & Hosting',
                  ar: 'إعداد Google والنطاق والاستضافة',
                  tr: 'Google Arama, Alan Adı ve Hosting',
                })}
              </button>
              <span aria-hidden="true">·</span>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[11px] text-slate-600 hover:text-slate-900"
              >
                sitemap.xml
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="/robots.txt"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[11px] text-slate-600 hover:text-slate-900"
              >
                robots.txt
              </a>
            </div>
          </div>
        </footer>
        )}
      </div>
    </div>
  );
}
