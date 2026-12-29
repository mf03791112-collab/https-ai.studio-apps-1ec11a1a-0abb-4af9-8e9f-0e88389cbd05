import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CreditCard,
  Crown,
  Globe,
  Megaphone,
  Menu,
  Palmtree,
  Plane,
  Radar,
  Search,
  Server,
  Ship,
  Calculator,
  X,
} from 'lucide-react';
import { AIRLINE_PARTNERS, type AirlinePartner } from '../data/airlines';
import { DIVISIONS, IMAGE_ASSETS } from '../data/divisions';
import { TURKEY_RESORTS } from '../data/turkeyResorts';
import { WORLD_COUNTRIES } from '../data/worldCountries';
import type {
  DivisionCatalogItem,
  DivisionId,
  LanguageCode,
  MainSection,
  TurkeyResort,
  WorldCountry,
} from '../types/agency';
import { formatCurrency, getDivisionDisplayName, pickLang, type CurrencyCode } from '../utils/international';
import { AirlineBrandLogo } from './AirlineBrandLogo';
import { CountryFlag } from './CountryFlag';

type SearchCategory = 'all' | 'services' | 'airlines' | 'hotels' | 'countries' | 'turkey';

interface SelectableResult {
  key: string;
  category: Exclude<SearchCategory, 'all'>;
  title: string;
  subtitle: string;
  meta?: string;
  onSelect: () => void;
  leading: React.ReactNode;
}

interface FrontWelcomeHeroProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  onOpenSection: (section: MainSection) => void;
  onOpenDivision: (divisionId: DivisionId) => void;
  onSelectAirline: (airline: AirlinePartner) => void;
  onSelectHotel: (hotel: DivisionCatalogItem) => void;
  onSelectCountry: (country: WorldCountry) => void;
  onSelectTurkeyResort: (resort: TurkeyResort) => void;
  onOpenMobileMenu: () => void;
}

