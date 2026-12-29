import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Compass,
  Crown,
  Globe,
  Headphones,
  MapPin,
  Navigation,
  PackageCheck,
  Plane,
  Radar,
  Ship,
  Truck,
} from 'lucide-react';
import { IMAGE_ASSETS } from '../data/divisions';
import type { DivisionCatalogItem, LanguageCode, MainSection } from '../types/agency';
import { formatCurrency, pickLang, type CurrencyCode } from '../utils/international';
import { CountryFlag } from './CountryFlag';

interface CargoHubNode {
  id: string;
  code: string;
  name: string;
  country: string;
  flagCode: string;
  phone: string;
  x: number;
  y: number;
  transitEn: string;
  transitSo: string;
  modeEn: string;
  modeSo: string;
  priceUsd: number;
  unitEn: string;
  unitSo: string;
  isPrimary?: boolean;
}

const CARGO_HUBS: CargoHubNode[] = [
  {
    id: 'hga',
    code: 'HGA',
    name: 'Hargeisa HQ',
    country: 'Somaliland',
    flagCode: 'so',
    phone: '+252 63 447 4215',
    x: 618,
    y: 238,
    transitEn: 'Central Hub · Air & Road Dispatch',
    transitSo: 'Xarunta Guud · Qaybinta Cirka & Dhulka',
    modeEn: 'All Freight Modes',
    modeSo: 'Dhammaan Hababka',
    priceUsd: 4.8,
    unitEn: 'per kg',
    unitSo: 'kiiladiiba',
    isPrimary: true,
  },
  {
    id: 'bbo',
    code: 'BBO',
    name: 'Berbera Port',
    country: 'Somaliland',
    flagCode: 'so',
    phone: '+252 63 447 4215',
    x: 626,
    y: 232,
    transitEn: 'Deep-Sea Container Gateway',
    transitSo: 'Dekedda Weyn ee Konteynarrada',
    modeEn: 'Sea FCL / LCL',
    modeSo: 'Badda FCL / LCL',
    priceUsd: 185,
    unitEn: 'per CBM',
    unitSo: 'mitir-kuyuubkiiba',
    isPrimary: true,
  },
  {
    id: 'mgq',
    code: 'MGQ',
    name: 'Mogadishu',
    country: 'Somalia',
    flagCode: 'so',
    phone: '+252 61 500 0215',
    x: 624,
    y: 256,
    transitEn: 'Air & Sea Import Port',
    transitSo: 'Dekedda & Garoonka Muqdisho',
    modeEn: 'Air & Sea Freight',
    modeSo: 'Cirka & Badda',
    priceUsd: 5.2,
    unitEn: 'per kg',
    unitSo: 'kiiladiiba',
    isPrimary: true,
  },
  {
    id: 'dxb',
    code: 'DXB',
    name: 'Dubai / Jebel Ali',
    country: 'UAE',
    flagCode: 'ae',
    phone: '+971 4 000 4215',
    x: 648,
    y: 196,
    transitEn: '2–4 days Air · 7–10 days Sea',
    transitSo: '2–4 maalmood Cir · 7–10 maalmood Bad',
    modeEn: 'Daily Air & Weekly Sea',
    modeSo: 'Cir Maalinle & Bad Toddobaadle',
    priceUsd: 4.8,
    unitEn: 'per kg',
    unitSo: 'kiiladiiba',
  },
  {
    id: 'ist',
    code: 'IST',
    name: 'Istanbul',
    country: 'Turkey',
    flagCode: 'tr',
    phone: '+90 212 000 4215',
    x: 562,
    y: 146,
    transitEn: '3–5 days Air · Textiles & Electronics',
    transitSo: '3–5 maalmood · Dhar & Qalab',
    modeEn: 'Express Air Cargo',
    modeSo: 'Xamuul Cir Degdeg ah',
    priceUsd: 6.5,
    unitEn: 'per kg',
    unitSo: 'kiiladiiba',
  },
  {
    id: 'can',
    code: 'CAN',
    name: 'Guangzhou & Yiwu',
    country: 'China',
    flagCode: 'cn',
    phone: '+86 20 0000 4215',
    x: 786,
    y: 204,
    transitEn: '24–28 days Sea · 5–7 days Air',
    transitSo: '24–28 maalmood Bad · 5–7 Cir',
    modeEn: '20ft / 40ft Container & CBM',
    modeSo: 'Konteynar 20ft / 40ft & CBM',
    priceUsd: 185,
    unitEn: 'per CBM',
    unitSo: 'mitir-kuyuubkiiba',
  },
  {
    id: 'lhr',
    code: 'LHR',
    name: 'London Hub',
    country: 'United Kingdom',
    flagCode: 'gb',
    phone: '+44 20 0000 4215',
    x: 472,
    y: 112,
    transitEn: '4–6 days Air · EU & UK Consolidation',
    transitSo: '4–6 maalmood · Yurub & UK',
    modeEn: 'Air Export & Import',
    modeSo: 'Dhoofin & Soo-dejin Cir',
    priceUsd: 7.2,
    unitEn: 'per kg',
    unitSo: 'kiiladiiba',
  },
  {
    id: 'nbo',
    code: 'NBO',
    name: 'Nairobi',
    country: 'Kenya',
    flagCode: 'ke',
    phone: '+254 20 000 4215',
    x: 598,
    y: 274,
    transitEn: '1–2 days Air · Regional East Africa',
    transitSo: '1–2 maalmood · Bariga Afrika',
    modeEn: 'Regional Air & Road',
    modeSo: 'Cirka & Dhulka Gobolka',
    priceUsd: 3.9,
    unitEn: 'per kg',
    unitSo: 'kiiladiiba',
  },
];

interface CargoLogisticsShowcaseProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  onRequestQuote: (item: DivisionCatalogItem) => void;
  onNavigateSection?: (section: MainSection) => void;
  onOpenCalculator?: () => void;
}

