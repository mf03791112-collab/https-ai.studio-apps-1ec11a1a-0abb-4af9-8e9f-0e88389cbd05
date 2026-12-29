import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  FileCheck2,
  Hotel,
  Landmark,
  Megaphone,
  Palmtree,
  Plane,
  Quote,
  Sparkles,
} from 'lucide-react';
import {
  ADVERTISING_SERVICES,
  ADVERTISING_SLOGANS,
  BRAND_IDENTITY,
  CORPORATE_BRAND_MESSAGE,
  FINAL_BRAND_MESSAGE,
  MAIN_ADVERTISEMENT,
  SOCIAL_MEDIA_ADS,
  WEBSITE_BANNERS,
  type AdvertisingServiceCard,
} from '../data/advertisingContent';
import { IMAGE_ASSETS } from '../data/divisions';
import type { DivisionId, LanguageCode, MainSection } from '../types/agency';
import { pickLang } from '../utils/international';
import { TrustedAirlinesMarquee } from './TrustedAirlinesMarquee';

interface GlobalAdvertisingViewProps {
  lang: LanguageCode;
  onNavigateSection: (section: MainSection, divisionId?: DivisionId) => void;
}

const SERVICE_ICONS: Record<AdvertisingServiceCard['iconKey'], typeof Plane> = {
  plane: Plane,
  landmark: Landmark,
  passport: FileCheck2,
  hotel: Hotel,
  palmtree: Palmtree,
  car: Car,
  building: Building2,
  compass: Compass,
};

