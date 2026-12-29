import React, { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Megaphone, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/divisions';
import type { DivisionConfig, DivisionId, LanguageCode, PromoPost } from '../types/agency';
import { filterDivisionPromos, type PromoStatusFilter } from '../utils/divisionSearch';
import { pickLang } from '../utils/international';
import { PROMO_THEME_CLASSES } from './DivisionStorefront';

interface BackgroundAdDashboardProps {
  division: DivisionConfig;
  promoPosts: PromoPost[];
  lang: LanguageCode;
  searchQuery?: string;
  onClearSearch?: () => void;
  onAddPromoPost: (post: PromoPost) => void;
  onTogglePublish: (postId: string) => void;
  onDeletePromoPost: (postId: string) => void;
}

const BACKDROP_OPTIONS = [
  { label: '01 · Makkah Haram Dawn (Haj & Umrah)', url: IMAGE_ASSETS.hajjUmrah },
  { label: '02 · Cargo Import & Export Logistics', url: IMAGE_ASSETS.cargoLogistics },
  { label: '03 · Booking Hotels & Resorts', url: IMAGE_ASSETS.bookingHotel },
  { label: '04 · Real Estate Villas & Apartments', url: IMAGE_ASSETS.rentalHome },
  { label: '05 · Car Sale & Rental Fleet', url: IMAGE_ASSETS.carFleet },
  { label: '06 · Scholarship, Health & Travel Hub', url: IMAGE_ASSETS.scholarshipHealth },
  { label: '06b · Turkey All-Inclusive Coastal Resort', url: IMAGE_ASSETS.turkeyResort },
  { label: '06c · International Airline Tickets', url: IMAGE_ASSETS.flightTickets },
  { label: '06d · Visa & Passport Services', url: IMAGE_ASSETS.visaServices },
  { label: '07 · Showroom & Exhibition Marketing', url: IMAGE_ASSETS.showroomExpo },
];

const DIVISION_DEFAULT_THEME: Record<DivisionId, PromoPost['themeVariant']> = {
  'hajj-umrah': 'emerald-haram',
  cargo: 'freight-indigo',
  'booking-hotel': 'coastal-teal',
  'real-estate': 'sand-gold',
  'car-sale-rental': 'royal-blue',
  'travel-scholarship-health': 'aviation-cyan',
  'showroom-marketing': 'sunset-amber',
};

export const BackgroundAdDashboard: React.FC<BackgroundAdDashboardProps> = ({
  division,
  promoPosts,
  lang,
  searchQuery = '',
  onClearSearch,
  onAddPromoPost,
  onTogglePublish,
  onDeletePromoPost,
}) => {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [offerHighlight, setOfferHighlight] = useState('Special Offer · 15% Off');
  const [ctaLabel, setCtaLabel] = useState('Book Offer Now');
  const [validUntil, setValidUntil] = useState(
    new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [imageUrl, setImageUrl] = useState<string>(
    division.heroImageUrl || IMAGE_ASSETS.turkeyResort
  );
  const [themeVariant, setThemeVariant] = useState<PromoPost['themeVariant']>(
    DIVISION_DEFAULT_THEME[division.id]
  );

  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PromoStatusFilter>('all');

  useEffect(() => {
    setImageUrl(division.heroImageUrl || IMAGE_ASSETS.turkeyResort);
    setThemeVariant(DIVISION_DEFAULT_THEME[division.id]);
  }, [division.id, division.heroImageUrl]);

  const combinedQuery = [searchQuery, localSearch].filter(Boolean).join(' ').trim();

  const filteredPosts = useMemo(
    () => filterDivisionPromos(promoPosts, combinedQuery, statusFilter),
    [promoPosts, combinedQuery, statusFilter]
  );

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subtitle.trim()) return;

    onAddPromoPost({
      id: `ad-${Date.now()}`,
      divisionId: division.id,
      title: title.trim(),
      subtitle: subtitle.trim(),
      offerHighlight: offerHighlight.trim() || 'Featured Deal',
      ctaLabel: ctaLabel.trim() || 'Request Offer',
      imageUrl,
      themeVariant,
      validUntil,
      published: true,
      createdAt: new Date().toISOString().slice(0, 16),
    });

    setTitle('');
    setSubtitle('');
  };

  return (
    <div className="space-y-8">
      <div>
        <p className={`font-mono text-xs font-semibold ${division.accentTextClass}`}>
          {division.numberLabel} · {lang === 'so' ? 'Backroud Dash — Xayeysiinta' : 'Background Ad Dashboard'}
        </p>
        <h2 className="mt-0.5 font-display text-xl font-bold text-slate-900">
          {lang === 'so'
            ? `Maamulka Postiyada & Xayeysiiska — ${division.nameSo}`
            : `Promotional Post Studio — ${division.nameEn}`}
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          {lang === 'so'
            ? 'Halkan ka abuur oo ka daabac postiyada xayeysiiska leh sawirka dambe (background) ee ka muuqanaya bogga hore ee qaybtan.'
            : 'Design and publish promotional backdrop posts using all 7 division photography sets and color themes.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Ad Composer Form */}
        <form
          onSubmit={handlePublishPost}
          className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <Megaphone className={`h-4 w-4 ${division.accentTextClass}`} aria-hidden="true" />
            <span>{lang === 'so' ? 'Diyaari Post Xayeysiis Cusub' : 'Compose New Promo Post'}</span>
          </div>

          <div>
            <label htmlFor="ad-title" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Cinwaanka Xayeysiiska *' : 'Headline *'}
            </label>
            <input
              id="ad-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Xirmo Cusub oo Antalya All-Inclusive ah"
              className={`mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none ${division.focusBorderClass}`}
            />
          </div>

          <div>
            <label htmlFor="ad-subtitle" className="block text-xs font-semibold text-slate-700">
              {lang === 'so' ? 'Faahfaahinta Postiga *' : 'Offer Description *'}
            </label>
            <textarea
              id="ad-subtitle"
              rows={3}
              required
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Describe routes, hotel stars, pricing, or validity..."
              className={`mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none ${division.focusBorderClass}`}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="ad-highlight" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Qiimaha / Fariinta' : 'Price / Offer Tag'}
              </label>
              <input
                id="ad-highlight"
                type="text"
                value={offerHighlight}
                onChange={(e) => setOfferHighlight(e.target.value)}
                className={`mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none ${division.focusBorderClass}`}
              />
            </div>
            <div>
              <label htmlFor="ad-cta" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Qoraalka Badhanka' : 'Button Label'}
              </label>
              <input
                id="ad-cta"
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className={`mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none ${division.focusBorderClass}`}
              />
            </div>
            <div>
              <label htmlFor="ad-valid" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Ku Eg Yahay' : 'Valid Until'}
              </label>
              <input
                id="ad-valid"
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className={`mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:outline-none ${division.focusBorderClass}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ad-bg-image" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Sawirka Dambe (Background)' : 'Background Photography'}
              </label>
              <select
                id="ad-bg-image"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className={`mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none ${division.focusBorderClass}`}
              >
                {BACKDROP_OPTIONS.map((opt) => (
                  <option key={opt.url} value={opt.url}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ad-theme" className="block text-xs font-semibold text-slate-700">
                {lang === 'so' ? 'Midabka Scrim-ka' : 'Backdrop Tint'}
              </label>
              <select
                id="ad-theme"
                value={themeVariant}
                onChange={(e) => setThemeVariant(e.target.value as PromoPost['themeVariant'])}
                className={`mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none ${division.focusBorderClass}`}
              >
                <option value="emerald-haram">01 · Sacred Emerald</option>
                <option value="freight-indigo">02 · Freight Indigo</option>
                <option value="coastal-teal">03 · Coastal Teal</option>
                <option value="sand-gold">04 · Sand Gold</option>
                <option value="royal-blue">05 · Royal Blue</option>
                <option value="aviation-cyan">06 · Sky / Aviation Cyan</option>
                <option value="sunset-amber">07 · Showroom Crimson</option>
                <option value="diplomatic-violet">Diplomatic Violet</option>
                <option value="obsidian-gold">Obsidian Gold</option>
                <option value="midnight-slate">Classic Midnight Slate</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className={`inline-flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold text-white hover:opacity-90 ${division.accentBgClass}`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'so' ? 'Daabac Postiga Xayeysiiska' : 'Publish Post to Storefront'}</span>
          </button>
        </form>

        {/* Live Backdrop Preview */}
        <div className="lg:col-span-6 space-y-3">
          <p className="text-xs font-semibold text-slate-700">
            {lang === 'so' ? 'Hordhaca Postiga (Live Preview)' : 'Live Storefront Preview'}
          </p>
          <div className="relative min-h-[260px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
            <img
              src={imageUrl}
              alt="Ad backdrop preview"
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className={`absolute inset-0 bg-gradient-to-r ${PROMO_THEME_CLASSES[themeVariant]}`}
            />
            <div className="relative flex h-full min-h-[260px] flex-col justify-between p-6">
              <div className={`flex items-center justify-between text-xs ${division.lightAccentTextClass}`}>
                <span className="font-mono font-semibold">{offerHighlight}</span>
                <span className="text-slate-200">Valid until {validUntil}</span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  {title || (lang === 'so' ? 'Cinwaanka Postigaaga Halkan Ayuu Muuqanayaa' : 'Your Promo Headline Appears Here')}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {subtitle ||
                    (lang === 'so'
                      ? 'Ku qor faahfaahinta xayeysiiska si macaamiishu u arkaan bogga hore.'
                      : 'Add your campaign details on the left to preview how customers see this banner.')}
                </p>
              </div>
              <div>
                <span className="inline-block rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900">
                  {ctaLabel || 'Book Now'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Existing Promo Posts List */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900">
            {lang === 'so'
              ? `Postiyada Kaydsan (${filteredPosts.length}/${promoPosts.length})`
              : `Division Campaign Posts (${filteredPosts.length}/${promoPosts.length})`}
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'all', so: 'Dhammaan', en: 'All' },
                  { id: 'published', so: 'Daabacan', en: 'Live' },
                  { id: 'draft', so: 'Qarsoon', en: 'Draft' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    statusFilter === opt.id
                      ? `${division.accentBgClass} text-white`
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {lang === 'so' ? opt.so : opt.en}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-48">
              <Search
                className="pointer-events-none absolute left-2.5 top-1.5 h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder={lang === 'so' ? 'Raadi post...' : 'Search promos...'}
                aria-label="Search campaign posts"
                className={`w-full rounded-lg border border-slate-300 bg-white py-1 pl-7 pr-7 text-[11px] text-slate-900 focus:outline-none ${division.focusBorderClass}`}
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch('')}
                  aria-label="Clear promo search"
                  className="absolute right-1.5 top-1 rounded p-0.5 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-xs font-medium text-slate-700">
              {pickLang(lang, {
                so: 'Wax post xayeysiis ah laguma helin raadhinta.',
                en: 'No campaign posts match your current search or filter.',
                ar: 'لا توجد منشورات تطابق البحث أو التصفية.',
                tr: 'Arama veya filtre ile eşleşen kampanya yok.',
              })}
            </p>
            <button
              type="button"
              onClick={() => {
                setLocalSearch('');
                setStatusFilter('all');
                if (onClearSearch) onClearSearch();
              }}
              className={`mt-3 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 ${division.accentBgClass}`}
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{lang === 'so' ? 'Nadiifi' : 'Reset'}</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    referrerPolicy="no-referrer"
                    className="h-14 w-20 rounded-lg border border-slate-200 object-cover shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`font-mono font-semibold ${division.accentTextClass}`}>
                        {post.offerHighlight}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={post.published ? 'text-emerald-700 font-medium' : 'text-slate-500'}>
                        {post.published ? 'Live on Storefront' : 'Hidden Draft'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">{post.title}</p>
                    <p className="text-xs text-slate-500">Valid until {post.validUntil}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTogglePublish(post.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    {post.published ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === 'so' ? 'Qari' : 'Unpublish'}</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === 'so' ? 'Daabac' : 'Publish'}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePromoPost(post.id)}
                    aria-label={`Delete post ${post.title}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
