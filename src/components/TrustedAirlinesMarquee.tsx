import React, { useState } from 'react';
import {
  ArrowRight,
  LayoutGrid,
  Pause,
  Plane,
  Play,
  Radar,
  Sparkles,
} from 'lucide-react';
import {
  AIRLINE_PARTNERS,
  AIRLINE_ROW_1,
  AIRLINE_ROW_2,
  type AirlinePartner,
} from '../data/airlines';
import type { LanguageCode } from '../types/agency';
import { pickLang } from '../utils/international';
import { AirlineBrandLogo } from './AirlineBrandLogo';

interface TrustedAirlinesMarqueeProps {
  lang: LanguageCode;
  variant?: 'showcase' | 'division';
  showDirectoryToggle?: boolean;
  onSelectAirline?: (airline: AirlinePartner) => void;
  onOpenFlightBookings?: () => void;
  onOpenRadar?: () => void;
}

export const TrustedAirlinesMarquee: React.FC<TrustedAirlinesMarqueeProps> = ({
  lang,
  variant = 'showcase',
  showDirectoryToggle = true,
  onSelectAirline,
  onOpenFlightBookings,
  onOpenRadar,
}) => {
  const [paused, setPaused] = useState(false);
  const [viewMode, setViewMode] = useState<'marquee' | 'grid'>('marquee');
  const [hoveredAirline, setHoveredAirline] = useState<AirlinePartner | null>(
    null
  );

  const row1Loop = [...AIRLINE_ROW_1, ...AIRLINE_ROW_1];
  const row2Loop = [...AIRLINE_ROW_2, ...AIRLINE_ROW_2];

  const handleAirlineClick = (airline: AirlinePartner) => {
    if (onSelectAirline) {
      onSelectAirline(airline);
    } else if (onOpenFlightBookings) {
      onOpenFlightBookings();
    }
  };

  return (
    <section
      aria-label="Trusted Airline Partners"
      className={`relative overflow-hidden rounded-2xl border ${
        variant === 'division'
          ? 'border-sky-200 bg-gradient-to-b from-sky-50/70 via-[#f6f8fb] to-white shadow-xs'
          : 'border-slate-200/90 bg-gradient-to-b from-[#f4f6fa] via-[#f8f9fc] to-[#f2f5f9] shadow-xs'
      }`}
    >
      {/* Subtle flying plane movement accent across the top sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-3 overflow-hidden h-8"
      >
        <div className="animate-flight-glide [animation-delay:-6s] inline-flex items-center gap-2 text-sky-500/45">
          <span className="h-[1px] w-16 bg-gradient-to-r from-transparent to-sky-400/60" />
          <Plane className="h-4 w-4" />
        </div>
      </div>

      {/* Centered Header matching Reference Screenshot */}
      <div className="relative z-10 px-5 pt-7 pb-4 sm:px-8">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="inline-flex items-center gap-2">
            <span className="h-[2px] w-6 rounded-full bg-gradient-to-r from-transparent to-sky-500" />
            <h2 className="font-display text-xs sm:text-sm font-extrabold uppercase tracking-[0.24em] text-slate-700">
              {pickLang(lang, {
                so: 'TRUSTED AIRLINE PARTNERS',
                en: 'TRUSTED AIRLINE PARTNERS',
                ar: 'شركاء الطيران المعتمدون',
                tr: 'GÜVENİLİR HAVAYOLU ORTAKLARI',
              })}
            </h2>
            <span className="h-[2px] w-6 rounded-full bg-gradient-to-l from-transparent to-rose-500" />
          </div>

          <p className="mt-1.5 text-xs text-slate-500">
            {hoveredAirline
              ? `${hoveredAirline.name} (${hoveredAirline.code}) · ${hoveredAirline.hub} — ${
                  lang === 'so'
                    ? hoveredAirline.routesNoteSo
                    : hoveredAirline.routesNoteEn
                }`
              : pickLang(lang, {
                  so: `Dhammaan shirkadaha diyaaradaha ee aan tigidhada kuugu jarno (${AIRLINE_PARTNERS.length}+ diyaaradood oo caalami ah)`,
                  en: `Book worldwide flights across ${AIRLINE_PARTNERS.length}+ leading international & regional airlines`,
                  ar: `احجز رحلاتك عبر أكثر من ${AIRLINE_PARTNERS.length} شركة طيران عالمية وإقليمية`,
                  tr: `${AIRLINE_PARTNERS.length}+ önde gelen uluslararası ve bölgesel havayolu ile bilet rezervasyonu`,
                })}
          </p>

          {/* Compact Controls Row */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            {viewMode === 'marquee' && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume airline carousel' : 'Pause airline carousel'}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  paused
                    ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/20 dark:text-amber-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2a3c5e] dark:bg-[#13203d] dark:text-slate-200'
                }`}
              >
                {paused ? (
                  <>
                    <Play className="h-3 w-3" aria-hidden="true" />
                    <span>{lang === 'so' ? 'Sii wad Dhaqdhaqaaqa' : 'Play Motion'}</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3" aria-hidden="true" />
                    <span>{lang === 'so' ? 'Haki' : 'Pause'}</span>
                  </>
                )}
              </button>
            )}

            {showDirectoryToggle && (
              <button
                type="button"
                onClick={() =>
                  setViewMode((m) => (m === 'marquee' ? 'grid' : 'marquee'))
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-800 transition-colors hover:bg-sky-100"
              >
                {viewMode === 'marquee' ? (
                  <>
                    <LayoutGrid className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {lang === 'so'
                        ? `Arag Dhammaan (${AIRLINE_PARTNERS.length})`
                        : `View All (${AIRLINE_PARTNERS.length})`}
                    </span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {lang === 'so' ? 'Qaabka Dhaqdhaqaaqa' : 'Live Marquee'}
                    </span>
                  </>
                )}
              </button>
            )}

            {onOpenRadar && (
              <button
                type="button"
                onClick={onOpenRadar}
                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-3 py-1 text-[11px] font-bold text-teal-800 transition-colors hover:bg-teal-100"
              >
                <Radar className="h-3 w-3 text-teal-600" aria-hidden="true" />
                <span>
                  {pickLang(lang, {
                    so: 'Radar Toos ah',
                    en: 'Live Radar',
                    ar: 'رادار مباشر',
                    tr: 'Canlı Radar',
                  })}
                </span>
              </button>
            )}

            {onOpenFlightBookings && variant === 'showcase' && (
              <button
                type="button"
                onClick={onOpenFlightBookings}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1 text-[11px] font-bold text-white transition-colors hover:bg-sky-700"
              >
                <Plane className="h-3 w-3" aria-hidden="true" />
                <span>
                  {pickLang(lang, {
                    so: 'Ballanso Tigidh',
                    en: 'Book Flights',
                    ar: 'احجز تذكرة',
                    tr: 'Uçak Bileti Al',
                  })}
                </span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content: Animated Dual-Row Marquee OR Full Clickable Grid */}
      {viewMode === 'marquee' ? (
        <div
          data-preserve-surface="true"
          className="airline-marquee-viewport relative z-10 mx-3 mb-4 space-y-5 rounded-xl bg-white py-5 pb-6 shadow-xs ring-1 ring-slate-200/70 sm:mx-6 dark:ring-white/15"
          onMouseLeave={() => setHoveredAirline(null)}
        >
          {/* Row 1 — Scrolling Smoothly Left */}
          <div className="overflow-hidden airline-edge-fade">
            <div
              className={`airline-track-left items-center gap-8 sm:gap-12 md:gap-14 ${
                paused ? 'airline-track-paused' : ''
              }`}
            >
              {row1Loop.map((airline, idx) => (
                <button
                  key={`${airline.id}-r1-${idx}`}
                  type="button"
                  onClick={() => handleAirlineClick(airline)}
                  onMouseEnter={() => setHoveredAirline(airline)}
                  onFocus={() => setHoveredAirline(airline)}
                  title={`${airline.name} (${airline.code}) · ${airline.hub}`}
                  className="group relative flex shrink-0 items-center justify-center rounded-xl px-4 py-2.5 transition-all duration-300 hover:-translate-y-1 hover:bg-slate-50 hover:shadow-md hover:ring-1 hover:ring-slate-200/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  <AirlineBrandLogo
                    airlineId={airline.id}
                    className="h-9 sm:h-11 w-auto opacity-95 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-100"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Row 2 — Scrolling Smoothly Right (Counter-motion for lively agency feel) */}
          <div className="overflow-hidden airline-edge-fade">
            <div
              className={`airline-track-right items-center gap-8 sm:gap-12 md:gap-14 ${
                paused ? 'airline-track-paused' : ''
              }`}
            >
              {row2Loop.map((airline, idx) => (
                <button
                  key={`${airline.id}-r2-${idx}`}
                  type="button"
                  onClick={() => handleAirlineClick(airline)}
                  onMouseEnter={() => setHoveredAirline(airline)}
                  onFocus={() => setHoveredAirline(airline)}
                  title={`${airline.name} (${airline.code}) · ${airline.hub}`}
                  className="group relative flex shrink-0 items-center justify-center rounded-xl px-4 py-2.5 transition-all duration-300 hover:-translate-y-1 hover:bg-slate-50 hover:shadow-md hover:ring-1 hover:ring-slate-200/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  <AirlineBrandLogo
                    airlineId={airline.id}
                    className="h-9 sm:h-11 w-auto opacity-95 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-100"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-10 grid grid-cols-2 gap-3 px-4 pb-8 pt-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 sm:px-6">
          {AIRLINE_PARTNERS.map((airline) => (
            <button
              key={airline.id}
              type="button"
              onClick={() => handleAirlineClick(airline)}
              onMouseEnter={() => setHoveredAirline(airline)}
              data-preserve-surface="true"
              className="group flex flex-col items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white p-3.5 text-center transition-all hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
            >
              <div className="flex h-12 items-center justify-center">
                <AirlineBrandLogo
                  airlineId={airline.id}
                  className="h-8 w-auto max-w-[140px] transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="w-full space-y-1">
                <p className="truncate text-[11px] font-bold text-slate-800">
                  {airline.name}
                </p>
                <div className="flex items-center justify-center gap-1.5">
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ring-1 ${airline.badgeClass}`}
                  >
                    {airline.code}
                  </span>
                  <span className="truncate text-[10px] text-slate-500">
                    {airline.hub}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Subtle Soft Geometric Decorative Bottom Border echoing Reference Screenshot */}
      <div
        aria-hidden="true"
        className="h-2.5 w-full bg-gradient-to-r from-rose-200/70 via-sky-200/60 to-rose-200/70"
      />
    </section>
  );
};
