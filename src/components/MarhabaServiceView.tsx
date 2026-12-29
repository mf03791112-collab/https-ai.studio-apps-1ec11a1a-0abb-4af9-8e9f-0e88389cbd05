import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Car,
  CheckCircle2,
  Clock,
  Crown,
  Headphones,
  HeartHandshake,
  Luggage,
  PlaneLanding,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { IMAGE_ASSETS } from '../data/divisions';
import {
  MARHABA_HUBS,
  MARHABA_PACKAGES,
  type MarhabaCategory,
  type MarhabaHub,
  type MarhabaServicePackage,
} from '../data/marhabaServices';
import type { LanguageCode } from '../types/agency';
import { formatCurrency, pickLang, type CurrencyCode } from '../utils/international';
import { CountryFlag } from './CountryFlag';

interface MarhabaServiceViewProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  onBookPackage: (pkg: MarhabaServicePackage, selectedHub: MarhabaHub | null) => void;
  onOpenCalculator?: () => void;
}

const CATEGORY_META: Array<{
  id: MarhabaCategory;
  icon: typeof Crown;
  label: { so: string; en: string; ar: string; tr: string };
}> = [
  {
    id: 'all',
    icon: Sparkles,
    label: { so: 'Dhammaan', en: 'All', ar: 'الكل', tr: 'Tümü' },
  },
  {
    id: 'meet-greet',
    icon: Crown,
    label: { so: 'Meet & Greet', en: 'Meet & Greet', ar: 'الاستقبال VIP', tr: 'VIP Karşılama' },
  },
  {
    id: 'lounge-fasttrack',
    icon: PlaneLanding,
    label: { so: 'Lounge & Fast-Track', en: 'Lounge & Fast-Track', ar: 'الصالة والمسار', tr: 'Lounge & Hızlı' },
  },
  {
    id: 'transfers-logistics',
    icon: Car,
    label: { so: 'Gaadiid & Shandad', en: 'Transfers & Bags', ar: 'التوصيل والأمتعة', tr: 'Transfer & Bagaj' },
  },
  {
    id: 'concierge-support',
    icon: Headphones,
    label: { so: 'Concierge & Daryeel', en: 'Concierge & Care', ar: 'المساعدة والرعاية', tr: 'Destek & Care' },
  },
];

function getPackageIcon(id: string) {
  switch (id) {
    case 'chauffeur-transfer':
      return Car;
    case 'luggage-porter-wrap':
      return Luggage;
    case 'senior-medical-assist':
      return HeartHandshake;
    case 'all-in-one-concierge':
      return Headphones;
    case 'executive-lounge-pass':
    case 'silver-fast-track':
      return PlaneLanding;
    default:
      return Crown;
  }
}

