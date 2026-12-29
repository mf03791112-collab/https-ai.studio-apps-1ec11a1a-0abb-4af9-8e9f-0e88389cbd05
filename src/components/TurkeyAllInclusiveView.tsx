import React, { useMemo, useState } from 'react';
import { MapPin, Plus, Search, SlidersHorizontal, Star, Trash2, Utensils, Waves, X } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/divisions';
import { TURKEY_RESORTS } from '../data/turkeyResorts';
import type { LanguageCode, TurkeyFilterState, TurkeyResort } from '../types/agency';
import { filterTurkeyResorts } from '../utils/agencyLogic';
import { formatCurrency, pickLang, type CurrencyCode } from '../utils/international';
import { AddTurkeyResortModal } from './AddTurkeyResortModal';

interface TurkeyAllInclusiveViewProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  resorts?: TurkeyResort[];
  onBookResort: (resort: TurkeyResort) => void;
  onAddResort?: (resort: TurkeyResort) => void;
  onDeleteResort?: (resortId: string) => void;
}

const DEFAULT_FILTERS: TurkeyFilterState = {
  region: 'all',
  boardBasis: 'all',
  minStars: 3,
  minScore: 0,
  maxPriceUsd: 2000,
  durationGroup: 'all',
  searchQuery: '',
  sortBy: 'recommended',
};