export const FrontWelcomeHero: React.FC<FrontWelcomeHeroProps> = ({
  lang,
  currency,
  onOpenSection,
  onOpenDivision,
  onSelectAirline,
  onSelectHotel,
  onSelectCountry,
  onSelectTurkeyResort,
  onOpenMobileMenu,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const hotelCatalog = useMemo(() => {
    const hotelDivision = DIVISIONS.find((d) => d.id === 'booking-hotel');
    return hotelDivision?.catalog ?? [];
  }, []);

  const categories: Array<{ id: SearchCategory; label: string }> = useMemo(
    () => [
      {
        id: 'all',
        label: pickLang(lang, { so: 'Dhammaan', en: 'All', ar: 'الكل', tr: 'Tümü' }),
      },
      {
        id: 'services',
        label: pickLang(lang, { so: 'Qaybaha', en: 'Services', ar: 'الأقسام', tr: 'Hizmetler' }),
      },
      {
        id: 'airlines',
        label: pickLang(lang, { so: 'Diyaarado', en: 'Airlines', ar: 'الطيران', tr: 'Havayolları' }),
      },
      {
        id: 'hotels',
        label: pickLang(lang, { so: 'Huteello', en: 'Hotels', ar: 'الفنادق', tr: 'Oteller' }),
      },
      {
        id: 'countries',
        label: pickLang(lang, { so: 'Waddamo', en: 'Countries', ar: 'الدول', tr: 'Ülkeler' }),
      },
      {
        id: 'turkey',
        label: pickLang(lang, { so: 'Turkiga', en: 'Turkey', ar: 'تركيا', tr: 'Türkiye' }),
      },
    ],
    [lang]
  );

  const sectionShortcuts: SelectableResult[] = useMemo(
    () => [
      {
        key: 'sec-radar',
        category: 'services',
        title: pickLang(lang, {
          so: 'Radar-ka Caalamiga ah ee Diyaaradaha',
          en: 'Global Live Flight Radar',
          ar: 'رادار الطيران المباشر',
          tr: 'Küresel Canlı Uçuş Radarı',
        }),
        subtitle: pickLang(lang, {
          so: 'La soco duulimaadyada caalamka ee tooska ah',
          en: 'Track real-time flights across hubs worldwide',
          ar: 'تتبع الرحلات المباشرة حول العالم',
          tr: 'Dünya genelindeki canlı uçuşları takip edin',
        }),
        meta: 'LIVE',
        onSelect: () => onOpenSection('radar'),
        leading: (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Radar className="h-4 w-4" aria-hidden="true" />
          </span>
        ),
      },
      {
        key: 'sec-marhaba',
        category: 'services',
        title: 'Marhaba Service: Your All-in-One Service Platform',
        subtitle: pickLang(lang, {
          so: 'Soo-dhaweyn VIP, Fast-Track, Lounge, Gaadiid & Concierge (11 garoon)',
          en: 'VIP Meet & Greet, Fast-Track, Lounge, Transfers & 24/7 Concierge',
          ar: 'استقبال VIP، المسار السريع، الصالة، التوصيل والكونسيرج',
          tr: 'VIP Karşılama, Hızlı Geçiş, Lounge, Transfer & 7/24 Concierge',
        }),
        meta: 'VIP',
        onSelect: () => onOpenSection('marhaba'),
        leading: (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
            <Crown className="h-4 w-4" aria-hidden="true" />
          </span>
        ),
      },
      {
        key: 'sec-cargo',
        category: 'services',
        title: pickLang(lang, {
          so: 'Cargo Import & Export (Badda, Cirka & Dhulka)',
          en: 'Global Cargo & Logistics (Sea, Air & Road Freight)',
          ar: 'الشحن واللوجستيات العالمية (بحري، جوي، بري)',
          tr: 'Küresel Kargo ve Lojistik (Deniz, Hava ve Kara)',
        }),
        subtitle: 'Berbera · Hargeisa · Mogadishu · Dubai · Istanbul · China',
        meta: 'CARGO',
        onSelect: () => onOpenDivision('cargo'),
        leading: (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#b91c1c]">
            <Ship className="h-4 w-4" aria-hidden="true" />
          </span>
        ),
      },
      {
        key: 'sec-turkey',
        category: 'services',
        title: pickLang(lang, {
          so: 'Turkiga All-Inclusive',
          en: 'Turkey All-Inclusive Resorts',
          ar: 'منتجعات تركيا الشاملة',
          tr: 'Türkiye Her Şey Dahil Tatiller',
        }),
        subtitle: 'Antalya · Side · Alanya · Bodrum · Istanbul',
        meta: `${TURKEY_RESORTS.length}`,
        onSelect: () => onOpenSection('turkey'),
        leading: (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
            <Palmtree className="h-4 w-4" aria-hidden="true" />
          </span>
        ),
      },
      {
        key: 'sec-countries',
        category: 'services',
        title: pickLang(lang, {
          so: 'Waddamada Caalamka (195+)',
          en: 'World Countries & Visas (195+)',
          ar: 'دول العالم والتأشيرات',
          tr: 'Dünya Ülkeleri ve Vizeler',
        }),
        subtitle: pickLang(lang, {
          so: 'Dalxiis, fiisooyin & duulimaadyo caalami ah',
          en: 'Global destinations with flags & visa guides',
          ar: 'وجهات عالمية مع الأعلام وإرشادات التأشيرة',
          tr: 'Bayraklar ve vize bilgileriyle küresel rotalar',
        }),
        meta: `${WORLD_COUNTRIES.length}`,
        onSelect: () => onOpenSection('countries'),
        leading: (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Globe className="h-4 w-4" aria-hidden="true" />
          </span>
        ),
      },
      {
        key: 'sec-advertising',
        category: 'services',
        title: pickLang(lang, {
          so: 'Xayeysiiska & Brand',
          en: 'Advertising & Brand Hub',
          ar: 'الإعلانات والعلامة التجارية',
          tr: 'Reklam ve Marka Merkezi',
        }),
        subtitle: 'Your World. Our Destination.',
        onSelect: () => onOpenSection('advertising'),
        leading: (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-pink-50 text-pink-700">
            <Megaphone className="h-4 w-4" aria-hidden="true" />
          </span>
        ),
      },
      {
        key: 'sec-cards',
        category: 'services',
        title: 'Mastercard & Visa Card',
        subtitle: pickLang(lang, {
          so: 'Lacag bixinta kaararka caalamiga ah',
          en: 'Global card payments & isolated routing',
          ar: 'مدفوعات البطاقات العالمية',
          tr: 'Küresel kart ödemeleri',
        }),
        onSelect: () => onOpenSection('cards'),
        leading: (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
            <CreditCard className="h-4 w-4" aria-hidden="true" />
          </span>
        ),
      },
      {
        key: 'sec-accounts',
        category: 'services',
        title: pickLang(lang, {
          so: 'Xisaabaadka 7-da Qaybood',
          en: 'Agency Accounts Overview (7 Divisions)',
          ar: 'حسابات الأقسام السبعة',
          tr: '7 Bölüm Hesap Özeti',
        }),
        subtitle: pickLang(lang, {
          so: 'Dakhliga, kharashaadka & hadhaaga oo kooban',
          en: 'Consolidated revenue, balances & ledgers',
          ar: 'ملخص الإيرادات والأرصدة',
          tr: 'Birleşik gelir ve bakiye özeti',
        }),
        onSelect: () => onOpenSection('accounts'),
        leading: (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-700">
            <Calculator className="h-4 w-4" aria-hidden="true" />
          </span>
        ),
      },
      {
        key: 'sec-seo',
        category: 'services',
        title: 'Google, Domain & Hosting',
        subtitle: 'aljazeeratravel.com · DNS · Sitemap · SEO',
        onSelect: () => onOpenSection('global-setup'),
        leading: (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-50 text-cyan-700">
            <Server className="h-4 w-4" aria-hidden="true" />
          </span>
        ),
      },
    ],
    [lang, onOpenSection]
  );

  const results = useMemo<SelectableResult[]>(() => {
    const q = query.trim().toLowerCase();
    const list: SelectableResult[] = [];

    const want = (cat: Exclude<SearchCategory, 'all'>) =>
      category === 'all' || category === cat;

    if (want('services')) {
      const divMatches = DIVISIONS.filter((d) => {
        if (!q) return true;
        return (
          d.nameEn.toLowerCase().includes(q) ||
          d.nameSo.toLowerCase().includes(q) ||
          d.taglineEn.toLowerCase().includes(q) ||
          d.taglineSo.toLowerCase().includes(q) ||
          d.accountCode.toLowerCase().includes(q)
        );
      });
      divMatches.slice(0, q ? 5 : 4).forEach((d) => {
        list.push({
          key: `div-${d.id}`,
          category: 'services',
          title: getDivisionDisplayName(d, lang),
          subtitle: lang === 'so' ? d.nameEn : d.nameSo,
          onSelect: () => onOpenDivision(d.id),
          leading: (
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold text-white ${d.accentBgClass}`}
            >
              {d.numberLabel}
            </span>
          ),
        });
      });

      const secMatches = sectionShortcuts.filter((s) => {
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.subtitle.toLowerCase().includes(q)
        );
      });
      secMatches.slice(0, q ? 4 : 3).forEach((s) => list.push(s));
    }

    if (want('airlines')) {
      const matches = AIRLINE_PARTNERS.filter((a) => {
        if (!q) return a.featuredFromReference;
        return (
          a.name.toLowerCase().includes(q) ||
          a.code.toLowerCase().includes(q) ||
          a.hub.toLowerCase().includes(q) ||
          a.region.toLowerCase().includes(q)
        );
      });
      matches.slice(0, category === 'airlines' ? 12 : 4).forEach((a) => {
        list.push({
          key: `air-${a.id}`,
          category: 'airlines',
          title: `${a.name} (${a.code})`,
          subtitle: lang === 'so' ? a.routesNoteSo : a.routesNoteEn,
          meta: a.hub,
          onSelect: () => onSelectAirline(a),
          leading: (
            <span className="flex h-8 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white px-1">
              <AirlineBrandLogo airlineId={a.id} className="h-5 w-auto max-w-full" />
            </span>
          ),
        });
      });
    }

    if (want('hotels')) {
      const matches = hotelCatalog.filter((h) => {
        if (!q) return true;
        return (
          h.title.toLowerCase().includes(q) ||
          h.titleSo.toLowerCase().includes(q) ||
          h.location.toLowerCase().includes(q) ||
          (h.city && h.city.toLowerCase().includes(q))
        );
      });
      matches.slice(0, category === 'hotels' ? 12 : q ? 6 : 3).forEach((h) => {
        list.push({
          key: `htl-${h.id}`,
          category: 'hotels',
          title: h.title,
          subtitle: h.location,
          meta: formatCurrency(h.priceUsd, currency),
          onSelect: () => onSelectHotel(h),
          leading: (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <Building2 className="h-4 w-4" aria-hidden="true" />
            </span>
          ),
        });
      });
    }

    if (want('countries')) {
      const matches = WORLD_COUNTRIES.filter((c) => {
        if (!q) return Boolean(c.isPrimary);
        return (
          c.name.toLowerCase().includes(q) ||
          c.continent.toLowerCase().includes(q) ||
          (c.featuredHub && c.featuredHub.toLowerCase().includes(q))
        );
      });
      matches.slice(0, category === 'countries' ? 12 : q ? 6 : 4).forEach((c) => {
        list.push({
          key: `cty-${c.code}`,
          category: 'countries',
          title: c.name,
          subtitle: `${c.continent} · ${c.flightTimeFromHga}`,
          meta: c.featuredHub,
          onSelect: () => onSelectCountry(c),
          leading: (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-slate-50">
              <CountryFlag code={c.code} size="sm" />
            </span>
          ),
        });
      });
    }

    if (want('turkey')) {
      const matches = TURKEY_RESORTS.filter((r) => {
        if (!q) return true;
        return (
          r.name.toLowerCase().includes(q) ||
          r.region.toLowerCase().includes(q) ||
          r.subRegion.toLowerCase().includes(q) ||
          r.boardBasis.toLowerCase().includes(q)
        );
      });
      matches.slice(0, category === 'turkey' ? 10 : q ? 5 : 2).forEach((r) => {
        list.push({
          key: `trk-${r.id}`,
          category: 'turkey',
          title: r.name,
          subtitle: `${r.subRegion} · ${r.boardBasis}`,
          meta: formatCurrency(r.pricePerPersonUsd, currency),
          onSelect: () => onSelectTurkeyResort(r),
          leading: (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
              <Palmtree className="h-4 w-4" aria-hidden="true" />
            </span>
          ),
        });
      });
    }

    return list;
  }, [
    category,
    currency,
    hotelCatalog,
    lang,
    onOpenDivision,
    onSelectAirline,
    onSelectCountry,
    onSelectHotel,
    onSelectTurkeyResort,
    query,
    sectionShortcuts,
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results.length > 0 && query.trim().length > 0) {
      results[0].onSelect();
      setIsOpen(false);
    } else {
      setIsOpen(true);
    }
  };

  const handleSelectItem = (item: SelectableResult) => {
    item.onSelect();
    setQuery('');
    setIsOpen(false);
  };

  return (
    <section
      aria-label="Al Jazeera Travel Agency Welcome"
      className="relative flex min-h-[540px] w-full flex-col justify-between bg-[#061124] text-white sm:min-h-[560px]"
    >
      {/* Full-Bleed Golden-Hour Travel Panorama Photo (clipped independently so search dropdown never clips) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <img
          src={IMAGE_ASSETS.homeHeroPanorama}
          alt="Al Jazeera Travel Agency — global flights soaring over turquoise coastal skyline at sunset"
          referrerPolicy="no-referrer"
          className="animate-kenburns-slow h-full w-full object-cover object-center"
        />
        {/* Measured Contrast Scrim for WCAG AA Legibility while keeping photo vibrant */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#061021]/68 via-[#071428]/58 to-[#050d1c]/90"
        />
      </div>

      {/* Top Welcome Bar inside Hero (logo + mobile sidebar hint) */}
      <div className="relative z-10 flex items-center justify-between gap-4 px-5 pt-5 sm:px-10 sm:pt-6">
        <div className="flex items-center gap-3.5">
          <div
            data-preserve-surface="true"
            className="overflow-hidden rounded-xl bg-white/95 p-1.5 shadow-xl ring-1 ring-amber-300/70"
          >
            <img
              src={IMAGE_ASSETS.brandLogo}
              alt="Al Jazeera Travel Agency official logo"
              referrerPolicy="no-referrer"
              className="h-12 w-auto object-contain sm:h-14"
            />
          </div>
          <div>
            <p className="font-display text-sm font-bold tracking-wide text-white sm:text-base">
              Al Jazeera Travel Agency
            </p>
            <p className="text-xs font-medium text-amber-300">
              Your World. Our Destination.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-slate-950/50 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-slate-950/75 lg:hidden whitespace-nowrap"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>
            {pickLang(lang, {
              so: 'Qaybaha',
              en: 'Menu',
              ar: 'القائمة',
              tr: 'Menü',
            })}
          </span>
        </button>
      </div>

      {/* Center Introductory Copy + Prominent Interactive Selectable Search */}
      <div className="relative z-20 mx-auto flex w-full max-w-4xl flex-col items-center px-5 pb-12 pt-6 text-center sm:px-8 sm:pb-14 sm:pt-8">
        <p className="text-xs font-semibold tracking-wider text-amber-200 drop-shadow-sm sm:text-sm">
          {pickLang(lang, {
            so: 'Ku soo dhawoow · Safarka · Huteellada · Xajka & Cumrada · Fiisooyinka',
            en: 'Welcome · Flights · Hotels · Hajj & Umrah · Visas · Global Tourism',
            ar: 'مرحبًا بكم · الطيران · الفنادق · الحج والعمرة · التأشيرات',
            tr: 'Hoş Geldiniz · Uçuşlar · Oteller · Hac & Umre · Vize Hizmetleri',
          })}
        </p>

        <h1
          className="mt-4 font-display font-extrabold tracking-tight text-white text-balance drop-shadow-md"
          style={{ fontSize: 'clamp(2.15rem, 4.8vw, 4rem)', lineHeight: 1.08 }}
        >
          {pickLang(lang, {
            so: 'Dunida oo Dhan, Hal Xarun oo Safar ah',
            en: 'Discover the World with Confidence',
            ar: 'اكتشف العالم بكل ثقة وراحة',
            tr: 'Dünyayı Güven ve Konforla Keşfedin',
          })}
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-100/95 drop-shadow-xs sm:text-base">
          {pickLang(lang, {
            so: 'Al Jazeera Travel Agency waxay isku xidhaa Soomaaliya, Somaliland iyo in ka badan 195 waddan. Raadi oo si toos ah u dooro diyaarad, huteel, dalxiis, ama adeeg kasta — ama ka fur dhammaan qaybaha website-ka liiska dhinaca.',
            en: 'Al Jazeera Travel Agency connects Somalia, Somaliland, Dubai, Jeddah, Istanbul, and 195+ destinations worldwide. Search and choose any airline, hotel, country, or service below — or browse all website sections from the side menu.',
            ar: 'تربط وكالة الجزيرة للسفر الصومال وأرض الصومال بأكثر من 195 وجهة عالمية. ابحث واختر أي شركة طيران أو فندق أو دولة أو خدمة مباشرة — أو تصفح جميع الأقسام من القائمة الجانبية.',
            tr: 'Al Jazeera Travel Agency, Somali, Somaliland ve 195+ dünya ülkesini birbirine bağlar. Aşağıdan herhangi bir havayolu, otel, ülke veya hizmeti seçerek arayın — ya da tüm bölümlere yan menüden ulaşın.',
          })}
        </p>

        {/* Interactive Selectable Search Console */}
        <div ref={containerRef} className="mt-8 w-full max-w-3xl text-left">
          {/* Interactive Category Selector Tabs */}
          <div
            role="tablist"
            aria-label="Search category filter"
            className="mb-2.5 flex flex-wrap items-center justify-center gap-1.5"
          >
            {categories.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCategory(cat.id);
                    setIsOpen(true);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'bg-slate-950/55 text-white/90 ring-1 ring-white/20 backdrop-blur-sm hover:bg-slate-900/75 hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="relative">
            <form
              onSubmit={handleSubmit}
              data-preserve-surface="true"
              className="flex items-center gap-2 rounded-2xl border border-white/30 bg-white/95 p-2 shadow-2xl backdrop-blur-md focus-within:ring-2 focus-within:ring-amber-400"
            >
              <Search
                className="ml-2.5 h-5 w-5 shrink-0 text-slate-500"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onFocus={() => setIsOpen(true)}
                onBlur={() => window.setTimeout(() => setIsOpen(false), 180)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setIsOpen(false);
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIsOpen(true);
                }}
                aria-label={pickLang(lang, {
                  so: 'Raadi oo dooro diyaarad, huteel, waddan, ama adeeg',
                  en: 'Search and select airlines, hotels, countries, or services',
                  ar: 'ابحث واختر الطيران أو الفنادق أو الدول أو الخدمات',
                  tr: 'Havayolu, otel, ülke veya hizmet ara ve seç',
                })}
                placeholder={pickLang(lang, {
                  so: 'Dooro ama raadi: Emirates, Dubai, Berbera, Burco, Antalya, Hajj...',
                  en: 'Search or pick: Emirates, Dubai, Antalya, Hotels, Hajj, Visas...',
                  ar: 'ابحث أو اختر: طيران الإمارات، دبي، أنطاليا، الفنادق، الحج...',
                  tr: 'Ara veya seç: Emirates, Dubai, Antalya, Oteller, Hac, Vize...',
                })}
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-sky-700 sm:px-5 sm:text-sm whitespace-nowrap"
              >
                <span>
                  {pickLang(lang, {
                    so: 'Raadi',
                    en: 'Search',
                    ar: 'بحث',
                    tr: 'Ara',
                  })}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {/* Selectable Dropdown Results Panel */}
            {isOpen && (
              <div
                role="listbox"
                aria-label="Search suggestions and results"
                data-preserve-surface="true"
                className="absolute inset-x-0 top-full z-50 mt-2 max-h-[300px] overflow-y-auto rounded-2xl border border-slate-200 bg-white/98 p-2 shadow-2xl backdrop-blur-md"
              >
                <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold text-slate-500 border-b border-slate-100">
                  <span>
                    {query.trim()
                      ? pickLang(lang, {
                          so: `Natiijooyinka raadinta (${results.length})`,
                          en: `Matching results (${results.length})`,
                          ar: `نتائج البحث (${results.length})`,
                          tr: `Eşleşen sonuçlar (${results.length})`,
                        })
                      : pickLang(lang, {
                          so: 'Dooro qayb ama adeeg degdeg ah',
                          en: 'Quick choices — click any item to open',
                          ar: 'اختيارات سريعة — انقر لفتح أي خدمة',
                          tr: 'Hızlı seçimler — açmak için tıklayın',
                        })}
                  </span>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => setIsOpen(false)}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    {pickLang(lang, { so: 'Xidh', en: 'Close', ar: 'إغلاق', tr: 'Kapat' })}
                  </button>
                </div>

                {results.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-slate-500">
                    <Plane className="mx-auto mb-2 h-5 w-5 text-slate-300" aria-hidden="true" />
                    <p>
                      {pickLang(lang, {
                        so: 'Waxba lagama helin raadintaada. Isku day Emirates, Antalya, Berbera ama Dubai.',
                        en: 'No matches found. Try Emirates, Antalya, Berbera, or Dubai.',
                        ar: 'لم يتم العثور على نتائج. جرب الإمارات، أنطاليا، بربرة أو دبي.',
                        tr: 'Sonuç bulunamadı. Emirates, Antalya, Berbera veya Dubai deneyin.',
                      })}
                    </p>
                  </div>
                ) : (
                  <div className="mt-1 divide-y divide-slate-100">
                    {results.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        role="option"
                        aria-selected={false}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelectItem(item);
                        }}
                        className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-sky-50"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {item.leading}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                              {item.title}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {item.meta && (
                            <span className="font-mono text-[11px] font-semibold tabular-nums text-sky-700">
                              {item.meta}
                            </span>
                          )}
                          <ArrowRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Quiet Editorial Line pointing to sidebar navigation */}
      <div className="relative z-10 flex flex-col items-center justify-between gap-2 border-t border-white/15 bg-slate-950/45 px-5 py-4 text-xs text-slate-200/90 backdrop-blur-xs sm:flex-row sm:px-10">
        <p className="text-center sm:text-left">
          {pickLang(lang, {
            so: 'Dhammaan qaybaha website-ka waxay ku urursan yihiin liiska dhinaca bidix.',
            en: 'All website sections, divisions, and tools are organized in the side navigation.',
            ar: 'تم تنظيم جميع أقسام الموقع والخدمات في القائمة الجانبية.',
            tr: 'Web sitesinin tüm bölümleri ve araçları sol yan menüde yer almaktadır.',
          })}
        </p>
        <p className="font-mono text-[11px] text-amber-200/90">
          HGA · BBO · MGQ · DXB · JED · IST · LHR
        </p>
      </div>
    </section>
  );
};