export const GlobalAdvertisingView: React.FC<GlobalAdvertisingViewProps> = ({
  lang,
  onNavigateSection,
}) => {
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const activeBanner = WEBSITE_BANNERS[activeBannerIdx];

  const mainAdFullText = [
    MAIN_ADVERTISEMENT.headline,
    '',
    ...MAIN_ADVERTISEMENT.paragraphs,
    '',
    MAIN_ADVERTISEMENT.closingTagline,
  ].join('\n');

  return (
    <section
      aria-label="Al Jazeera Travel Agency Global Advertising Content"
      className="mx-auto max-w-[1360px] space-y-8 px-4 py-6 sm:px-6 lg:px-8"
    >
      {/* 1. OUR BRAND & 2. MAIN ADVERTISEMENT */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-400/30 bg-[#0b1326] text-white shadow-sm">
        <img
          src={IMAGE_ASSETS.commandHorizon}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#081024]/92 via-indigo-950/78 to-sky-950/85"
        />

        <div className="relative z-10 grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1 text-[11px] font-bold tracking-wider text-amber-300 ring-1 ring-amber-400/40">
              <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{BRAND_IDENTITY.subtitle}</span>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="w-fit shrink-0 overflow-hidden rounded-xl bg-white p-2 shadow-lg ring-1 ring-amber-400/70">
                <img
                  src={IMAGE_ASSETS.brandLogo}
                  alt="Al Jazeera Travel Agency official logo"
                  referrerPolicy="no-referrer"
                  className="h-16 w-auto object-contain sm:h-20"
                />
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  {BRAND_IDENTITY.name}
                </h1>
                <p className="mt-1 text-sm font-bold text-amber-300">
                  {BRAND_IDENTITY.primaryTagline}
                </p>
              </div>
            </div>

            <p className="text-sm font-medium text-sky-200">
              {BRAND_IDENTITY.secondaryTagline}
            </p>
          </div>

          <div className="rounded-xl border border-white/15 bg-slate-900/70 p-5 backdrop-blur-sm lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-[11px] font-bold tracking-wider text-emerald-300">
                {pickLang(lang, {
                  so: 'XAYEYSIISKA UGU WEYN · MAIN ADVERTISEMENT',
                  en: 'MAIN ADVERTISEMENT',
                  ar: 'الإعلان الرئيسي',
                  tr: 'ANA REKLAM',
                })}
              </p>
              <button
                type="button"
                onClick={() => handleCopy('main-ad', mainAdFullText)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-white/20"
              >
                {copiedId === 'main-ad' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                    <span className="text-emerald-200">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === 'so' ? 'Koobiyee' : 'Copy Ad'}</span>
                  </>
                )}
              </button>
            </div>

            <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
              {MAIN_ADVERTISEMENT.headline}
            </h2>
            <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-200">
              {MAIN_ADVERTISEMENT.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <p className="mt-4 inline-block rounded-lg bg-gradient-to-r from-amber-500/20 to-rose-500/20 px-3 py-1.5 text-sm font-extrabold text-amber-200 ring-1 ring-amber-400/35">
              {MAIN_ADVERTISEMENT.closingTagline}
            </p>
          </div>
        </div>
      </div>

      {/* 6. WEBSITE BANNER ADVERTISEMENTS (Interactive Featured + All 5 Grid) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wide text-rose-700">
              {pickLang(lang, {
                so: 'BANNER-YADA WEBSITE-KA (5)',
                en: 'WEBSITE BANNER ADVERTISEMENTS (5)',
                ar: 'لافتات الموقع الإعلانية (٥)',
                tr: 'WEB SİTESİ BANNER REKLAMLARI (5)',
              })}
            </p>
            <h2 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
              {pickLang(lang, {
                so: '5-ta Banner ee Rasmiga ah',
                en: 'Official Campaign Banners',
                ar: 'لافتات الحملة الرسمية',
                tr: 'Resmi Kampanya Bannerları',
              })}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setActiveBannerIdx(
                  (i) => (i - 1 + WEBSITE_BANNERS.length) % WEBSITE_BANNERS.length
                )
              }
              aria-label="Previous banner"
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="px-2 font-mono text-xs font-bold tabular-nums text-indigo-800">
              {activeBannerIdx + 1} / {WEBSITE_BANNERS.length}
            </span>
            <button
              type="button"
              onClick={() =>
                setActiveBannerIdx((i) => (i + 1) % WEBSITE_BANNERS.length)
              }
              aria-label="Next banner"
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Active Spotlight Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-sm">
          <img
            src={activeBanner.imageUrl}
            alt={activeBanner.headline}
            referrerPolicy="no-referrer"
            className="animate-kenburns-slow h-64 w-full object-cover sm:h-72"
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 bg-gradient-to-r ${activeBanner.scrimClass}`}
          />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8 lg:max-w-2xl">
            <span
              className={`w-fit rounded-md px-2.5 py-0.5 font-mono text-[11px] font-bold ${activeBanner.accentBadgeClass}`}
            >
              {activeBanner.label}
            </span>
            <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {activeBanner.headline}
            </h3>
            <p className="mt-1.5 text-sm font-medium text-slate-100 sm:text-base">
              {activeBanner.subline}
            </p>
            {activeBanner.cta && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() =>
                    onNavigateSection(
                      activeBanner.targetSection,
                      activeBanner.targetDivision
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-300"
                >
                  <span>{activeBanner.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Thumbnail Grid of All 5 Banners */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {WEBSITE_BANNERS.map((banner, idx) => {
            const isActive = idx === activeBannerIdx;
            return (
              <button
                key={banner.id}
                type="button"
                onClick={() => setActiveBannerIdx(idx)}
                className={`group relative overflow-hidden rounded-xl border text-left transition-all ${
                  isActive
                    ? 'border-indigo-600 ring-2 ring-indigo-600/25 shadow-sm'
                    : 'border-slate-200 hover:border-slate-400'
                }`}
              >
                <img
                  src={banner.imageUrl}
                  alt={banner.headline}
                  referrerPolicy="no-referrer"
                  className="h-32 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 bg-gradient-to-t ${banner.scrimClass}`}
                />
                <div className="absolute inset-x-3 bottom-2.5">
                  <span
                    className={`inline-block rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${banner.accentBadgeClass}`}
                  >
                    {banner.label}
                  </span>
                  <p className="mt-1 line-clamp-2 font-display text-xs font-extrabold leading-tight text-white">
                    {banner.headline}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-200">
                    {banner.subline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Trusted Airline Partners Marquee */}
      <TrustedAirlinesMarquee
        lang={lang}
        variant="showcase"
        showDirectoryToggle
        onOpenFlightBookings={() =>
          onNavigateSection('divisions', 'travel-scholarship-health')
        }
        onSelectAirline={() =>
          onNavigateSection('divisions', 'travel-scholarship-health')
        }
      />

      {/* 3. OUR SERVICES (8 Colorful Cards) */}
      <div className="space-y-4">
        <div>
          <p className="text-xs font-bold tracking-wide text-sky-700">
            {pickLang(lang, {
              so: 'ADEEGYADAYADA CAALAMIGA AH (8)',
              en: 'OUR SERVICES (8)',
              ar: 'خدماتنا (٨)',
              tr: 'HİZMETLERİMİZ (8)',
            })}
          </p>
          <h2 className="bg-gradient-to-r from-sky-800 via-indigo-700 to-emerald-700 bg-clip-text font-display text-xl font-extrabold text-transparent sm:text-2xl">
            {pickLang(lang, {
              so: '8-da Adeeg ee Xayeysiiska Al Jazeera',
              en: 'Complete Travel & Tourism Services',
              ar: 'خدمات السفر والسياحة المتكاملة',
              tr: 'Kapsamlı Seyahat ve Turizm Hizmetleri',
            })}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ADVERTISING_SERVICES.map((srv) => {
            const Icon = SERVICE_ICONS[srv.iconKey];
            return (
              <div
                key={srv.id}
                className={`relative flex flex-col justify-between overflow-hidden rounded-xl border bg-white p-5 pt-6 shadow-2xs transition-colors ${srv.cardBorder}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-1 ${srv.accentBar}`}
                />
                <div>
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${srv.iconBg}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className={`mt-3 font-display text-sm font-extrabold ${srv.titleColor}`}>
                    {srv.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {srv.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateSection(srv.targetSection, srv.targetDivision)}
                  className={`mt-4 inline-flex w-full items-center justify-between rounded-lg border px-3 py-1.5 text-[11px] font-bold transition-colors ${srv.btnClass}`}
                >
                  <span>{lang === 'so' ? 'Fur Qaybta' : 'Explore Service'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. INTERNATIONAL ADVERTISING SLOGANS (7 Vibrant Cards) */}
      <div className="space-y-4">
        <div>
          <p className="text-xs font-bold tracking-wide text-violet-700">
            {pickLang(lang, {
              so: 'HAL-KU-DHIGYADA CAALAMIGA AH (7)',
              en: 'INTERNATIONAL ADVERTISING SLOGANS',
              ar: 'الشعارات الإعلانية العالمية',
              tr: 'ULUSLARARASI REKLAM SLOGANLARI',
            })}
          </p>
          <h2 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
            {pickLang(lang, {
              so: 'Slogannada Rasmiga ah ee Suuq-geynta',
              en: 'Official Campaign Slogans',
              ar: 'شعارات الحملة الرسمية',
              tr: 'Resmi Kampanya Sloganları',
            })}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {ADVERTISING_SLOGANS.map((slogan, idx) => (
            <div
              key={slogan.text}
              className={`flex items-start justify-between gap-3 rounded-xl border p-4 ${slogan.style}`}
            >
              <div className="min-w-0">
                <span
                  className={`inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${slogan.badge}`}
                >
                  0{idx + 1}
                </span>
                <p className="mt-2 font-display text-sm font-extrabold leading-snug">
                  {slogan.text}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(`slogan-${idx}`, slogan.text)}
                aria-label={`Copy slogan: ${slogan.text}`}
                className="shrink-0 rounded-md bg-white/80 p-1.5 text-slate-700 ring-1 ring-black/10 hover:bg-white"
              >
                {copiedId === `slogan-${idx}` ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 5. SOCIAL MEDIA ADVERTISEMENTS (Facebook & Instagram, TikTok & Reels, YouTube) */}
      <div className="space-y-4">
        <div>
          <p className="text-xs font-bold tracking-wide text-pink-700">
            {pickLang(lang, {
              so: 'XAYEYSIISYADA BARAHA BULSHADA',
              en: 'SOCIAL MEDIA ADVERTISEMENTS',
              ar: 'إعلانات وسائل التواصل الاجتماعي',
              tr: 'SOSYAL MEDYA REKLAMLARI',
            })}
          </p>
          <h2 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
            {pickLang(lang, {
              so: 'Qoraallo Diyaar u ah Facebook, Instagram, TikTok & YouTube',
              en: 'Ready-to-Publish Social Media Ad Scripts',
              ar: 'نصوص إعلانية جاهزة للنشر على منصات التواصل',
              tr: 'Paylaşıma Hazır Sosyal Medya Reklam Metinleri',
            })}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {SOCIAL_MEDIA_ADS.map((ad) => (
            <article
              key={ad.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-2xs ${ad.cardBorder}`}
            >
              <div
                className={`flex items-center justify-between gap-2 bg-gradient-to-r px-5 py-3.5 text-white ${ad.headerGradient}`}
              >
                <div>
                  <p className="font-display text-sm font-extrabold tracking-wide">
                    {ad.platform}
                  </p>
                  <p className="text-[11px] font-medium text-white/85">{ad.badgeText}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(ad.id, ad.copyText)}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-xs hover:bg-white/30"
                >
                  {copiedId === ad.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div className="flex-1 space-y-2 p-5 text-sm leading-relaxed text-slate-700">
                {ad.lines.map((line) => (
                  <p key={line} className={line.includes('AL JAZEERA') ? 'font-semibold text-slate-900' : ''}>
                    {line}
                  </p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* 7. CORPORATE BRAND MESSAGE */}
      <div className="relative overflow-hidden rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50/70 via-white to-indigo-50/70 p-6 sm:p-8">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-600 via-sky-600 to-indigo-600"
        />
        <div className="flex items-start gap-4">
          <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white sm:inline-flex">
            <Quote className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-3">
            <p className="text-xs font-bold tracking-wider text-teal-800">
              {pickLang(lang, {
                so: 'FARIINTA RASMIGA AH EE SHIRKADDA · CORPORATE BRAND MESSAGE',
                en: 'CORPORATE BRAND MESSAGE',
                ar: 'رسالة العلامة التجارية المؤسسية',
                tr: 'KURUMSAL MARKA MESAJI',
              })}
            </p>
            {CORPORATE_BRAND_MESSAGE.map((paragraph, idx) => (
              <p
                key={paragraph}
                className={
                  idx === 0
                    ? 'font-display text-lg font-bold text-indigo-950 sm:text-xl'
                    : 'text-sm leading-relaxed text-slate-700 sm:text-base'
                }
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* 8. FINAL BRAND MESSAGE */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-r from-[#0c1427] via-indigo-950 to-sky-950 p-8 text-center text-white shadow-sm sm:p-10">
        <div className="mx-auto flex max-w-2xl flex-col items-center space-y-4">
          <div className="overflow-hidden rounded-xl bg-white p-2 shadow-lg ring-2 ring-amber-400/70">
            <img
              src={IMAGE_ASSETS.brandLogo}
              alt="Al Jazeera Travel Agency logo"
              referrerPolicy="no-referrer"
              className="h-16 w-auto object-contain sm:h-20"
            />
          </div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            {FINAL_BRAND_MESSAGE.brand}
          </h2>
          <p className="text-base font-extrabold tracking-wide text-amber-300 sm:text-lg">
            {FINAL_BRAND_MESSAGE.tagline}
          </p>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 font-mono text-xs font-bold tracking-widest text-sky-200 ring-1 ring-white/20 sm:text-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span>{FINAL_BRAND_MESSAGE.pillars}</span>
          </p>
          <p className="text-sm font-medium text-emerald-200 sm:text-base">
            {FINAL_BRAND_MESSAGE.closing}
          </p>
        </div>
      </div>
    </section>
  );
};