export const CargoLogisticsShowcase: React.FC<CargoLogisticsShowcaseProps> = ({
  lang,
  currency,
  onRequestQuote,
  onNavigateSection,
  onOpenCalculator,
}) => {
  const [selectedHubId, setSelectedHubId] = useState<string>('bbo');
  const activeHub = CARGO_HUBS.find((h) => h.id === selectedHubId) ?? CARGO_HUBS[0];

  const scrollToBand = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const makeCargoItem = (opts: {
    id: string;
    title: string;
    titleSo: string;
    subtitle: string;
    location: string;
    priceUsd: number;
    unitLabel: string;
    unitLabelSo: string;
    durationHintDays: number;
    highlights: string[];
  }): DivisionCatalogItem => ({
    ...opts,
    imageUrl: IMAGE_ASSETS.cargoLogistics,
  });

  const navAnchors = [
    { id: 'cargo-band-global', label: pickLang(lang, { so: 'Xarumaha', en: 'Global Hubs', ar: 'المراكز', tr: 'Merkezler' }) },
    { id: 'cargo-band-sea', label: pickLang(lang, { so: 'Badda', en: 'Sea Freight', ar: 'البحري', tr: 'Deniz' }) },
    { id: 'cargo-band-air', label: pickLang(lang, { so: 'Cirka', en: 'Air Freight', ar: 'الجوي', tr: 'Hava' }) },
    { id: 'cargo-band-road', label: pickLang(lang, { so: 'Dhulka', en: 'Road Freight', ar: 'البري', tr: 'Kara' }) },
    { id: 'cargo-band-services', label: pickLang(lang, { so: 'Adeegyada', en: 'Services', ar: 'الخدمات', tr: 'Hizmetler' }) },
    { id: 'cargo-band-steps', label: pickLang(lang, { so: 'Nidaamka', en: 'Process', ar: 'الخطوات', tr: 'Süreç' }) },
  ];

  const requestHubQuote = (hub: CargoHubNode) => {
    onRequestQuote(
      makeCargoItem({
        id: `hub-${hub.id}`,
        title: `${hub.name} (${hub.code}) ↔ Hargeisa / Mogadishu Cargo`,
        titleSo: `Xamuulka ${hub.name} (${hub.code}) ↔ Hargeysa / Muqdisho`,
        subtitle: `${hub.modeEn} · ${hub.transitEn}`,
        location: `${hub.name}, ${hub.country}`,
        priceUsd: hub.priceUsd,
        unitLabel: hub.unitEn,
        unitLabelSo: hub.unitSo,
        durationHintDays: hub.id === 'can' ? 28 : hub.id === 'dxb' ? 4 : 5,
        highlights: [hub.modeEn, hub.phone, 'Customs Clearance'],
      })
    );
  };

  return (
    <div className="space-y-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* SUB-HEADER WEBSITE DIRECTIONS BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 sm:px-8">
        <div className="flex items-center gap-2.5 text-xs font-semibold text-[#0b2458]">
          <Compass className="h-4 w-4 shrink-0 text-[#b91c1c]" aria-hidden="true" />
          <span className="whitespace-nowrap">
            {pickLang(lang, {
              so: 'Jihada Bogga (Directions):',
              en: 'Page Directions:',
              ar: 'اتجاهات الصفحة:',
              tr: 'Sayfa Yönlendirmeleri:',
            })}
          </span>
        </div>

        <nav aria-label="Cargo showcase directions" className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          {navAnchors.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToBand(item.id)}
              className="text-xs font-semibold text-slate-600 underline-offset-4 transition-colors hover:text-[#b91c1c] hover:underline whitespace-nowrap shrink-0"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={() =>
            onRequestQuote(
              makeCargoItem({
                id: 'cargo-free-quote',
                title: 'Global Import / Export Freight Quote',
                titleSo: 'Qiimaha Xamuulka Caalamiga ah (Import / Export)',
                subtitle: 'Air, Sea Container (FCL/LCL), & Road Door-to-Door',
                location: 'Global ↔ Somalia / Somaliland',
                priceUsd: 4.8,
                unitLabel: 'per kg',
                unitLabelSo: 'kiiladiiba',
                durationHintDays: 5,
                highlights: ['Free Quotation', 'Customs Clearance', 'Door-to-Warehouse'],
              })
            )
          }
          className="rounded-md bg-[#b91c1c] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#991b1b] whitespace-nowrap shrink-0"
        >
          {pickLang(lang, {
            so: 'Codso Qiime Bilaash ah',
            en: 'Get a Free Quote',
            ar: 'احصل على عرض سعر',
            tr: 'Ücretsiz Teklif Al',
          })}
        </button>
      </div>

      {/* BAND 1: CLEAN WHITE + ISOMETRIC MOTION LOGISTICS HERO */}
      <section
        aria-label="Global Logistics Hero"
        className="relative overflow-hidden bg-gradient-to-br from-white via-[#f8fafc] to-[#eef4fa] px-6 py-10 sm:px-10 sm:py-14 lg:px-14"
      >
        <div className="mx-auto grid max-w-[1220px] grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Typography + Actions */}
          <div className="relative z-10 lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-slate-500">
              {pickLang(lang, {
                so: 'Al Jazeera Cargo · Import & Export Caalami ah',
                en: 'Al Jazeera Cargo · International Import & Export',
                ar: 'شحن الجزيرة · الاستيراد والتصدير العالمي',
                tr: 'Al Jazeera Kargo · Uluslararası İthalat ve İhracat',
              })}
            </p>

            <h2
              className="mt-3 font-display font-extrabold tracking-tight text-[#0b1f44] text-balance"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)', lineHeight: 1.08 }}
            >
              {lang === 'so' ? (
                <>
                  Shixnad <span className="whitespace-nowrap text-[#b91c1c]">Caalami ah</span> oo Lagu Kalsoon Yahay
                </>
              ) : lang === 'ar' ? (
                <>
                  شحن عالمي <span className="text-[#b91c1c]">موثوق</span> للصومال والخليج والعالم.
                </>
              ) : lang === 'tr' ? (
                <>
                  Güvenilir Küresel <span className="text-[#b91c1c]">Lojistik</span> Çözümleri.
                </>
              ) : (
                <>
                  Reliable Global <span className="text-[#b91c1c]">Logistics</span> for Somalia, Gulf &amp; World Trade.
                </>
              )}
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              {pickLang(lang, {
                so: 'Wakiilkaaga dhoofinta iyo soo-dejinta (Import & Export) ee Dubai, Istanbul, Shiinaha & Yurub. Shixnadaha cirka, konteynarrada badda, gaadiidka dhulka iyo fududeynta kastamka.',
                en: 'Your dedicated import & export freight partner connecting China, Turkey, Dubai, and Europe directly to Berbera, Hargeisa, Mogadishu, and Bosaso with customs clearance.',
                ar: 'شريكك الموثوق للاستيراد والتصدير بين الصين وتركيا ودبي وأوروبا وموانئ بربرة وهرجيسا ومقديشو مع التخليص الجمركي الكامل.',
                tr: 'Çin, Türkiye, Dubai ve Avrupa’yı Berbera, Hargeisa, Mogadişu ve Bosaso’ya bağlayan gümrük dahil hava, deniz ve kara taşımacılığı çözüm ortağınız.',
              })}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToBand('cargo-band-services')}
                className="inline-flex items-center gap-2 rounded-md bg-[#b91c1c] px-5 py-2.5 text-xs font-bold tracking-wide text-white transition-colors hover:bg-[#991b1b] whitespace-nowrap"
              >
                <span>
                  {pickLang(lang, {
                    so: 'Bilow Hadda',
                    en: 'Get Started',
                    ar: 'ابدأ الآن',
                    tr: 'Hemen Başla',
                  })}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {onOpenCalculator && (
                <button
                  type="button"
                  onClick={onOpenCalculator}
                  className="inline-flex items-center gap-2 rounded-md bg-[#0b1f44] px-5 py-2.5 text-xs font-bold tracking-wide text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
                >
                  <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {pickLang(lang, {
                      so: 'Xisaabi Qiimaha',
                      en: 'Rate Calculator',
                      ar: 'حاسبة الأسعار',
                      tr: 'Fiyat Hesapla',
                    })}
                  </span>
                </button>
              )}
            </div>

            {/* Clean Unboxed Trust Line */}
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#b91c1c]" aria-hidden="true" />
                {pickLang(lang, { so: 'Wakiillo La Xaqiijiyay', en: 'Verified Carriers', ar: 'شركات موثقة', tr: 'Onaylı Taşıyıcılar' })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#b91c1c]" aria-hidden="true" />
                {pickLang(lang, { so: 'Kastamka oo Buuxa', en: 'End-to-End Customs', ar: 'تخليص جمركي شامل', tr: 'Tam Gümrükleme' })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#b91c1c]" aria-hidden="true" />
                {pickLang(lang, { so: 'Taageero 4 Luuqadood', en: 'Multilingual Support', ar: 'دعم متعدد اللغات', tr: 'Çok Dilli Destek' })}
              </span>
            </div>
          </div>

          {/* Right Animated Isometric-Style Multi-Modal Logistics Illustration */}
          <div className="relative lg:col-span-6">
            <div
              data-preserve-surface="true"
              className="relative mx-auto aspect-[4/3] w-full max-w-[540px] overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-[#e7eff8] via-[#f4f8fc] to-[#dde7f4] p-4 shadow-sm"
            >
              <svg
                viewBox="0 0 560 400"
                className="h-full w-full"
                role="img"
                aria-label="Animated multi-modal air, sea, road and warehouse logistics hub"
              >
                {/* Isometric Ground Grid Lines */}
                <g stroke="#cbd5e1" strokeWidth="1" opacity="0.65">
                  <path d="M40 240 L280 100 L520 240 L280 380 Z" fill="#f8fafc" />
                  <path d="M120 194 L360 334" />
                  <path d="M200 148 L440 288" />
                  <path d="M120 286 L360 146" />
                  <path d="M200 332 L440 192" />
                </g>

                {/* Animated Connector Flow Routes */}
                <g fill="none" stroke="#b91c1c" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M150 220 Q 280 155 410 215" className="animate-cargo-route" />
                  <path d="M190 295 Q 290 240 420 275" className="animate-cargo-route" stroke="#0b2458" />
                </g>

                {/* Warehouse Building (top-center) */}
                <g transform="translate(228, 70)">
                  <polygon points="52,0 104,26 52,52 0,26" fill="#0b2458" />
                  <polygon points="0,26 52,52 52,92 0,66" fill="#cbd5e1" />
                  <polygon points="52,52 104,26 104,66 52,92" fill="#94a3b8" />
                  <rect x="20" y="54" width="14" height="18" fill="#1e293b" transform="skewY(26)" />
                  <rect x="64" y="64" width="22" height="18" fill="#b91c1c" transform="skewY(-26)" />
                  <text x="52" y="30" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">
                    AJ HUB
                  </text>
                </g>

                {/* Floating Cargo Plane (top-right) */}
                <g className="animate-cargo-float" transform="translate(362, 48)">
                  <path d="M14 54 L94 14 L106 20 L48 64 Z" fill="#ffffff" stroke="#0b2458" strokeWidth="2" />
                  <path d="M36 42 L10 34 L22 28 L52 34 Z" fill="#b91c1c" />
                  <path d="M62 34 L82 62 L94 56 L78 26 Z" fill="#0b2458" />
                  <path d="M90 16 L104 2 L110 8 L98 20 Z" fill="#b91c1c" />
                  <circle cx="80" cy="24" r="3" fill="#b91c1c" />
                </g>

                {/* Container Ship (bottom-left) */}
                <g className="animate-cargo-float-delayed" transform="translate(46, 206)">
                  <ellipse cx="96" cy="96" rx="84" ry="22" fill="#bae6fd" opacity="0.65" />
                  <polygon points="16,66 146,84 176,66 44,44" fill="#0b2458" />
                  <polygon points="16,66 146,84 136,102 30,84" fill="#b91c1c" />
                  <polygon points="146,84 176,66 164,84 136,102" fill="#7f1d1d" />
                  {/* Colored shipping containers */}
                  <polygon points="56,36 86,20 112,32 82,48" fill="#0284c7" />
                  <polygon points="82,48 112,32 112,50 82,66" fill="#0369a1" />
                  <polygon points="90,40 120,24 144,36 114,52" fill="#d97706" />
                  <polygon points="114,52 144,36 144,54 114,70" fill="#b45309" />
                  <polygon points="36,48 64,34 86,44 58,58" fill="#dc2626" />
                  {/* Bridge tower */}
                  <polygon points="122,42 142,32 156,39 136,49" fill="#ffffff" stroke="#0b2458" strokeWidth="1" />
                  <polygon points="122,42 136,49 136,68 122,61" fill="#e2e8f0" />
                </g>

                {/* Delivery Truck (center-right) */}
                <g className="animate-cargo-truck" transform="translate(302, 238)">
                  <polygon points="0,34 78,-4 104,9 26,47" fill="#ffffff" stroke="#0b2458" strokeWidth="1.5" />
                  <polygon points="0,34 26,47 26,78 0,65" fill="#cbd5e1" />
                  <polygon points="26,47 104,9 104,40 26,78" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
                  <polygon points="104,16 128,28 128,54 104,42" fill="#b91c1c" />
                  <polygon points="84,32 104,42 128,28 108,18" fill="#dc2626" />
                  <circle cx="42" cy="70" r="8" fill="#0f172a" />
                  <circle cx="92" cy="46" r="8" fill="#0f172a" />
                  <circle cx="116" cy="54" r="8" fill="#0f172a" />
                  <line x1="36" y1="53" x2="94" y2="24" stroke="#0b2458" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="36" y1="60" x2="86" y2="35" stroke="#b91c1c" strokeWidth="2.5" strokeLinecap="round" />
                </g>

                {/* Stacked Freight Pallets (center) */}
                <g transform="translate(230, 198)">
                  <rect x="0" y="18" width="22" height="20" fill="#d97706" stroke="#78350f" strokeWidth="1" />
                  <rect x="24" y="18" width="22" height="20" fill="#0284c7" stroke="#0c4a6e" strokeWidth="1" />
                  <rect x="12" y="0" width="22" height="20" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1" />
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* Clean Transit Proof Bar */}
        <div className="mx-auto mt-10 flex max-w-[1220px] flex-wrap items-center justify-center gap-x-8 gap-y-2 border-t border-slate-200/80 pt-6 text-xs font-semibold text-slate-600">
          <span className="font-mono text-[#0b2458]">HGA · BBO · MGQ · BSA</span>
          <span aria-hidden="true" className="text-slate-300">|</span>
          <span>DXB (Dubai)</span>
          <span>IST (Istanbul)</span>
          <span>CAN (Guangzhou)</span>
          <span>JED (Jeddah)</span>
          <span>NBO (Nairobi)</span>
          <span>LHR (London)</span>
        </div>
      </section>

      {/* BAND 2: "WE ARE GLOBAL" INTERACTIVE MAP & WEBSITE DIRECTIONS */}
      <section
        id="cargo-band-global"
        aria-label="Global Cargo Hubs and Website Directions"
        className="scroll-mt-20 border-t border-slate-200 bg-[#f1f5f9] px-6 py-12 sm:px-10 lg:px-14"
      >
        <div className="mx-auto max-w-[1220px]">
          <div className="text-center">
            <p className="text-[11px] font-bold tracking-[0.16em] text-[#b91c1c] uppercase">
              {pickLang(lang, {
                so: 'SHABAKADDA CAALAMIGA AH',
                en: 'SERVICE AREA',
                ar: 'منطقة الخدمة',
                tr: 'HİZMET ALANI',
              })}
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-extrabold text-[#0b1f44] sm:text-4xl">
              {pickLang(lang, {
                so: 'Waxaan nahay ',
                en: 'We are ',
                ar: 'نحن ',
                tr: 'Biz ',
              })}
              <span className="text-slate-400">
                {pickLang(lang, {
                  so: 'Caalami',
                  en: 'Global',
                  ar: 'عالميون',
                  tr: 'Küreseliz',
                })}
              </span>
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-xs text-slate-600 sm:text-sm">
              {pickLang(lang, {
                so: 'Guji xarun kasta oo khariidadda ah si aad u aragto waqtiga, qiimaha iyo jihada xamuulka.',
                en: 'Select any hub pin on the map to inspect transit times, phone desk, and live corridor pricing.',
                ar: 'اختر أي مركز على الخريطة لعرض مدة الشحن ورقم التواصل والسعر.',
                tr: 'Süre, telefon ve fiyat bilgilerini görmek için haritadaki herhangi bir merkezi seçin.',
              })}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Crisp Interactive World Map SVG */}
            <div
              data-preserve-surface="true"
              className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 lg:col-span-8"
            >
              <svg
                viewBox="0 0 1000 420"
                className="h-auto w-full"
                role="img"
                aria-label="Global Al Jazeera Cargo shipping routes map"
              >
                {/* Clean stylized continent silhouettes */}
                <g fill="#cbd5e1" opacity="0.72">
                  {/* North America */}
                  <path d="M110,70 L240,60 L290,115 L255,165 L220,210 L170,195 L130,150 Z" />
                  {/* South America */}
                  <path d="M235,230 L300,240 L330,300 L295,375 L260,360 L245,295 Z" />
                  {/* Europe */}
                  <path d="M445,75 L555,70 L585,120 L545,150 L485,148 L450,120 Z" />
                  {/* Africa */}
                  <path d="M455,165 L575,162 L630,225 L605,315 L550,355 L505,310 L465,245 Z" />
                  {/* Middle East & Asia */}
                  <path d="M565,125 L695,80 L840,95 L875,165 L820,235 L730,245 L665,215 L600,195 Z" />
                  {/* Australia */}
                  <path d="M780,295 L865,290 L885,345 L825,365 L780,335 Z" />
                </g>

                {/* Highlight Somalia / Horn of Africa corridor */}
                <path
                  d="M598,215 L638,225 L632,265 L602,258 Z"
                  fill="#b91c1c"
                  opacity="0.35"
                />

                {/* Animated trade arcs into Horn of Africa (Berbera/Hargeisa) */}
                <g fill="none" stroke="#b91c1c" strokeWidth="2" opacity="0.8">
                  <path d="M472 112 Q 545 140 618 238" className="animate-cargo-route" />
                  <path d="M562 146 Q 595 180 618 238" className="animate-cargo-route" />
                  <path d="M648 196 Q 635 215 626 232" className="animate-cargo-route" />
                  <path d="M786 204 Q 710 218 626 232" className="animate-cargo-route" />
                  <path d="M598 274 Q 612 260 624 256" className="animate-cargo-route" />
                </g>

                {/* Interactive Hub Pins */}
                {CARGO_HUBS.map((hub) => {
                  const selected = hub.id === activeHub.id;
                  return (
                    <g
                      key={hub.id}
                      onClick={() => setSelectedHubId(hub.id)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`Select hub ${hub.name}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedHubId(hub.id);
                        }
                      }}
                    >
                      {selected && (
                        <circle
                          cx={hub.x}
                          cy={hub.y}
                          r="16"
                          fill="#b91c1c"
                          opacity="0.18"
                        />
                      )}
                      <circle
                        cx={hub.x}
                        cy={hub.y}
                        r={selected ? 8 : hub.isPrimary ? 6.5 : 5.5}
                        fill={selected ? '#b91c1c' : hub.isPrimary ? '#0b2458' : '#dc2626'}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x={
                          hub.id === 'hga'
                            ? hub.x - 16
                            : hub.id === 'bbo'
                            ? hub.x + 18
                            : hub.id === 'mgq'
                            ? hub.x + 18
                            : hub.x
                        }
                        y={
                          hub.id === 'hga'
                            ? hub.y - 2
                            : hub.id === 'bbo'
                            ? hub.y - 10
                            : hub.id === 'mgq'
                            ? hub.y + 8
                            : hub.y - 12
                        }
                        textAnchor={hub.id === 'hga' ? 'end' : hub.id === 'bbo' || hub.id === 'mgq' ? 'start' : 'middle'}
                        fill={selected ? '#b91c1c' : '#0f172a'}
                        fontSize={selected ? '12' : '10'}
                        fontWeight="800"
                      >
                        {hub.code}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Quick Hub Selector Buttons */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 border-t border-slate-100 pt-3">
                {CARGO_HUBS.map((hub) => {
                  const active = hub.id === activeHub.id;
                  return (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => setSelectedHubId(hub.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0b2458]'
                      }`}
                    >
                      <CountryFlag code={hub.flagCode} size="xs" />
                      <span className="font-mono">{hub.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Hub Details + Quick Website Directions Panel */}
            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-3">
                  <CountryFlag code={activeHub.flagCode} size="md" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0b1f44]">
                      {activeHub.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {activeHub.country} · <span className="font-mono">{activeHub.code}</span>
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-700">
                  <p className="font-semibold text-[#0b2458]">
                    {lang === 'so' ? activeHub.modeSo : activeHub.modeEn}
                  </p>
                  <p>{lang === 'so' ? activeHub.transitSo : activeHub.transitEn}</p>
                  <p className="font-mono text-slate-500">{activeHub.phone}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <div>
                    <p className="font-mono text-xl font-extrabold tabular-nums text-[#0b1f44]">
                      {formatCurrency(activeHub.priceUsd, currency)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {lang === 'so' ? activeHub.unitSo : activeHub.unitEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => requestHubQuote(activeHub)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#b91c1c] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#991b1b] whitespace-nowrap"
                  >
                    <span>
                      {pickLang(lang, { so: 'Codso', en: 'Quote', ar: 'طلب', tr: 'Teklif' })}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Direct Website Directions Panel */}
              {onNavigateSection && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#0b1f44]">
                    <Navigation className="h-3.5 w-3.5 text-[#b91c1c]" aria-hidden="true" />
                    <span>
                      {pickLang(lang, {
                        so: 'U Gudub Qaybaha Kale ee Website-ka',
                        en: 'Website Directions & Sections',
                        ar: 'روابط أقسام الموقع',
                        tr: 'Site İçi Yönlendirmeler',
                      })}
                    </span>
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigateSection('radar')}
                      className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-800 hover:border-teal-500 hover:bg-teal-50"
                    >
                      <Radar className="h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                      <span className="truncate">{lang === 'so' ? 'Radar-ka' : 'Live Radar'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateSection('countries')}
                      className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-800 hover:border-emerald-500 hover:bg-emerald-50"
                    >
                      <Globe className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span className="truncate">{lang === 'so' ? '195+ Waddan' : 'Countries'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateSection('marhaba')}
                      className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-800 hover:border-amber-500 hover:bg-amber-50"
                    >
                      <Crown className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                      <span className="truncate">Marhaba VIP</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateSection('cards')}
                      className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-800 hover:border-blue-500 hover:bg-blue-50"
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-600" aria-hidden="true" />
                      <span className="truncate">Visa &amp; Card</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BAND 3: GLOBAL SEA FREIGHT SOLUTIONS (ANIMATED SHIP ON MOVING WAVES) */}
      <section
        id="cargo-band-sea"
        aria-label="Global Sea Freight Solutions"
        className="cargo-preserve-scene scroll-mt-20 relative overflow-hidden bg-gradient-to-b from-[#e8f4fc] via-[#eef7fd] to-[#cfe9fa] pt-14 text-center"
      >
        {/* Drifting fluffy SVG clouds */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-8 overflow-hidden">
          <svg viewBox="0 0 180 60" className="animate-cargo-cloud h-12 w-36 opacity-85">
            <path d="M30 48 H145 C160 48 168 38 164 26 C160 16 148 12 138 16 C132 6 116 2 104 10 C96 2 78 2 68 12 C56 8 42 14 38 26 C26 24 18 32 20 40 C22 45 26 48 30 48 Z" fill="#ffffff" />
          </svg>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-24 overflow-hidden">
          <svg viewBox="0 0 180 60" className="animate-cargo-cloud-slow h-10 w-28 opacity-65">
            <path d="M30 48 H145 C160 48 168 38 164 26 C160 16 148 12 138 16 C132 6 116 2 104 10 C96 2 78 2 68 12 C56 8 42 14 38 26 C26 24 18 32 20 40 C22 45 26 48 30 48 Z" fill="#ffffff" />
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-2xl px-6">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#0b1f44] sm:text-4xl">
            {pickLang(lang, { so: 'Xalka Caalamiga ah ee ', en: 'Global ', ar: 'حلول ', tr: 'Küresel ' })}
            <span className="text-[#b91c1c]">
              {pickLang(lang, { so: 'Xamuulka Badda', en: 'Sea Freight', ar: 'الشحن البحري', tr: 'Deniz Yükü' })}
            </span>
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {pickLang(lang, {
              so: 'Konteynarrada buuxa (20ft & 40ft FCL) iyo kuwa la wadaago (LCL CBM) oo si toos ah uga imanaya Shiinaha, Dubai & Turkiga ilaa Dekedaha Berbera, Muqdisho iyo Boosaaso.',
              en: 'Shared LCL CBM and full 20ft/40ft container shipping from China, Dubai, and Turkey directly to Berbera, Mogadishu, and Bosaso with full port customs clearance.',
              ar: 'شحن حاويات كاملة 20 و40 قدم أو شحن جزئي من الصين ودبي وتركيا إلى بربرة ومقديشو وبوصاصو مع تخليص جمركي.',
              tr: 'Çin, Dubai ve Türkiye’den Berbera, Mogadişu ve Bosaso limanlarına gümrük dahil parsiyel (LCL) ve tam konteyner (FCL) taşımacılık.',
            })}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                onRequestQuote(
                  makeCargoItem({
                    id: 'sea-freight-quote',
                    title: 'Sea Container Freight (LCL CBM / 20ft / 40ft FCL)',
                    titleSo: 'Xamuulka Badda (Konteynar 20ft / 40ft & CBM)',
                    subtitle: 'China / Dubai / Turkey → Berbera, Mogadishu & Bosaso',
                    location: 'Guangzhou / Jebel Ali → Berbera Port',
                    priceUsd: 185,
                    unitLabel: 'per CBM',
                    unitLabelSo: 'mitir-kuyuubkiiba',
                    durationHintDays: 28,
                    highlights: ['Port Clearance Included', 'LCL & FCL Options', 'Export Documentation'],
                  })
                )
              }
              className="inline-flex items-center gap-2 rounded-md bg-[#b91c1c] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#991b1b] whitespace-nowrap"
            >
              <Ship className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {pickLang(lang, {
                  so: 'Codso Xamuulka Badda',
                  en: 'Request Sea Freight Quote',
                  ar: 'اطلب عرض الشحن البحري',
                  tr: 'Deniz Taşımacılığı Teklifi',
                })}
              </span>
            </button>
          </div>
          <p className="mt-3 text-[11px] font-medium text-slate-600">
            LCL CBM · 20ft / 40ft FCL · Berbera, Mogadishu &amp; Bosaso ·{' '}
            <span className="font-mono font-bold text-[#0b2458]">
              {formatCurrency(185, currency)} / CBM
            </span>
          </p>
        </div>

        {/* Animated Container Ship Scene */}
        <div className="relative mt-6 h-[185px] w-full overflow-hidden sm:h-[220px]">
          <div className="animate-cargo-ship mx-auto flex h-full max-w-[540px] items-end justify-center pb-5 px-4">
            <svg viewBox="0 0 560 170" className="h-full w-full" aria-hidden="true">
              {/* Containers stacked on deck */}
              <g>
                <rect x="112" y="72" width="46" height="22" rx="2" fill="#0284c7" />
                <rect x="162" y="72" width="46" height="22" rx="2" fill="#dc2626" />
                <rect x="212" y="72" width="46" height="22" rx="2" fill="#f59e0b" />
                <rect x="262" y="72" width="46" height="22" rx="2" fill="#0f766e" />
                <rect x="136" y="49" width="46" height="22" rx="2" fill="#ea580c" />
                <rect x="186" y="49" width="46" height="22" rx="2" fill="#1d4ed8" />
                <rect x="236" y="49" width="46" height="22" rx="2" fill="#0ea5e9" />
                <rect x="286" y="49" width="42" height="22" rx="2" fill="#b91c1c" />
                <rect x="162" y="26" width="44" height="22" rx="2" fill="#fbbf24" />
                <rect x="210" y="26" width="44" height="22" rx="2" fill="#0284c7" />
              </g>
              {/* Bridge Superstructure */}
              <g>
                <rect x="338" y="34" width="58" height="62" rx="3" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                <rect x="348" y="44" width="38" height="10" rx="1" fill="#0b2458" />
                <rect x="348" y="60" width="38" height="6" rx="1" fill="#94a3b8" />
                <rect x="352" y="14" width="22" height="20" fill="#b91c1c" />
                <rect x="352" y="10" width="22" height="5" fill="#0b2458" />
              </g>
              {/* Main Hull */}
              <path
                d="M42 94 L466 94 L444 142 L68 142 Z"
                fill="#7f1d1d"
              />
              <path
                d="M42 94 L466 94 L459 112 L48 112 Z"
                fill="#0b2458"
              />
              <text x="380" y="130" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800" letterSpacing="1.5">
                AL JAZEERA
              </text>
            </svg>
          </div>

          {/* Animated Ocean Waves Layer 1 */}
          <svg
            viewBox="0 0 1200 48"
            preserveAspectRatio="none"
            className="animate-cargo-wave pointer-events-none absolute bottom-0 left-0 h-10 w-[200%]"
            aria-hidden="true"
          >
            <path
              d="M0 24 Q 75 6 150 24 T 300 24 T 450 24 T 600 24 T 750 24 T 900 24 T 1050 24 T 1200 24 V48 H0 Z"
              fill="#7dd3fc"
              opacity="0.55"
            />
          </svg>
          {/* Animated Ocean Waves Layer 2 */}
          <svg
            viewBox="0 0 1200 48"
            preserveAspectRatio="none"
            className="animate-cargo-wave-slow pointer-events-none absolute bottom-0 left-0 h-7 w-[200%]"
            aria-hidden="true"
          >
            <path
              d="M0 22 Q 75 38 150 22 T 300 22 T 450 22 T 600 22 T 750 22 T 900 22 T 1050 22 T 1200 22 V48 H0 Z"
              fill="#0284c7"
              opacity="0.32"
            />
          </svg>
        </div>
      </section>

      {/* BAND 4: FLY YOUR CARGO WITH CONFIDENCE (DEEP NAVY ANIMATED JET) */}
      <section
        id="cargo-band-air"
        aria-label="Express Air Cargo Solutions"
        className="scroll-mt-20 relative overflow-hidden bg-gradient-to-b from-[#06183b] via-[#0b2556] to-[#081b40] px-6 pt-14 pb-8 text-center text-white sm:px-10"
      >
        {/* Translucent drifting fluffy SVG clouds */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-14 overflow-hidden">
          <svg viewBox="0 0 220 70" className="animate-cargo-cloud h-16 w-48 opacity-18">
            <path d="M30 58 H185 C202 58 212 46 206 32 C201 20 188 15 174 20 C166 7 146 3 130 12 C118 2 96 2 84 14 C68 10 50 18 46 32 C30 30 20 38 22 48 C24 54 27 58 30 58 Z" fill="#e0f2fe" />
          </svg>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-6 overflow-hidden">
          <svg viewBox="0 0 220 70" className="animate-cargo-cloud-slow h-20 w-60 opacity-14">
            <path d="M30 58 H185 C202 58 212 46 206 32 C201 20 188 15 174 20 C166 7 146 3 130 12 C118 2 96 2 84 14 C68 10 50 18 46 32 C30 30 20 38 22 48 C24 54 27 58 30 58 Z" fill="#bae6fd" />
          </svg>
        </div>

        <div className="relative z-10 mx-auto max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {pickLang(lang, {
              so: 'U Duuli Xamuulkaaga Kalsooni',
              en: 'Fly Your Cargo with Confidence',
              ar: 'اشحن بضائعك جوًا بكل ثقة',
              tr: 'Kargonuzu Güvenle Uçurun',
            })}
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-sky-100/85 sm:text-sm">
            {pickLang(lang, {
              so: 'Duulimaadyo todobaadle iyo maalinle ah oo degdeg ah oo isku xira Istanbul, Dubai, London & Shiinaha ilaa garoomada Hargeysa, Muqdisho & Boosaaso.',
              en: 'Express consolidated air freight flights connecting Istanbul, Dubai, London, and China to Hargeisa, Mogadishu, and Bosaso in 3–5 business days.',
              ar: 'رحلات شحن جوي سريعة تربط إسطنبول ودبي ولندن والصين بمطارات هرجيسا ومقديشو وبوصاصو خلال 3 إلى 5 أيام.',
              tr: 'İstanbul, Dubai, Londra ve Çin’den Hargeisa, Mogadişu ve Bosaso’ya 3–5 iş günü içinde ekspres hava kargo.',
            })}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                onRequestQuote(
                  makeCargoItem({
                    id: 'air-cargo-quote',
                    title: 'Express Air Cargo (IST / DXB / CAN → HGA / MGQ)',
                    titleSo: 'Xamuulka Cirka ee Degdegga ah (IST / DXB → HGA / MGQ)',
                    subtitle: '3–5 Day Transit · Customs Clearance & Live Tracking',
                    location: 'Istanbul / Dubai → Hargeisa & Mogadishu',
                    priceUsd: 6.5,
                    unitLabel: 'per kg',
                    unitLabelSo: 'kiiladiiba',
                    durationHintDays: 5,
                    highlights: ['3–5 Day Air Transit', 'Priority Handling', 'Customs Included'],
                  })
                )
              }
              className="inline-flex items-center gap-2 rounded-md bg-[#b91c1c] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#991b1b] whitespace-nowrap"
            >
              <Plane className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {pickLang(lang, {
                  so: 'Codso Xamuulka Cirka',
                  en: 'Let’s Ship by Air',
                  ar: 'اطلب الشحن الجوي',
                  tr: 'Hava Kargo Teklifi',
                })}
              </span>
            </button>

            {onNavigateSection && (
              <button
                type="button"
                onClick={() => onNavigateSection('radar')}
                className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 whitespace-nowrap"
              >
                <Radar className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>
                  {pickLang(lang, {
                    so: 'La Soco Radar-ka',
                    en: 'Open Live Flight Radar',
                    ar: 'افتح رادار الطيران',
                    tr: 'Canlı Radarı Aç',
                  })}
                </span>
              </button>
            )}
          </div>
          <p className="mt-3 text-[11px] font-medium text-sky-200/80">
            IST / DXB / LHR → HGA &amp; MGQ · 3–5 Days ·{' '}
            <span className="font-mono font-bold text-white">
              {formatCurrency(4.8, currency)} – {formatCurrency(6.5, currency)} / kg
            </span>
          </p>
        </div>

        {/* Animated Freighter Aircraft SVG */}
        <div className="relative z-10 mx-auto mt-6 max-w-[640px] py-2">
          <div className="animate-cargo-jet">
            <svg viewBox="0 0 640 165" className="h-auto w-full" aria-hidden="true">
              {/* Contrail streaks */}
              <line x1="20" y1="108" x2="185" y2="108" stroke="#93c5fd" strokeWidth="2.5" opacity="0.28" strokeLinecap="round" />
              <line x1="45" y1="118" x2="225" y2="118" stroke="#e0f2fe" strokeWidth="1.5" opacity="0.22" strokeLinecap="round" />
              {/* Tail fin */}
              <path d="M105 90 L68 22 L124 22 L175 88 Z" fill="#b91c1c" />
              <path d="M110 22 L124 22 L166 80 L146 80 Z" fill="#ffffff" opacity="0.22" />
              {/* Back wing */}
              <path d="M312 88 L372 62 L404 62 L356 88 Z" fill="#cbd5e1" />
              {/* Main Fuselage */}
              <path
                d="M95 104 C95 88 125 82 175 82 L470 82 C520 82 560 94 572 106 C576 114 555 122 490 122 L145 122 C110 122 95 114 95 104 Z"
                fill="#ffffff"
              />
              {/* Belly stripe */}
              <path d="M115 114 L545 114 C525 120 500 122 490 122 L145 122 C130 122 120 119 115 114 Z" fill="#0b2458" />
              {/* Accent stripe */}
              <path d="M128 106 L530 106" stroke="#b91c1c" strokeWidth="3.5" />
              {/* Cockpit windows */}
              <path d="M518 89 L542 93 L548 100 L516 100 Z" fill="#0f172a" />
              {/* Foreground swept wing */}
              <path d="M295 108 L215 148 L255 148 L368 110 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
              {/* Engine turbine */}
              <ellipse cx="322" cy="126" rx="28" ry="12" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
              <ellipse cx="348" cy="126" rx="7" ry="10" fill="#1e293b" />
              {/* Livery Text */}
              <text x="395" y="101" textAnchor="middle" fill="#0b2458" fontSize="15" fontWeight="900" letterSpacing="1">
                AL JAZEERA CARGO
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* BAND 5: COMPREHENSIVE ROAD FREIGHT SOLUTIONS (ANIMATED TRUCK + HIGHWAY) */}
      <section
        id="cargo-band-road"
        aria-label="Road Freight Solutions"
        className="cargo-preserve-scene scroll-mt-20 relative overflow-hidden bg-gradient-to-b from-[#d8eefc] via-[#e7f5fe] to-[#cfeafa] pt-14 text-center"
      >
        <div className="relative z-10 mx-auto max-w-2xl px-6">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#0b1f44] sm:text-4xl">
            {pickLang(lang, { so: 'Xalka Buuxa ee ', en: 'Comprehensive ', ar: 'حلول ', tr: 'Kapsamlı ' })}
            <span className="text-[#b91c1c]">
              {pickLang(lang, { so: 'Xamuulka Dhulka', en: 'Road Freight', ar: 'النقل البري', tr: 'Kara Taşımacılığı' })}
            </span>
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {pickLang(lang, {
              so: 'Gaadiid xamuul oo toos ah oo alaabta ka qaada Dekedda Berbera & Garoomada, kuna geeya bakhaarada Hargeysa, Burco, Jigjiga, Muqdisho & Addis Ababa.',
              en: 'Reliable door-to-warehouse trucking connecting Berbera Port and airports across Hargeisa, Burco, Jigjiga, Mogadishu, and Addis Ababa.',
              ar: 'شاحنات موثوقة لنقل البضائع من ميناء بربرة والمطارات مباشرة إلى مستودعاتكم في هرجيسا وبرعو وجيجيغا ومقديشو وأديس أبابا.',
              tr: 'Berbera Limanı ve havalimanlarından Hargeisa, Burco, Jigjiga, Mogadişu ve Addis Ababa depolarına kapıdan kapıya karayolu taşıma.',
            })}
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={() =>
                onRequestQuote(
                  makeCargoItem({
                    id: 'road-freight-quote',
                    title: 'Door-to-Warehouse Road Freight (Berbera → Inland)',
                    titleSo: 'Xamuulka Dhulka (Berbera → Hargeysa / Burco / Jigjiga)',
                    subtitle: 'Container Trucking · Cross-Border Transit · Escorted Dispatch',
                    location: 'Berbera Port → Hargeisa / Jigjiga / Addis',
                    priceUsd: 290,
                    unitLabel: 'per truckload',
                    unitLabelSo: 'gaadhigiiba',
                    durationHintDays: 2,
                    highlights: ['Port-to-Door Truck', 'Cross-Border Transit', 'SMS Arrival Updates'],
                  })
                )
              }
              className="inline-flex items-center gap-2 rounded-md bg-[#b91c1c] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#991b1b] whitespace-nowrap"
            >
              <Truck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {pickLang(lang, {
                  so: 'Codso Gaadiid Xamuul',
                  en: 'Request Road Delivery',
                  ar: 'اطلب النقل البري',
                  tr: 'Kara Taşıma Teklifi',
                })}
              </span>
            </button>
          </div>
        </div>

        {/* Scrolling City Skyline Silhouette + Animated Truck on Moving Asphalt */}
        <div className="relative mt-6 h-[195px] w-full overflow-hidden">
          {/* Scrolling Skyline Silhouette */}
          <svg
            viewBox="0 0 1200 110"
            preserveAspectRatio="none"
            className="animate-cargo-skyline pointer-events-none absolute bottom-[44px] left-0 h-28 w-[200%]"
            aria-hidden="true"
          >
            <path
              d="M0 110 V65 H40 V40 H85 V72 H120 V28 H165 V70 H210 V52 H250 V18 H290 V58 H340 V42 H390 V75 H430 V35 H485 V60 H530 V22 H570 V68 H600 V110 Z M600 110 V65 H640 V40 H685 V72 H720 V28 H765 V70 H810 V52 H850 V18 H890 V58 H940 V42 H990 V75 H1030 V35 H1085 V60 H1130 V22 H1170 V68 H1200 V110 Z"
              fill="#93c5fd"
              opacity="0.45"
            />
          </svg>

          {/* Asphalt Highway Base */}
          <div className="absolute inset-x-0 bottom-0 h-[44px] bg-[#334155]">
            <div className="h-[3px] w-full bg-[#b91c1c]" />
            <div className="mt-4 flex w-[calc(100%+120px)] gap-12 animate-cargo-road">
              {Array.from({ length: 18 }).map((_, i) => (
                <span key={i} className="block h-1 w-14 shrink-0 rounded-full bg-white/75" />
              ))}
            </div>
          </div>

          {/* Animated Semi-Truck */}
          <div className="animate-cargo-truck relative z-10 mx-auto flex h-full max-w-[540px] items-end justify-center pb-[26px] px-4">
            <svg viewBox="0 0 540 130" className="h-[115px] w-auto sm:h-[126px]" aria-hidden="true">
              {/* Container Trailer */}
              <rect x="44" y="16" width="318" height="84" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
              <line x1="76" y1="22" x2="76" y2="94" stroke="#e2e8f0" strokeWidth="2" />
              <line x1="330" y1="22" x2="330" y2="94" stroke="#e2e8f0" strokeWidth="2" />
              <text x="203" y="56" textAnchor="middle" fill="#0b2458" fontSize="22" fontWeight="900" letterSpacing="1">
                AL JAZEERA
              </text>
              <text x="203" y="75" textAnchor="middle" fill="#b91c1c" fontSize="10.5" fontWeight="700" letterSpacing="0.8">
                FAST · SECURE · GLOBAL CARGO
              </text>
              {/* Chassis */}
              <rect x="44" y="98" width="430" height="8" fill="#1e293b" />
              {/* Tractor Cab */}
              <path
                d="M372 34 L428 34 L466 64 L466 98 L372 98 Z"
                fill="#b91c1c"
              />
              <path d="M402 42 L426 42 L448 62 L402 62 Z" fill="#0f172a" />
              <rect x="454" y="82" width="12" height="6" rx="1" fill="#fde047" />
              {/* Spinning Wheels */}
              {[92, 134, 300, 342, 428].map((cx) => (
                <g key={cx} className="animate-cargo-wheel">
                  <circle cx={cx} cy="108" r="16" fill="#0f172a" stroke="#475569" strokeWidth="2" />
                  <circle cx={cx} cy="108" r="7" fill="#cbd5e1" />
                  <line x1={cx - 7} y1="108" x2={cx + 7} y2="108" stroke="#475569" strokeWidth="2" />
                  <line x1={cx} y1="101" x2={cx} y2="115" stroke="#475569" strokeWidth="2" />
                </g>
              ))}
            </svg>
          </div>
        </div>
      </section>

      {/* BAND 6: TRANSPORT SERVICES 4-CARD SHOWCASE */}
      <section
        id="cargo-band-services"
        aria-label="Transport Services"
        className="scroll-mt-20 border-t border-slate-200 bg-[#f8fafc] px-6 py-12 sm:px-10 lg:px-14"
      >
        <div className="mx-auto max-w-[1220px]">
          <div className="text-center">
            <h2 className="font-display text-2xl font-extrabold text-[#0b1f44] sm:text-3xl">
              {pickLang(lang, { so: 'Adeegyada ', en: 'Transport ', ar: 'خدمات ', tr: 'Taşımacılık ' })}
              <span className="text-slate-400">
                {pickLang(lang, { so: 'Gaadiidka', en: 'services', ar: 'النقل', tr: 'hizmetleri' })}
              </span>
            </h2>
            <p className="mx-auto mt-1.5 max-w-xl text-xs text-slate-500 sm:text-sm">
              {pickLang(lang, {
                so: 'Waxaan bixinnaa dhammaan noocyada shixnadaha cirka, badda, dhulka iyo kastamka.',
                en: 'Comprehensive import and export shipping modes covering air, ocean, inland trucking, and customs.',
                ar: 'خدمات شحن متكاملة تشمل الجوي والبحري والبري والتخليص الجمركي.',
                tr: 'Hava, deniz, kara ve gümrük hizmetlerini kapsayan eksiksiz lojistik çözümler.',
              })}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                id: 'svc-air',
                icon: Plane,
                title: pickLang(lang, { so: 'Xamuulka Cirka', en: 'Air Freight', ar: 'الشحن الجوي', tr: 'Hava Kargo' }),
                desc: pickLang(lang, {
                  so: 'Duulimaadyo degdeg ah 3–5 maalmood.',
                  en: 'Express 3–5 day consolidated air cargo.',
                  ar: 'شحن جوي سريع خلال ٣-٥ أيام.',
                  tr: '3–5 günde ekspres hava taşımacılığı.',
                }),
                priceUsd: 6.5,
                unitEn: 'per kg',
                unitSo: 'kiiladiiba',
                accent: 'border-t-[#b91c1c] text-[#b91c1c]',
              },
              {
                id: 'svc-sea',
                icon: Ship,
                title: pickLang(lang, { so: 'Xamuulka Badda', en: 'Sea Freight', ar: 'الشحن البحري', tr: 'Deniz Yükü' }),
                desc: pickLang(lang, {
                  so: 'Konteynar 20ft/40ft & CBM la wadaago.',
                  en: 'Shared LCL CBM & full 20ft/40ft containers.',
                  ar: 'حاويات كاملة أو جزئية CBM.',
                  tr: 'Parsiyel CBM ve tam konteyner.',
                }),
                priceUsd: 185,
                unitEn: 'per CBM',
                unitSo: 'mitir-kuyuubkiiba',
                accent: 'border-t-[#0b2458] text-[#0b2458]',
              },
              {
                id: 'svc-road',
                icon: Truck,
                title: pickLang(lang, { so: 'Xamuulka Dhulka', en: 'Road Freight', ar: 'النقل البري', tr: 'Kara Taşıma' }),
                desc: pickLang(lang, {
                  so: 'Dekedda ilaa bakhaarkaaga oo ammaan ah.',
                  en: 'Door-to-warehouse port inland trucking.',
                  ar: 'من الميناء إلى مستودعك مباشرة.',
                  tr: 'Limandan deponuza direkt teslimat.',
                }),
                priceUsd: 290,
                unitEn: 'per truck',
                unitSo: 'gaadhigiiba',
                accent: 'border-t-sky-700 text-sky-700',
              },
              {
                id: 'svc-customs',
                icon: PackageCheck,
                title: pickLang(lang, { so: 'Kastamka & Insurance', en: 'Customs & Care', ar: 'التخليص الجمركي', tr: 'Gümrük & Sigorta' }),
                desc: pickLang(lang, {
                  so: 'Dukumiintiyada dhoofinta, canshuurta & ilaalin.',
                  en: 'Documentation, duty clearance & cargo insurance.',
                  ar: 'تجهيز المستندات والتأمين والتخليص.',
                  tr: 'Evrak, gümrük ve kargo sigortası.',
                }),
                priceUsd: 120,
                unitEn: 'per shipment',
                unitSo: 'shixnaddiiba',
                accent: 'border-t-emerald-700 text-emerald-700',
              },
            ].map((svc) => {
              const Icon = svc.icon;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() =>
                    onRequestQuote(
                      makeCargoItem({
                        id: svc.id,
                        title: svc.title,
                        titleSo: svc.title,
                        subtitle: svc.desc,
                        location: 'Al Jazeera Cargo Global Network',
                        priceUsd: svc.priceUsd,
                        unitLabel: svc.unitEn,
                        unitLabelSo: svc.unitSo,
                        durationHintDays: svc.id === 'svc-sea' ? 28 : 5,
                        highlights: ['Verified Carriers', 'Customs Clearance', 'Door-to-Warehouse'],
                      })
                    )
                  }
                  className={`group flex flex-col justify-between rounded-xl border border-slate-200 border-t-4 bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${svc.accent}`}
                >
                  <div>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-base font-bold text-[#0b1f44]">
                      {svc.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{svc.desc}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="font-mono text-sm font-bold tabular-nums text-[#0b1f44]">
                      {formatCurrency(svc.priceUsd, currency)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#b91c1c] group-hover:underline">
                      {pickLang(lang, { so: 'Codso', en: 'Request', ar: 'اطلب', tr: 'Talep' })}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* BAND 7: 4-STEP LOGISTICS PROCESS TIMELINE */}
      <section
        id="cargo-band-steps"
        aria-label="How Our Cargo Process Works"
        className="scroll-mt-20 border-t border-slate-200 bg-white px-6 py-12 sm:px-10 lg:px-14"
      >
        <div className="mx-auto max-w-[1220px]">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#0b1f44]">
                {pickLang(lang, {
                  so: 'Habka Shaqada (4 Tallaabo)',
                  en: 'How It Works (4 Simple Steps)',
                  ar: 'كيف نعمل (٤ خطوات)',
                  tr: 'Nasıl Çalışır (4 Adım)',
                })}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {pickLang(lang, {
                  so: 'Laga bilaabo ururinta alaabtaada ilaa albaabka bakhaarkaaga.',
                  en: 'From supplier collection to final customs clearance and delivery.',
                  ar: 'من استلام البضائع حتى التخليص الجمركي والتسليم النهائي.',
                  tr: 'Tedarikçiden teslim almadan son gümrük ve kapı teslimatına kadar.',
                })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: 'STEP 1',
                title: pickLang(lang, { so: 'Ururinta & Ballansashada', en: 'Collection & Booking', ar: 'الاستلام والحجز', tr: 'Toplama ve Kayıt' }),
                desc: pickLang(lang, {
                  so: 'Xogta shixnaddaada soo gudbi; kooxdayadu waxay ka soo qaadeysaa warshadda ama bakhaarka.',
                  en: 'Share cargo weight/CBM and pickup address at China, Dubai, Turkey, or UK.',
                  ar: 'أرسل تفاصيل الوزن والحجم وعنوان الاستلام.',
                  tr: 'Ağırlık/CBM ve teslim alma adresini paylaşın.',
                }),
              },
              {
                step: 'STEP 2',
                title: pickLang(lang, { so: 'Kormeerka & Dhoofinta', en: 'Inspection & Export', ar: 'الفحص والتصدير', tr: 'Kontrol ve İhracat' }),
                desc: pickLang(lang, {
                  so: 'Miisaamidda, xirxirka ammaanka leh & diyaarinta dukumiintiyada dhoofinta.',
                  en: 'Consolidation, protective packing, waybill issue, and export clearance.',
                  ar: 'تجميع الشحنات والتغليف الآمن وتجهيز البوليصة.',
                  tr: 'Konsolidasyon, güvenli paketleme ve evrak işlemleri.',
                }),
              },
              {
                step: 'STEP 3',
                title: pickLang(lang, { so: 'Duulimaad / Safar Badda', en: 'Air or Sea Transit', ar: 'النقل الجوي أو البحري', tr: 'Hava veya Deniz Seyri' }),
                desc: pickLang(lang, {
                  so: 'Waxaad si toos ah ula socon kartaa duulimaadka ama konteynarkaaga ilaa dekedda.',
                  en: 'Real-time transit updates via our desk and Live Flight Radar.',
                  ar: 'تحديثات مباشرة لحالة الشحنة حتى الوصول.',
                  tr: 'Anlık takip ve canlı uçuş radarı ile güncelleme.',
                }),
              },
              {
                step: 'STEP 4',
                title: pickLang(lang, { so: 'Kastamka & Geynta', en: 'Customs & Delivery', ar: 'التخليص والتسليم', tr: 'Gümrük ve Teslimat' }),
                desc: pickLang(lang, {
                  so: 'Fududeynta kastamka Berbera/Muqdisho/Hargeysa & geynta tooska ah ee bakhaarkaaga.',
                  en: 'Fast local clearance and truck delivery straight to your warehouse door.',
                  ar: 'تخليص جمركي سريع وتوصيل مباشر إلى مستودعك.',
                  tr: 'Hızlı gümrükleme ve doğrudan deponuza teslimat.',
                }),
              },
            ].map((s) => (
              <div
                key={s.step}
                className="flex flex-col justify-between border-b-2 border-[#b91c1c] pb-5 pt-2"
              >
                <div>
                  <p className="font-mono text-[11px] font-bold tracking-wider text-[#b91c1c]">
                    {s.step}
                  </p>
                  <h3 className="mt-2 font-display text-base font-bold text-[#0b1f44]">
                    {s.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 8: DEEP NAVY CONSULTATION CLOSING BANNER */}
      <section
        aria-label="Request a Free Cargo Consultation"
        className="flex flex-col items-start justify-between gap-6 bg-gradient-to-r from-[#071a3e] via-[#0c2659] to-[#071a3e] px-6 py-10 text-white sm:px-10 lg:flex-row lg:items-center lg:px-14"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/20">
            <Headphones className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-extrabold text-white sm:text-2xl">
              {pickLang(lang, {
                so: 'Codso La-talin & Qiime Bilaash ah',
                en: 'Request a Free Consultation',
                ar: 'اطلب استشارة مجانية',
                tr: 'Ücretsiz Danışmanlık İsteyin',
              })}
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-sky-100/85 sm:text-sm">
              {pickLang(lang, {
                so: 'Kala hadal khubaradayada shixnadahaaga Import & Export — waxaan diyaar u nahay inaan ku caawinno 24/7. Telefoon: 0634474215.',
                en: 'Let’s talk about your next shipment. Our freight specialists across Somalia, Dubai, Istanbul, and China are ready to assist. Desk: 0634474215.',
                ar: 'تحدث مع خبرائنا حول شحنتك القادمة. فريقنا في الصومال ودبي وإسطنبول والصين مستعد لمساعدتك.',
                tr: 'Bir sonraki gönderiniz hakkında uzmanlarımızla görüşün. Ekibimiz size yardımcı olmaya hazır.',
              })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() =>
              onRequestQuote(
                makeCargoItem({
                  id: 'cargo-consultation',
                  title: 'Free Logistics & Customs Consultation',
                  titleSo: 'La-talin Bilaash ah oo Xamuulka & Kastamka ah',
                  subtitle: 'Dedicated Import / Export Account Specialist',
                  location: 'HGA · BBO · MGQ · DXB · IST · CAN',
                  priceUsd: 0,
                  unitLabel: 'consultation',
                  unitLabelSo: 'la-talin',
                  durationHintDays: 1,
                  highlights: ['Free Assessment', 'Multi-Route Pricing', 'Direct Phone Desk'],
                })
              )
            }
            className="inline-flex items-center gap-2 rounded-md bg-[#b91c1c] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#991b1b] whitespace-nowrap"
          >
            <span>
              {pickLang(lang, {
                so: 'Nala Soo Xidhiidh Hadda',
                en: 'Book Free Consultation',
                ar: 'تحدث معنا الآن',
                tr: 'Bizimle İletişime Geçin',
              })}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {onOpenCalculator && (
            <button
              type="button"
              onClick={onOpenCalculator}
              className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20 whitespace-nowrap"
            >
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'so' ? 'Xisaabiye' : 'Calculator'}</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
