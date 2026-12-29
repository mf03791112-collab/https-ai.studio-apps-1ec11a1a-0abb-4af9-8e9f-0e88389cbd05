import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  LayoutGrid,
  List,
  MapPin,
  Megaphone,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  DivisionCatalogItem,
  DivisionConfig,
  LanguageCode,
  MainSection,
  PromoPost,
} from '../types/agency';
import {
  extractCatalogCities,
  filterDivisionCatalog,
  filterDivisionPromos,
  type CatalogSortOrder,
} from '../utils/divisionSearch';
import {
  formatCurrency,
  getDivisionDisplayName,
  pickLang,
  type CurrencyCode,
} from '../utils/international';
import { AddCatalogItemModal } from './AddCatalogItemModal';
import { CargoLogisticsShowcase } from './CargoLogisticsShowcase';
import { DIVISION_ICONS } from './EcosystemOverviewGrid';
import { GlobalFlightRadar } from './GlobalFlightRadar';
import { TrustedAirlinesMarquee } from './TrustedAirlinesMarquee';

interface DivisionStorefrontProps {
  division: DivisionConfig;
  promoPosts: PromoPost[];
  lang: LanguageCode;
  currency: CurrencyCode;
  searchQuery?: string;
  onClearSearch?: () => void;
  onSelectCatalogItem: (item: DivisionCatalogItem) => void;
  onSelectPromoPost: (post: PromoPost) => void;
  onOpenAdDashboard: () => void;
  onOpenTurkeyAllInclusive?: () => void;
  onNavigateSection?: (section: MainSection) => void;
  onOpenCalculator?: () => void;
  onAddCatalogItem?: (divisionId: DivisionConfig['id'], item: DivisionCatalogItem) => void;
  onDeleteCatalogItem?: (divisionId: DivisionConfig['id'], itemId: string) => void;
}

export const PROMO_THEME_CLASSES: Record<PromoPost['themeVariant'], string> = {
  'coastal-teal': 'from-teal-950/92 via-teal-900/70 to-slate-950/35',
  'sand-gold': 'from-amber-950/92 via-stone-900/72 to-amber-950/35',
  'midnight-slate': 'from-slate-950/92 via-slate-900/72 to-indigo-950/35',
  'emerald-haram': 'from-emerald-950/92 via-emerald-900/72 to-slate-950/35',
  'sunset-amber': 'from-rose-950/92 via-rose-900/70 to-amber-950/35',
  'royal-blue': 'from-blue-950/92 via-blue-900/70 to-slate-950/30',
  'freight-indigo': 'from-indigo-950/92 via-indigo-900/72 to-slate-950/35',
  'aviation-cyan': 'from-cyan-950/92 via-slate-900/68 to-sky-950/30',
  'diplomatic-violet': 'from-violet-950/92 via-violet-900/72 to-slate-950/35',
  'obsidian-gold': 'from-stone-950/94 via-stone-900/76 to-yellow-950/40',
};