export const MarhabaServiceView: React.FC<MarhabaServiceViewProps> = ({
  lang,
  currency,
  onBookPackage,
  onOpenCalculator,
}) => {
  const [selectedHubCode, setSelectedHubCode] = useState<string>('ALL');
  const [activeCategory, setActiveCategory] = useState<MarhabaCategory>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectedHub = useMemo<MarhabaHub | null>(() => {
    if (selectedHubCode === 'ALL') return null;
    return MARHABA_HUBS.find((h) => h.code === selectedHubCode) ?? null;
  }, [selectedHubCode]);

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MARHABA_PACKAGES.filter((pkg) => {
      if (activeCategory !== 'all' && pkg.category !== activeCategory) return false;
      if (selectedHubCode !== 'ALL' && !pkg.availableHubs.includes(selectedHubCode)) return false;
      if (!q) return true;
      return (
        pkg.titleEn.toLowerCase().includes(q) ||
        pkg.titleSo.toLowerCase().includes(q) ||
        pkg.subtitleEn.toLowerCase().includes(q) ||
        pkg.subtitleSo.toLowerCase().includes(q) ||
        pkg.tierLabel.toLowerCase().includes(q) ||
        pkg.highlightsEn.some((h) => h.toLowerCase().includes(q)) ||
        pkg.highlightsSo.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery, selectedHubCode]);

  const handleHeroBookCta = () => {
    const flagship =
      filteredPackages.find((p) => p.id === 'gold-vip-lounge') ??
      MARHABA_PACKAGES.find((p) => p.id === 'gold-vip-lounge') ??
      MARHABA_PACKAGES[0];
    onBookPackage(flagship, selectedHub);
  };

  const handleCustomGroupCta = () => {
    const customPkg: MarhabaServicePackage = {
      id: 'custom-vip-group',
      category: 'concierge-support',
      tierLabel: 'Custom VIP',
      titleEn: 'Custom Group, Family & Diplomatic Hospitality',
      titleSo: 'Adeegga Gaarka ah ee Qoysaska, Kooxaha & Madaxda',
      subtitleEn: 'Tailored airport protocol, private lounge wing, and fleet coordination.',
      subtitleSo: 'Soo-dhaweyn gaar ah oo loo habeeyay kooxaha, qoysaska iyo wufuudda.',
      priceUsd: 450,
      unitEn: 'custom quote',
      unitSo: 'qiime gaar ah',
      durationHint: '24/7 Protocol',
      badgeColor: 'bg-amber-500/20 text-amber-800',
      topAccentClass: 'border-t-amber-500',
      highlightsEn: [],
      highlightsSo: [],
      availableHubs: MARHABA_HUBS.map((h) => h.code),
    };
    onBookPackage(customPkg, selectedHub);
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-6 px-4 pb-12 sm:px-6 lg:px-8">
      {/* Luxury Full-Bleed Hero Banner */}
      <section
        aria-label="Marhaba Service: Your All-in-One Service Platform"
        className="relative overflow-hidden rounded-2xl border border-amber-200/70 bg-[#0b1326] text-white shadow-sm"
      >
        <img
          src={IMAGE_ASSETS.marhabaHero}
          alt="Marhaba Service luxury VIP airport lounge overlooking aircraft at golden hour"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0b1326]/92 via-[#0b1326]/72 to-[#0b1326]/38"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-9 lg:flex-row lg:items-end lg:p-11">
          <div className="max-w-2xl space-y-4">
            <div className="flex items-start gap-2 text-xs font-semibold tracking-wider text-amber-300">
              <Crown className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {pickLang(lang, {
                  so: 'ADEEGGA VIP EE GAROOMADA · 11 GAROON OO CAALAMI AH',
                  en: 'PREMIUM AIRPORT HOSPITALITY · 11 GLOBAL HUBS',
                  ar: 'ضيافة المطارات الفاخرة · ١١ مطارًا عالميًا',
                  tr: 'VIP HAVALİMANI MİSAFİRPERVERLİĞİ · 11 KÜRESEL MERKEZ',
                })}
              </span>
            </div>

            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white text-balance sm:text-4xl lg:text-[2.6rem] lg:leading-[1.1]">
              Marhaba Service: Your All-in-One Service Platform
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-100/95 sm:text-base">
              {pickLang(lang, {
                so: 'Soo-dhaweyn VIP (Meet & Greet), marin degdeg ah (Fast-Track), nasashada Lounge-ka sare, gaadiid & darawal gaar ah, qaadidda shandadaha, daryeelka waayeelka iyo Concierge 24/7 — dhammaan hal meel oo aad ka ballansan karto.',
                en: 'Seamless airport Meet & Greet, priority Fast-Track clearance, executive lounges, chauffeur transfers, luggage porterage, senior & medical care, and 24/7 travel concierge — coordinated in one trusted platform.',
                ar: 'استقبال VIP في المطار، المسار السريع، صالات رجال الأعمال، التوصيل بسيارة خاصة، حمل الأمتعة، رعاية كبار السن، وخدمة كونسيرج على مدار الساعة في منصة واحدة موثوقة.',
                tr: 'VIP karşılama, hızlı geçiş, executive lounge, şoförlü transfer, bagaj taşıma, yaşlı/medikal destek ve 7/24 concierge — tek bir güvenilir platformda.',
              })}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleHeroBookCta}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition-colors hover:bg-amber-300"
              >
                <span>
                  {pickLang(lang, {
                    so: 'Ballanso Adeegga',
                    en: 'Request Service',
                    ar: 'احجز الخدمة',
                    tr: 'Hizmet Talep Et',
                  })}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {onOpenCalculator && (
                <button
                  type="button"
                  onClick={onOpenCalculator}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-slate-950/45 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-slate-900/70"
                >
                  <Calculator className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  <span>
                    {pickLang(lang, {
                      so: 'Xisaabiye',
                      en: 'Price Calculator',
                      ar: 'الحاسبة',
                      tr: 'Hesap Makinesi',
                    })}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Clean Concise Figures Panel */}
          <div className="grid shrink-0 grid-cols-3 gap-4 rounded-xl border border-white/20 bg-slate-950/50 p-4 backdrop-blur-xs sm:gap-6">
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-amber-300">
                {MARHABA_HUBS.length}
              </p>
              <p className="text-[11px] font-medium text-slate-200/85">
                {pickLang(lang, { so: 'Garoomo', en: 'Airport Hubs', ar: 'مطارات', tr: 'Havalimanı' })}
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-white">
                {MARHABA_PACKAGES.length}
              </p>
              <p className="text-[11px] font-medium text-slate-200/85">
                {pickLang(lang, { so: 'Adeegyo', en: 'Packages', ar: 'باقات', tr: 'Paketler' })}
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-emerald-300">24/7</p>
              <p className="text-[11px] font-medium text-slate-200/85">
                {pickLang(lang, { so: 'Taageero', en: 'Concierge', ar: 'دعم دائم', tr: 'Destek' })}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Airport Hub Selector Bar */}
      <section
        aria-label="Airport hub selector"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900 sm:text-base">
              {pickLang(lang, {
                so: 'Dooro Garoonka Diyaaradaha (Airport Hub)',
                en: 'Select Airport Hub',
                ar: 'اختر المطار',
                tr: 'Havalimanı Seçin',
              })}
            </h2>
            <p className="text-xs text-slate-500">
              {selectedHub
                ? pickLang(lang, {
                    so: `Waxaad eegaysaa adeegyada laga helo ${selectedHub.city} (${selectedHub.code})`,
                    en: `Showing packages available at ${selectedHub.city} (${selectedHub.code})`,
                    ar: `عرض الخدمات المتوفرة في ${selectedHub.city} (${selectedHub.code})`,
                    tr: `${selectedHub.city} (${selectedHub.code}) için mevcut paketler gösteriliyor`,
                  })
                : pickLang(lang, {
                    so: 'Xulo garoon gaar ah ama eeg dhammaan adeegyada 11-ka garoon.',
                    en: 'Pick a specific airport or browse every service across all 11 hubs.',
                    ar: 'اختر مطارًا محددًا أو تصفح جميع الخدمات في المطارات الـ ١١.',
                    tr: 'Belirli bir havalimanı seçin veya 11 merkezdeki tüm paketlere bakın.',
                  })}
            </p>
          </div>
          {selectedHubCode !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedHubCode('ALL')}
              className="text-xs font-semibold text-amber-700 hover:text-amber-900 underline underline-offset-2"
            >
              {pickLang(lang, { so: 'Muuji Dhammaan', en: 'Show All Hubs', ar: 'عرض الكل', tr: 'Tümünü Göster' })}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedHubCode('ALL')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedHubCode === 'ALL'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 hover:bg-amber-50'
            }`}
          >
            <span>{pickLang(lang, { so: 'Dhammaan (11)', en: 'All Hubs (11)', ar: 'الكل (١١)', tr: 'Tümü (11)' })}</span>
          </button>

          {MARHABA_HUBS.map((hub) => {
            const isActive = selectedHubCode === hub.code;
            return (
              <button
                key={hub.code}
                type="button"
                onClick={() => setSelectedHubCode(hub.code)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-amber-500 bg-amber-500 text-slate-950 shadow-xs'
                    : hub.isHomeHub
                    ? 'border-emerald-200 bg-emerald-50/70 text-slate-800 hover:border-emerald-400'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-amber-400 hover:bg-amber-50/60'
                }`}
              >
                <CountryFlag code={hub.flagCode} size="xs" />
                <span className="font-mono font-bold">{hub.code}</span>
                <span className={`hidden sm:inline ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                  {hub.city}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Category Filter Tabs + Search Row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Marhaba service categories"
          className="flex flex-wrap items-center gap-1.5 xl:flex-nowrap"
        >
          {CATEGORY_META.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#0b1326] bg-[#0b1326] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-amber-400 hover:bg-amber-50'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-amber-300' : 'text-amber-600'}`}
                  aria-hidden="true"
                />
                <span>{pickLang(lang, cat.label)}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={pickLang(lang, {
              so: 'Raadi adeeg (VIP, Lounge, Baabuur, Shandad...)',
              en: 'Search service (VIP, Lounge, Transfer, Porter...)',
              ar: 'ابحث عن خدمة...',
              tr: 'Hizmet ara (VIP, Lounge, Transfer...)',
            })}
            aria-label={pickLang(lang, { so: 'Raadi adeegyada Marhaba', en: 'Search Marhaba services' })}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Results Count Header */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <p>
          {pickLang(lang, {
            so: `Waxaa la helay ${filteredPackages.length} adeeg`,
            en: `Showing ${filteredPackages.length} service packages`,
            ar: `تم العثور على ${filteredPackages.length} باقات`,
            tr: `${filteredPackages.length} hizmet paketi gösteriliyor`,
          })}
          {selectedHub ? ` · ${selectedHub.city} (${selectedHub.code})` : ''}
        </p>
        {(activeCategory !== 'all' || selectedHubCode !== 'ALL' || searchQuery) && (
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSelectedHubCode('ALL');
              setSearchQuery('');
            }}
            className="font-semibold text-sky-700 hover:text-sky-900"
          >
            {pickLang(lang, { so: 'Nadiifi filtarrada', en: 'Reset filters', ar: 'إعادة ضبط', tr: 'Filtreleri sıfırla' })}
          </button>
        )}
      </div>

      {/* Service Packages Grid */}
      {filteredPackages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <Crown className="mx-auto mb-3 h-7 w-7 text-slate-300" aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-800">
            {pickLang(lang, {
              so: 'Ma jiraan adeegyo u dhigma raadintaada.',
              en: 'No Marhaba packages match your current filters.',
              ar: 'لا توجد باقات مطابقة لبحثك.',
              tr: 'Aramanızla eşleşen paket bulunamadı.',
            })}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {pickLang(lang, {
              so: 'Isku day inaad beddesho garoonka ama qaybta.',
              en: 'Try selecting another airport hub or clearing your search.',
              ar: 'جرب اختيار مطار آخر أو مسح البحث.',
              tr: 'Başka bir havalimanı seçin veya aramayı temizleyin.',
            })}
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSelectedHubCode('ALL');
              setSearchQuery('');
            }}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            {pickLang(lang, { so: 'Muuji Dhammaan Adeegyada', en: 'Show All Services' })}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredPackages.map((pkg) => {
            const Icon = getPackageIcon(pkg.id);
            const title = lang === 'so' ? pkg.titleSo : pkg.titleEn;
            const subtitle = lang === 'so' ? pkg.subtitleSo : pkg.subtitleEn;
            const unit = lang === 'so' ? pkg.unitSo : pkg.unitEn;
            const highlights = lang === 'so' ? pkg.highlightsSo : pkg.highlightsEn;

            return (
              <article
                key={pkg.id}
                className={`flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 border-t-4 bg-white shadow-xs transition-shadow hover:shadow-md ${pkg.topAccentClass}`}
              >
                <div className="p-5 sm:p-6">
                  {/* Top Meta Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                        <Icon className="h-4 w-4 text-amber-600" aria-hidden="true" />
                      </span>
                      <div>
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${pkg.badgeColor}`}
                        >
                          {pkg.tierLabel}
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      <span>{pkg.durationHint}</span>
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900 sm:text-lg">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                    {subtitle}
                  </p>

                  {/* Highlights */}
                  <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                    {highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Available Hubs inline text */}
                  <p className="mt-4 text-[11px] font-mono text-slate-500">
                    <span className="font-sans font-semibold text-slate-600">
                      {pickLang(lang, { so: 'Garoomada:', en: 'Hubs:', ar: 'المطارات:', tr: 'Merkezler:' })}{' '}
                    </span>
                    {pkg.availableHubs.join(' · ')}
                  </p>
                </div>

                {/* Card Footer: Price + Book Button */}
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/75 px-5 py-4 sm:px-6">
                  <div>
                    <p className="font-mono text-xl font-extrabold tabular-nums text-slate-900">
                      {formatCurrency(pkg.priceUsd, currency)}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500">{unit}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBookPackage(pkg, selectedHub)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0b1326] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-amber-500 hover:text-slate-950"
                  >
                    <span>
                      {pickLang(lang, {
                        so: 'Ballanso',
                        en: 'Book Now',
                        ar: 'احجز الآن',
                        tr: 'Rezerve Et',
                      })}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Bottom Custom VIP / Group Hospitality Banner */}
      <section
        aria-label="Custom group and corporate VIP coordination"
        className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#0b1326] via-[#13203f] to-[#0b1326] p-6 text-white sm:p-8 lg:flex-row lg:items-center"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/40">
            <Users className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              {pickLang(lang, {
                so: 'Kooxo, Qoysas, Shirkado & Wufuud VIP ah?',
                en: 'Coordinating a Group, Family, Corporate Team, or Diplomatic Delegation?',
                ar: 'هل تنسق رحلة لمجموعة أو عائلة أو وفد دبلوماسي؟',
                tr: 'Grup, Aile, Kurumsal veya Diplomatik Karşılama mı Planlıyorsunuz?',
              })}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              {pickLang(lang, {
                so: 'Kooxda Marhaba Service waxay kuu diyaarinaysaa borotokool gaar ah, qolal nasasho oo gaar ah, iyo baabuur isku xiran oo loogu talagalay duulimaadyada caalamiga ah iyo kuwa gudaha.',
                en: 'Our dedicated hospitality desk arranges private lounge wings, tarmac escorts, multi-vehicle convoys, and seamless immigration handling tailored to your itinerary.',
                ar: 'ينسق فريق مرحبا أجنحة خاصة واستقبال عند سلم الطائرة ومواكب سيارات حسب جدول رحلتكم.',
                tr: 'Ekibimiz özel lounge alanları, uçak altı karşılama ve çoklu araç transferini programınıza göre planlar.',
              })}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCustomGroupCta}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-300 sm:text-sm whitespace-nowrap"
        >
          <span>
            {pickLang(lang, {
              so: 'Codso Qiime Gaar ah',
              en: 'Request Custom VIP Desk',
              ar: 'اطلب تنسيقًا خاصًا',
              tr: 'Özel VIP Teklif İste',
            })}
          </span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
};