export const TurkeyAllInclusiveView: React.FC<TurkeyAllInclusiveViewProps> = ({
  lang,
  currency,
  resorts = TURKEY_RESORTS,
  onBookResort,
  onAddResort,
  onDeleteResort,
}) => {
  const [filters, setFilters] = useState<TurkeyFilterState>(DEFAULT_FILTERS);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const filteredResorts = useMemo(
    () => filterTurkeyResorts(resorts, filters),
    [resorts, filters]
  );

  const activeFiltersList = useMemo(() => {
    const items: Array<{ key: string; label: string; clear: () => void }> = [];
    if (filters.region !== 'all') {
      items.push({
        key: 'region',
        label: filters.region,
        clear: () => setFilters((f) => ({ ...f, region: 'all' })),
      });
    }
    if (filters.boardBasis !== 'all') {
      items.push({
        key: 'board',
        label: filters.boardBasis,
        clear: () => setFilters((f) => ({ ...f, boardBasis: 'all' })),
      });
    }
    if (filters.minStars > 3) {
      items.push({
        key: 'stars',
        label: `${filters.minStars}+ Stars`,
        clear: () => setFilters((f) => ({ ...f, minStars: 3 })),
      });
    }
    if (filters.minScore > 0) {
      items.push({
        key: 'score',
        label: `Score ${filters.minScore}+`,
        clear: () => setFilters((f) => ({ ...f, minScore: 0 })),
      });
    }
    if (filters.durationGroup !== 'all') {
      items.push({
        key: 'duration',
        label:
          filters.durationGroup === 'short'
            ? '1–6 Nights'
            : filters.durationGroup === 'week'
            ? '7–9 Nights'
            : '10+ Nights',
        clear: () => setFilters((f) => ({ ...f, durationGroup: 'all' })),
      });
    }
    if (filters.maxPriceUsd < 2000) {
      items.push({
        key: 'price',
        label: `Max $${filters.maxPriceUsd} p.p.`,
        clear: () => setFilters((f) => ({ ...f, maxPriceUsd: 2000 })),
      });
    }
    if (filters.searchQuery.trim()) {
      items.push({
        key: 'search',
        label: `"${filters.searchQuery.trim()}"`,
        clear: () => setFilters((f) => ({ ...f, searchQuery: '' })),
      });
    }
    return items;
  }, [filters]);

  return (
    <section aria-label="Turkey All-Inclusive Holidays" className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb & Hero Banner (Corendon Turkey All-Inclusive Inspired) */}
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="font-semibold text-sky-700">Al Jazeera Travel</span>
        <span aria-hidden="true">/</span>
        <span className="font-medium text-teal-700">{lang === 'so' ? 'Dalxiiska' : 'Tourism'}</span>
        <span aria-hidden="true">/</span>
        <span className="font-bold text-rose-700">
          {lang === 'so' ? 'Turkiga All-Inclusive (Antalya · Side · Alanya · Bodrum)' : 'Turkey All-Inclusive'}
        </span>
      </div>

      <div className="relative mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
        <img
          src={IMAGE_ASSETS.turkeyResort}
          alt="Turkish Riviera All-Inclusive Beach Resort in Antalya"
          referrerPolicy="no-referrer"
          className="h-64 w-full object-cover sm:h-72"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/60 to-slate-900/20"
        />
        <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8 lg:max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-amber-300">
            {lang === 'so'
              ? 'Nidaamka Dalxiiska Turkiga · Laga bilaabo Hargeysa, Muqdisho & Caalamka'
              : 'Turkish Riviera & Aegean Resorts · Departing Somalia, Somaliland & Worldwide'}
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            {lang === 'so'
              ? 'Xirmooyinka Turkiga All-Inclusive'
              : 'Turkey All-Inclusive Resorts'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-100 sm:text-base">
            {lang === 'so'
              ? 'Xirmooyin dhammaystiran oo leh huteel 4-5 xiddigood ah, cuntooyin Xalaal All-Inclusive ah, duulimaad iyo soo-dhaweyn garoonka Antalya, Side, Alanya, iyo Bodrum.'
              : 'Flights, 4 & 5-star beachfront resorts, 24-hour Halal All-Inclusive dining, and airport transfers across Antalya, Side, Alanya, Belek, and Bodrum.'}
          </p>
        </div>
      </div>

      {/* Active Filters Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-700">
            {lang === 'so' ? 'Shaandhaynta firfircoon:' : 'Chosen filters:'}
          </span>
          {activeFiltersList.length === 0 ? (
            <span className="text-xs text-slate-500">
              {lang === 'so' ? 'Dhammaan goobaha Turkiga' : 'All Turkey All-Inclusive Resorts'}
            </span>
          ) : (
            <>
              {activeFiltersList.map((af) => (
                <button
                  key={af.key}
                  type="button"
                  onClick={af.clear}
                  className="inline-flex items-center gap-1.5 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-900 hover:bg-teal-100 whitespace-nowrap shrink-0"
                >
                  <span>{af.label}</span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="text-xs font-medium text-slate-600 underline underline-offset-4 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                {lang === 'so' ? 'Tirtir dhammaan' : 'Clear all'}
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onAddResort && (
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'so' ? 'Ku Dar Resort' : 'Add Resort'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowMobileFilters((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 lg:hidden whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'so' ? 'Shaandhayn' : 'Filters'}</span>
          </button>

          <label className="flex items-center gap-2 text-xs text-slate-600">
            <span className="whitespace-nowrap">{lang === 'so' ? 'Kala saar:' : 'Sort by:'}</span>
            <select
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  sortBy: e.target.value as TurkeyFilterState['sortBy'],
                }))
              }
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-teal-700 focus:outline-none"
            >
              <option value="recommended">{lang === 'so' ? 'Kuwa loogu jecel yahay' : 'Recommended'}</option>
              <option value="price_asc">{lang === 'so' ? 'Qiimaha: Ugu jaban' : 'Price: Low to High'}</option>
              <option value="price_desc">{lang === 'so' ? 'Qiimaha: Ugu sarreeya' : 'Price: High to Low'}</option>
              <option value="rating_desc">{lang === 'so' ? 'Qiimeynta Martida' : 'Top Guest Score'}</option>
            </select>
          </label>
        </div>
      </div>

      {/* Main 2-Column Faceted Search Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Faceted Sidebar */}
        <aside
          className={`lg:col-span-3 ${
            showMobileFilters ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="overflow-hidden rounded-xl border border-cyan-200 bg-white p-5 space-y-6 shadow-2xs">
            <div>
              <h2 className="font-display text-sm font-bold text-rose-800">
                {lang === 'so' ? 'Shaandhee Xirmooyinka' : 'Filter Holidays'}
              </h2>
              <div className="relative mt-3">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  type="text"
                  value={filters.searchQuery}
                  onChange={(e) => setFilters((f) => ({ ...f, searchQuery: e.target.value }))}
                  placeholder={lang === 'so' ? 'Raadi huteel ama magaalo...' : 'Search resort or town...'}
                  aria-label="Search Turkey resorts"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Region */}
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-bold text-sky-800">
                {lang === 'so' ? 'Gobolka Turkiga' : 'Destination Region'}
              </p>
              <div className="mt-2.5 space-y-1.5 text-xs">
                {[
                  { value: 'all', label: lang === 'so' ? 'Dhammaan Gobollada' : 'All Regions' },
                  { value: 'Turkish Riviera', label: 'Turkish Riviera (Antalya · Side · Alanya)' },
                  { value: 'Aegean Coast', label: 'Aegean Coast (Bodrum · Marmaris)' },
                  { value: 'Istanbul & Cappadocia', label: 'Istanbul & Heritage' },
                ].map((opt) => (
                  <label key={opt.value} className="flex cursor-pointer items-center gap-2 py-1 text-slate-700">
                    <input
                      type="radio"
                      name="turkey-region"
                      checked={filters.region === opt.value}
                      onChange={() => setFilters((f) => ({ ...f, region: opt.value }))}
                      className="accent-teal-700"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Board Basis (Verzorging) */}
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-bold text-emerald-800">
                {lang === 'so' ? 'Nidaamka Cuntada (Board)' : 'Board Basis'}
              </p>
              <div className="mt-2.5 space-y-1.5 text-xs">
                {['all', 'Ultra All Inclusive', 'All Inclusive', 'Half Board', 'Bed & Breakfast'].map((b) => (
                  <label key={b} className="flex cursor-pointer items-center gap-2 py-1 text-slate-700">
                    <input
                      type="radio"
                      name="turkey-board"
                      checked={filters.boardBasis === b}
                      onChange={() => setFilters((f) => ({ ...f, boardBasis: b }))}
                      className="accent-teal-700"
                    />
                    <span>{b === 'all' ? (lang === 'so' ? 'Dhammaan' : 'All Board Types') : b}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Duration */}
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-bold text-violet-800">
                {lang === 'so' ? 'Muddada Safarka' : 'Duration'}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                {[
                  { id: 'all', label: lang === 'so' ? 'Dhammaan' : 'Any' },
                  { id: 'short', label: '1–6 Nights' },
                  { id: 'week', label: '7–9 Nights' },
                  { id: 'extended', label: '10+ Nights' },
                ].map((dur) => (
                  <button
                    key={dur.id}
                    type="button"
                    onClick={() =>
                      setFilters((f) => ({
                        ...f,
                        durationGroup: dur.id as TurkeyFilterState['durationGroup'],
                      }))
                    }
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      filters.durationGroup === dur.id
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {dur.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Star Rating & Guest Score */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <div>
                <p className="text-xs font-bold text-amber-800">
                  {lang === 'so' ? 'Xiddigaha Ugu Yar' : 'Minimum Stars'}
                </p>
                <div className="mt-2 flex gap-1.5">
                  {[3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setFilters((f) => ({ ...f, minStars: s }))}
                      className={`flex-1 rounded-md border py-1.5 text-xs font-medium ${
                        filters.minStars === s
                          ? 'border-teal-700 bg-teal-50 text-teal-900'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {s}★+
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {lang === 'so' ? 'Qiimaha Ugu Badan p.p.' : 'Max Price p.p.'}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-teal-800">
                    {formatCurrency(filters.maxPriceUsd, currency)}
                  </span>
                </div>
                <input
                  type="range"
                  min={600}
                  max={2000}
                  step={50}
                  value={filters.maxPriceUsd}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, maxPriceUsd: Number(e.target.value) }))
                  }
                  aria-label="Maximum price per person"
                  className="mt-2 w-full accent-teal-700"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Right Resort Results Feed */}
        <div className="lg:col-span-9 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              <span className="font-semibold tabular-nums text-slate-900">
                {filteredResorts.length}
              </span>{' '}
              {lang === 'so'
                ? 'xirmo oo Turkiga ah ayaa la helay'
                : 'Turkish resorts match your selection'}
            </p>
          </div>

          {filteredResorts.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-sm font-medium text-slate-800">
                {lang === 'so'
                  ? 'Wax natiijo ah lagama helin shaandhayntan.'
                  : 'No Turkish resorts match these exact filters.'}
              </p>
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
              >
                {lang === 'so' ? 'Dib u celi shaandhaynta' : 'Reset Filters'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredResorts.map((resort) => {
                const savings = resort.originalPriceUsd - resort.pricePerPersonUsd;
                const regionStyle =
                  resort.region === 'Turkish Riviera'
                    ? {
                        card: 'border-cyan-200 hover:border-cyan-400',
                        bar: 'bg-cyan-600',
                        regionText: 'text-cyan-700',
                        title: 'text-cyan-950',
                        btn: 'bg-rose-600 hover:bg-rose-700',
                      }
                    : resort.region === 'Aegean Coast'
                    ? {
                        card: 'border-sky-200 hover:border-sky-400',
                        bar: 'bg-sky-600',
                        regionText: 'text-sky-700',
                        title: 'text-sky-950',
                        btn: 'bg-sky-700 hover:bg-sky-800',
                      }
                    : {
                        card: 'border-amber-200 hover:border-amber-400',
                        bar: 'bg-amber-500',
                        regionText: 'text-amber-700',
                        title: 'text-indigo-950',
                        btn: 'bg-amber-600 hover:bg-amber-700',
                      };
                return (
                  <article
                    key={resort.id}
                    className={`relative grid grid-cols-1 overflow-hidden rounded-xl border bg-white transition-shadow hover:shadow-md md:grid-cols-12 ${regionStyle.card}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-0 z-10 h-1 ${regionStyle.bar}`}
                    />
                    {/* Left Photo */}
                    <div className="relative md:col-span-4">
                      <img
                        src={resort.imageUrl}
                        alt={resort.name}
                        referrerPolicy="no-referrer"
                        className="h-52 w-full object-cover md:h-full"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 to-transparent"
                      />
                      <span className="absolute bottom-3 left-3 rounded bg-black/45 px-2 py-0.5 text-[11px] font-semibold text-amber-200 backdrop-blur-xs">
                        {resort.highlightTag}
                      </span>
                    </div>

                    {/* Middle Resort Details */}
                    <div className="flex flex-col justify-between p-5 md:col-span-5">
                      <div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className={`font-bold ${regionStyle.regionText}`}>{resort.region}</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                            <span>{resort.stars}-Star</span>
                          </span>
                        </div>

                        <h3 className={`mt-1 font-display text-lg font-extrabold ${regionStyle.title}`}>
                          {resort.name}
                        </h3>

                        <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-teal-700">
                          <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" aria-hidden="true" />
                          <span>{resort.subRegion}</span>
                        </p>

                        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                          {resort.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-3 text-xs">
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{resort.boardBasis}</span>
                        </span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="inline-flex items-center gap-1 font-medium text-sky-700">
                          <Waves className="h-3.5 w-3.5 text-sky-500" aria-hidden="true" />
                          <span>
                            {resort.distanceToBeachMeters === 0
                              ? 'Direct Beachfront'
                              : `${resort.distanceToBeachMeters}m to beach`}
                          </span>
                        </span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-semibold text-violet-700">{resort.durationNights} Nights</span>
                      </div>
                    </div>

                    {/* Right Price & Booking Action */}
                    <div className="flex flex-col justify-between border-t border-slate-100 bg-gradient-to-b from-slate-50/90 to-sky-50/40 p-5 md:col-span-3 md:border-l md:border-t-0">
                      <div className="flex items-start justify-between md:flex-col md:items-end md:text-right">
                        <div>
                          <span className="inline-block rounded-md bg-gradient-to-r from-teal-700 to-emerald-600 px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums text-white shadow-2xs">
                            {resort.guestScore.toFixed(1)} / 10
                          </span>
                          <p className="mt-1 text-[11px] font-medium text-indigo-700 tabular-nums">
                            {resort.reviewCount} reviews
                          </p>
                        </div>

                        <div className="mt-0 md:mt-4">
                          <p className="text-[11px] font-medium text-slate-600">
                            {pickLang(lang, {
                              so: 'Laga bilaabo (qofkiiba)',
                              en: 'From (per person)',
                              ar: 'ابتداءً من (للشخص)',
                              tr: 'Kişi başı fiyat',
                            })}
                          </p>
                          <div className="flex items-baseline gap-2 md:justify-end">
                            <span className="text-xs text-rose-400 line-through tabular-nums">
                              {formatCurrency(resort.originalPriceUsd, currency)}
                            </span>
                            <span className="font-display text-2xl font-extrabold tabular-nums text-indigo-950">
                              {formatCurrency(resort.pricePerPersonUsd, currency)}
                            </span>
                          </div>
                          <p className="text-[11px] font-bold text-emerald-700 tabular-nums">
                            Save {formatCurrency(savings, currency)} · Flight + Hotel
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center gap-1.5">
                        {resort.isCustom && onDeleteResort && (
                          <button
                            type="button"
                            onClick={() => onDeleteResort(resort.id)}
                            aria-label={`Delete ${resort.name}`}
                            title={lang === 'so' ? 'Tirtir' : 'Delete'}
                            className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onBookResort(resort)}
                          className={`flex-1 rounded-lg px-4 py-2.5 text-xs font-bold text-white transition-colors whitespace-nowrap shadow-2xs ${regionStyle.btn}`}
                        >
                          {pickLang(lang, {
                            so: 'Qabso Xirmadan',
                            en: 'Book Resort Package',
                            ar: 'احجز الباقة',
                            tr: 'Tatil Paketini Ayırt',
                          })}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {onAddResort && (
        <AddTurkeyResortModal
          isOpen={addModalOpen}
          lang={lang}
          onAdd={onAddResort}
          onClose={() => setAddModalOpen(false)}
        />
      )}
    </section>
  );
};