function CatalogItemMedia({
  division,
  item,
  lang,
}: {
  division: DivisionConfig;
  item: DivisionCatalogItem;
  lang: LanguageCode;
}) {
  const [imgError, setImgError] = useState(false);
  const Icon = DIVISION_ICONS[division.id];
  const resolvedSrc = item.imageUrl || division.heroImageUrl;
  const isSecondaryFallback = !item.imageUrl;

  return (
    <div
      className="relative h-44 w-full overflow-hidden border-b border-slate-200"
      style={{ backgroundColor: division.accentHex }}
    >
      {resolvedSrc && !imgError ? (
        <img
          src={resolvedSrc}
          alt={lang === 'so' ? item.titleSo : item.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
            isSecondaryFallback ? 'opacity-55' : ''
          }`}
        />
      ) : null}

      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-t ${division.heroScrimClass} ${
          isSecondaryFallback ? 'opacity-95' : 'opacity-65'
        }`}
      />

      <div className="absolute inset-x-4 top-3 flex items-center justify-between gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 bg-black/30 text-white backdrop-blur-xs">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="rounded-md bg-slate-950/55 px-2 py-0.5 font-mono text-[11px] font-semibold text-white backdrop-blur-xs">
          {division.numberLabel} · {division.accountCode}
        </span>
      </div>

      <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-medium text-white/95 drop-shadow-xs">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-white/80" aria-hidden="true" />
          <span className="truncate">{item.location}</span>
        </p>
        <span className="shrink-0 font-mono text-[11px] font-semibold text-white/90 tabular-nums">
          {item.durationHintDays}d
        </span>
      </div>
    </div>
  );
}

export const DivisionStorefront: React.FC<DivisionStorefrontProps> = ({
  division,
  promoPosts,
  lang,
  currency,
  searchQuery = '',
  onClearSearch,
  onSelectCatalogItem,
  onSelectPromoPost,
  onOpenAdDashboard,
  onOpenTurkeyAllInclusive,
  onNavigateSection,
  onOpenCalculator,
  onAddCatalogItem,
  onDeleteCatalogItem,
}) => {
  const [sortOrder, setSortOrder] = useState<CatalogSortOrder>('featured');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [visibleLimit, setVisibleLimit] = useState<number>(12);
  const [addModalOpen, setAddModalOpen] = useState(false);

  useEffect(() => {
    setSelectedCity('all');
    setVisibleLimit(12);
    setViewMode('grid');
  }, [division.id]);

  useEffect(() => {
    setVisibleLimit(viewMode === 'list' ? 40 : 12);
  }, [selectedCity, searchQuery, sortOrder, viewMode]);

  const catalogCities = useMemo(
    () => extractCatalogCities(division.catalog),
    [division.catalog]
  );

  const hasCities = catalogCities.length > 1;
  const isLargeCatalog = division.catalog.length > 6;

  const publishedPosts = useMemo(
    () => filterDivisionPromos(promoPosts, searchQuery, 'published'),
    [promoPosts, searchQuery]
  );

  const totalPublishedCount = useMemo(
    () => promoPosts.filter((p) => p.published).length,
    [promoPosts]
  );

  const filteredCatalog = useMemo(
    () =>
      filterDivisionCatalog(
        division.catalog,
        searchQuery,
        sortOrder,
        hasCities ? selectedCity : 'all'
      ),
    [division.catalog, searchQuery, sortOrder, hasCities, selectedCity]
  );

  const visibleCatalog = useMemo(
    () => (isLargeCatalog ? filteredCatalog.slice(0, visibleLimit) : filteredCatalog),
    [filteredCatalog, isLargeCatalog, visibleLimit]
  );

  const remainingCount = Math.max(0, filteredCatalog.length - visibleCatalog.length);
  const hasQuery = searchQuery.trim().length > 0;

  return (
    <div className="space-y-8">
      {/* Dedicated Animated Global Logistics Showcase for Cargo Import & Export Division */}
      {division.id === 'cargo' && (
        <CargoLogisticsShowcase
          lang={lang}
          currency={currency}
          onRequestQuote={onSelectCatalogItem}
          onNavigateSection={onNavigateSection}
          onOpenCalculator={onOpenCalculator}
        />
      )}

      {/* Dedicated Animated Airline Partners Showcase + Live Flight Radar for Flights / Tickets Division */}
      {division.id === 'travel-scholarship-health' && (
        <div className="space-y-6">
          <TrustedAirlinesMarquee
            lang={lang}
            variant="division"
            showDirectoryToggle
            onSelectAirline={(airline) =>
              onSelectCatalogItem({
                id: `airline-${airline.id}`,
                title: `${airline.name} (${airline.code}) International Flight`,
                titleSo: `Duulimaad ${airline.name} (${airline.code})`,
                subtitle: `${airline.hub} · ${airline.routesNoteEn}`,
                location: airline.hub,
                priceUsd: 420,
                unitLabel: 'ticket',
                unitLabelSo: 'tigidh',
                durationHintDays: 1,
                highlights: [airline.name, airline.code, airline.hub, airline.region],
              })
            }
          />
          <GlobalFlightRadar
            lang={lang}
            currency={currency}
            onBookCorridor={(corridor) =>
              onSelectCatalogItem({
                id: `corridor-${corridor.id}`,
                title: `${corridor.fromCity} (${corridor.fromCode}) → ${corridor.toCity} (${corridor.toCode})`,
                titleSo: `Duulimaad ${corridor.fromCity} → ${corridor.toCity}`,
                subtitle: `${corridor.airlines} · ${corridor.durationHint}`,
                location: `${corridor.fromCity} → ${corridor.toCity}`,
                priceUsd: corridor.typicalPriceUsd,
                unitLabel: 'ticket',
                unitLabelSo: 'tigidh',
                durationHintDays: 1,
                highlights: [corridor.fromCode, corridor.toCode, corridor.airlines, corridor.durationHint],
              })
            }
          />
        </div>
      )}

      {/* Live Background Dash Promotional Posts */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {pickLang(lang, {
                so: 'Xayeysiisyada & Postiyada Qaybta',
                en: 'Featured Promotions & Campaign Posts',
                ar: 'العروض والحملات المميزة',
                tr: 'Öne Çıkan Kampanyalar ve İlanlar',
              })}
              {hasQuery && (
                <span className={`ml-2 font-mono text-xs font-semibold ${division.accentTextClass}`}>
                  ({publishedPosts.length}/{totalPublishedCount})
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500">
              {pickLang(lang, {
                so: 'Postiyada tooska ah ee laga soo daabacay Backroud Dash-ka qaybtan.',
                en: 'Live campaign posts published from this division’s Background Ad Dashboard.',
                ar: 'منشورات الحملات الحية المنشورة من لوحة إعلانات هذا القسم.',
                tr: 'Bu bölümün reklam panosundan canlı yayınlanan kampanyalar.',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAdDashboard}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${division.accentBorderClass} ${division.softBgClass} ${division.accentTextClass} hover:opacity-90`}
          >
            <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'so' ? 'Maamul Xayeysiiska' : 'Open Ad Dashboard'}</span>
          </button>
        </div>

        {publishedPosts.length === 0 ? (
          <div className={`rounded-xl border border-dashed p-8 text-center ${division.accentBorderClass} ${division.softBgClass}/50`}>
            <p className="text-sm font-medium text-slate-700">
              {hasQuery
                ? pickLang(lang, {
                    so: `Xayeysiis laguma helin raadhinta "${searchQuery}".`,
                    en: `No promo post matches "${searchQuery}".`,
                    ar: `لا توجد عروض تطابق "${searchQuery}".`,
                    tr: `"${searchQuery}" ile eşleşen kampanya bulunamadı.`,
                  })
                : pickLang(lang, {
                    so: 'Weli wax xayeysiis ah lama daabicin qaybtan.',
                    en: 'No promotional posts are currently published for this division.',
                    ar: 'لا توجد إعلانات منشورة حاليًا لهذا القسم.',
                    tr: 'Bu bölümde henüz yayınlanmış kampanya yok.',
                  })}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {hasQuery && onClearSearch && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'so' ? 'Nadiifi Raadhinta' : 'Clear Search'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenAdDashboard}
                className={`rounded-lg px-4 py-2 text-xs font-semibold text-white hover:opacity-90 ${division.accentBgClass}`}
              >
                {lang === 'so' ? 'Abuur Post Cusub' : 'Publish First Promo Post'}
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-4 ${
              publishedPosts.length > 1 ? 'lg:grid-cols-2' : ''
            }`}
          >
            {publishedPosts.map((post) => (
              <article
                key={post.id}
                className="group relative min-h-[235px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900"
              >
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 bg-gradient-to-r ${PROMO_THEME_CLASSES[post.themeVariant]}`}
                />
                <div className="relative flex h-full flex-col justify-between p-6">
                  <div className={`flex flex-wrap items-center justify-between gap-2 text-xs ${division.lightAccentTextClass}`}>
                    <span className="font-mono font-semibold">{post.offerHighlight}</span>
                    <span className="inline-flex items-center gap-1 text-white/85">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {lang === 'so' ? 'Ku eg:' : 'Valid until'} {post.validUntil}
                      </span>
                    </span>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-display text-xl font-bold text-white text-balance">
                      {post.title}
                    </h3>
                    <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-200">
                      {post.subtitle}
                    </p>
                  </div>

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => onSelectPromoPost(post)}
                      className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 whitespace-nowrap"
                    >
                      <span>{post.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Special Corendon-style Turkey All-Inclusive Banner inside Travel/Tourism */}
      {division.id === 'travel-scholarship-health' && onOpenTurkeyAllInclusive && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-sky-200 bg-sky-50/80 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-sky-900">
              {lang === 'so'
                ? 'Nidaamka Gaarka ah ee Dalxiiska Turkiga'
                : 'Dedicated Turkey All-Inclusive Search Engine'}
            </p>
            <p className="mt-1 text-sm text-slate-700">
              {lang === 'so'
                ? 'Baadh dhammaan huteellada Antalya, Side, Alanya & Bodrum adigoo shaandhaynaya Ultra All-Inclusive, xiddigaha iyo qiimaha.'
                : 'Browse Antalya, Side, Alanya & Bodrum resorts with faceted board-basis, star, and price filters.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenTurkeyAllInclusive}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'so' ? 'Fur Turkiga All-Inclusive' : 'Explore Turkey All-Inclusive'}</span>
          </button>
        </div>
      )}

      {/* Curated Division Services Catalog */}
      <div>
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {pickLang(lang, {
                so: `Adeegyada & Xirmooyinka — ${division.nameSo}`,
                en: `Packages & Services — ${division.nameEn}`,
                ar: `الباقات والخدمات — ${getDivisionDisplayName(division, 'ar')}`,
                tr: `Paketler ve Hizmetler — ${getDivisionDisplayName(division, 'tr')}`,
              })}
              <span className={`ml-2 font-mono text-xs font-semibold ${division.accentTextClass}`}>
                ({filteredCatalog.length}/{division.catalog.length})
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              {lang === 'so' ? division.taglineSo : division.taglineEn}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {onAddCatalogItem && (
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 ${division.accentBgClass}`}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {pickLang(lang, {
                    so: division.id === 'booking-hotel' ? 'Ku Dar Huteel' : 'Ku Dar Cusub',
                    en: division.id === 'booking-hotel' ? 'Add Hotel' : 'Add Item',
                    ar: 'إضافة جديد',
                    tr: 'Yeni Ekle',
                  })}
                </span>
              </button>
            )}
            {(
              [
                { id: 'featured', so: 'Caadi', en: 'Featured', ar: 'المميز', tr: 'Öne Çıkan' },
                { id: 'price-asc', so: 'Qiime ↑', en: 'Price: Low', ar: 'السعر ↑', tr: 'Fiyat ↑' },
                { id: 'price-desc', so: 'Qiime ↓', en: 'Price: High', ar: 'السعر ↓', tr: 'Fiyat ↓' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortOrder(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  sortOrder === opt.id
                    ? `${division.accentBgClass} text-white`
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                {pickLang(lang, opt)}
              </button>
            ))}

            {isLargeCatalog && (
              <div
                role="group"
                aria-label="View mode"
                className="ml-1 inline-flex rounded-md border border-slate-200 bg-white p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  title={lang === 'so' ? 'Muuqaalka Kaadhka' : 'Grid View'}
                  className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold transition-colors ${
                    viewMode === 'grid'
                      ? `${division.accentBgClass} text-white`
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{lang === 'so' ? 'Kaadh' : 'Grid'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-pressed={viewMode === 'list'}
                  title={lang === 'so' ? 'Muuqaalka Liiska' : 'List View'}
                  className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold transition-colors ${
                    viewMode === 'list'
                      ? `${division.accentBgClass} text-white`
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{lang === 'so' ? 'Liis' : 'List'}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* City / Region Filter Bar for multi-city catalogs */}
        {hasCities && (
          <div
            role="tablist"
            aria-label={lang === 'so' ? 'Shaandhee magaalooyinka' : 'Filter by city'}
            className="mb-4 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/90 p-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCity === 'all'}
              onClick={() => setSelectedCity('all')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCity === 'all'
                  ? `${division.accentBgClass} text-white shadow-xs`
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
              }`}
            >
              <span>
                {pickLang(lang, {
                  so: 'Dhammaan',
                  en: 'All Cities',
                  ar: 'الكل',
                  tr: 'Tümü',
                })}
              </span>
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  selectedCity === 'all' ? 'text-white/85' : 'text-slate-400'
                }`}
              >
                {division.catalog.length}
              </span>
            </button>
            {catalogCities.map(({ city, count }) => {
              const active = selectedCity === city;
              return (
                <button
                  key={city}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCity(city)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? `${division.accentBgClass} text-white shadow-xs`
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <MapPin className="h-3 w-3 opacity-75" aria-hidden="true" />
                  <span>{city}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-white/85' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {filteredCatalog.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              {pickLang(lang, {
                so: `Adeeg ama xirmo laguma helin raadhinta "${searchQuery}".`,
                en: `No package in ${division.nameEn} matches "${searchQuery}".`,
                ar: `لا توجد باقة تطابق "${searchQuery}".`,
                tr: `"${searchQuery}" ile eşleşen paket bulunamadı.`,
              })}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {selectedCity !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedCity('all')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <span>{lang === 'so' ? 'Muuji Dhammaan Magaalooyinka' : 'All Cities'}</span>
                </button>
              )}
              {onAddCatalogItem && (
                <button
                  type="button"
                  onClick={() => setAddModalOpen(true)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white hover:opacity-90 ${division.accentBgClass}`}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'so' ? 'Ku Dar Adeeg Cusub' : 'Add New Item'}</span>
                </button>
              )}
              {onClearSearch && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'so' ? 'Muuji Dhammaan Adeegyada' : 'Reset Search'}</span>
                </button>
              )}
            </div>
          </div>
        ) : viewMode === 'list' && isLargeCatalog ? (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="divide-y divide-slate-100">
              {visibleCatalog.map((item, idx) => (
                <article
                  key={item.id}
                  className={`flex flex-col gap-3 p-3.5 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between ${division.hoverBorderClass}`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="hidden w-7 shrink-0 font-mono text-xs font-semibold text-slate-400 tabular-nums sm:inline-block">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div
                      className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200"
                      style={{ backgroundColor: division.accentHex }}
                    >
                      <img
                        src={item.imageUrl || division.heroImageUrl}
                        alt={lang === 'so' ? item.titleSo : item.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-sm font-bold text-slate-900">
                        {lang === 'so' ? item.titleSo : item.title}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {item.location} · {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 pl-0 sm:shrink-0 sm:justify-end sm:pl-4">
                    <div className="text-left sm:text-right">
                      <span className="font-display text-base font-bold tabular-nums text-slate-900">
                        {formatCurrency(item.priceUsd, currency)}
                      </span>
                      <span className="ml-1 text-[11px] text-slate-500">
                        / {lang === 'so' ? item.unitLabelSo : item.unitLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {item.isCustom && onDeleteCatalogItem && (
                        <button
                          type="button"
                          onClick={() => onDeleteCatalogItem(division.id, item.id)}
                          aria-label={`Delete ${item.title}`}
                          title={lang === 'so' ? 'Tirtir' : 'Delete'}
                          className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectCatalogItem(item)}
                        className={`rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 ${division.accentBgClass}`}
                      >
                        {pickLang(lang, {
                          so: 'Codso',
                          en: 'Book',
                          ar: 'احجز',
                          tr: 'Seç',
                        })}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-5 ${
              visibleCatalog.length === 2 ||
              visibleCatalog.length === 4 ||
              (visibleCatalog.length >= 4 &&
                visibleCatalog.length % 3 === 1 &&
                visibleCatalog.length % 2 === 0)
                ? 'md:grid-cols-2'
                : 'md:grid-cols-3'
            }`}
          >
            {visibleCatalog.map((item) => (
              <article
                key={item.id}
                className={`group flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:shadow-md ${division.hoverBorderClass}`}
              >
                <div>
                  <CatalogItemMedia division={division} item={item} lang={lang} />

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {lang === 'so' ? item.titleSo : item.title}
                      </h3>
                      {item.isCustom && (
                        <span className="shrink-0 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
                          {lang === 'so' ? 'Cusub' : 'New'}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.subtitle}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                      {item.highlights.map((hl) => (
                        <li key={hl} className="flex items-center gap-2 text-xs text-slate-700">
                          <Check className={`h-3.5 w-3.5 shrink-0 ${division.accentTextClass}`} aria-hidden="true" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className={`flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 ${division.softBgClass}/60`}>
                  <div>
                    <span className="font-display text-xl font-bold tabular-nums text-slate-900">
                      {formatCurrency(item.priceUsd, currency)}
                    </span>
                    <span className="ml-1 text-xs text-slate-500">
                      / {lang === 'so' ? item.unitLabelSo : item.unitLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.isCustom && onDeleteCatalogItem && (
                      <button
                        type="button"
                        onClick={() => onDeleteCatalogItem(division.id, item.id)}
                        aria-label={`Delete ${item.title}`}
                        title={lang === 'so' ? 'Tirtir' : 'Delete'}
                        className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelectCatalogItem(item)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 ${division.accentBgClass}`}
                    >
                      {pickLang(lang, {
                        so: 'Codso',
                        en: 'Select & Book',
                        ar: 'احجز الآن',
                        tr: 'Seç ve Rezerve Et',
                      })}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination / Show More Controls for large catalogs */}
        {isLargeCatalog && remainingCount > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setVisibleLimit((prev) => prev + (viewMode === 'list' ? 40 : 12))}
              className={`rounded-lg px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 ${division.accentBgClass}`}
            >
              {pickLang(lang, {
                so: `Muuji Kuwa Kale (+${Math.min(remainingCount, viewMode === 'list' ? 40 : 12)})`,
                en: `Show More (+${Math.min(remainingCount, viewMode === 'list' ? 40 : 12)})`,
                ar: `عرض المزيد (+${Math.min(remainingCount, viewMode === 'list' ? 40 : 12)})`,
                tr: `Daha Fazla Göster (+${Math.min(remainingCount, viewMode === 'list' ? 40 : 12)})`,
              })}
            </button>
            <button
              type="button"
              onClick={() => setVisibleLimit(filteredCatalog.length)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {pickLang(lang, {
                so: `Muuji Dhammaan (${filteredCatalog.length})`,
                en: `Show All (${filteredCatalog.length})`,
                ar: `عرض الكل (${filteredCatalog.length})`,
                tr: `Tümünü Göster (${filteredCatalog.length})`,
              })}
            </button>
          </div>
        )}
      </div>

      {onAddCatalogItem && (
        <AddCatalogItemModal
          isOpen={addModalOpen}
          division={division}
          lang={lang}
          defaultCity={selectedCity}
          onAdd={onAddCatalogItem}
          onClose={() => setAddModalOpen(false)}
        />
      )}
    </div>
  );
};
