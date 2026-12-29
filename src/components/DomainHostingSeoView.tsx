import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Globe,
  Search,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { DIVISIONS } from '../data/divisions';
import type { LanguageCode } from '../types/agency';
import {
  buildCanonicalOrigin,
  generateDnsRecords,
  generateHostingConfigSnippet,
  generateRobotsTxt,
  generateSitemapXml,
  normalizeDomain,
  type CanonicalMode,
  type DomainHostingConfig,
  type HostingProviderId,
} from '../utils/domainHosting';
import {
  CURRENCY_LIST,
  LANGUAGE_OPTIONS,
  pickLang,
  type CurrencyCode,
} from '../utils/international';

interface DomainHostingSeoViewProps {
  lang: LanguageCode;
  config: DomainHostingConfig;
  onSaveConfig: (next: DomainHostingConfig) => void;
  onApplyLanguageAndCurrency: (lang: LanguageCode, currency: CurrencyCode) => void;
}

type ExportTab = 'sitemap' | 'robots' | 'hosting';

export const DomainHostingSeoView: React.FC<DomainHostingSeoViewProps> = ({
  lang,
  config,
  onSaveConfig,
  onApplyLanguageAndCurrency,
}) => {
  const [draft, setDraft] = useState<DomainHostingConfig>(config);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeExportTab, setActiveExportTab] = useState<ExportTab>('sitemap');

  const canonicalOrigin = useMemo(() => buildCanonicalOrigin(draft), [draft]);
  const dnsRecords = useMemo(() => generateDnsRecords(draft), [draft]);
  const robotsTxt = useMemo(() => generateRobotsTxt(draft), [draft]);
  const sitemapXml = useMemo(() => generateSitemapXml(draft, DIVISIONS), [draft]);
  const hostingSnippet = useMemo(() => generateHostingConfigSnippet(draft), [draft]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
  };

  const handleDownload = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: DomainHostingConfig = {
      ...draft,
      primaryDomain: normalizeDomain(draft.primaryDomain),
      googleVerificationToken: draft.googleVerificationToken.trim(),
      googleAnalyticsId: draft.googleAnalyticsId.trim(),
      supportEmail: draft.supportEmail.trim() || `bookings@${normalizeDomain(draft.primaryDomain)}`,
      supportPhone: draft.supportPhone.trim() || '+252 63 400 1122',
    };
    setDraft(cleaned);
    onSaveConfig(cleaned);
    onApplyLanguageAndCurrency(cleaned.defaultLanguage, cleaned.defaultCurrency);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const activeFileContent =
    activeExportTab === 'sitemap'
      ? sitemapXml
      : activeExportTab === 'robots'
      ? robotsTxt
      : hostingSnippet.content;

  const activeFileName =
    activeExportTab === 'sitemap'
      ? 'sitemap.xml'
      : activeExportTab === 'robots'
      ? 'robots.txt'
      : hostingSnippet.filename;

  const providers: Array<{ id: HostingProviderId; title: string; subtitle: string }> = [
    {
      id: 'cloudflare',
      title: 'Cloudflare Pages + Global CDN',
      subtitle: 'Free Universal SSL, 300+ edge cities (Africa, Middle East, Europe, Turkey)',
    },
    {
      id: 'vercel',
      title: 'Vercel Global Edge',
      subtitle: 'Zero-config SPA edge hosting with automatic SSL & instant rollbacks',
    },
    {
      id: 'cloud-run',
      title: 'Google Cloud Run Hosting',
      subtitle: 'Managed Google infrastructure with custom domain mapping & HTTPS',
    },
    {
      id: 'cpanel-nginx',
      title: 'Custom VPS / Nginx / cPanel',
      subtitle: 'Dedicated server or traditional web hosting with Nginx SPA rules',
    },
  ];

  return (
    <section
      aria-label="Global Domain, Hosting and Google Search Configuration"
      className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 space-y-6"
    >
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-[#0c1427] p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {pickLang(lang, {
                  so: 'Habaynta Caalamiga ah · Google Search, Domain & Hosting',
                  en: 'International Readiness · Google Search, Domain & Hosting',
                  ar: 'الإعداد العالمي · بحث Google والنطاق والاستضافة',
                  tr: 'Uluslararası Altyapı · Google Arama, Alan Adı ve Barındırma',
                })}
              </span>
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {pickLang(lang, {
                so: 'Ku Darista Google, Domain-ka & Hosting-ka Caalamiga ah',
                en: 'Google Search Indexing, Custom Domain & Global Hosting Hub',
                ar: 'فهرسة Google، النطاق الدولي وإعدادات الاستضافة',
                tr: 'Google İndeksleme, Özel Alan Adı ve Küresel Hosting Merkezi',
              })}
            </h1>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300">
              {pickLang(lang, {
                so: 'Deji domain-kaaga caalamiga ah, furaha xaqiijinta Google Search Console, diiwaannada DNS, robots.txt, iyo sitemap.xml si Al Jazeera Travel Agency uga soo muuqato Google adduunka oo dhan.',
                en: 'Configure your international domain, Google Search Console verification, DNS records, robots.txt, and multilingual XML sitemap so Al Jazeera Travel Agency indexes cleanly on Google worldwide.',
                ar: 'قم بتهيئة النطاق الدولي، رمز التحقق في Google Search Console، سجلات DNS وخريطة الموقع لظهور الوكالة عالمياً في محرك بحث Google.',
                tr: 'Al Jazeera Travel Agency’nin dünya genelinde Google’da indekslenmesi için özel alan adınızı, Google Search Console doğrulamasını, DNS kayıtlarını ve site haritasını yönetin.',
              })}
            </p>
          </div>

          <div className="rounded-xl border border-white/15 bg-slate-900/80 px-4 py-3 text-xs shrink-0">
            <p className="text-slate-400">
              {pickLang(lang, {
                so: 'Cinwaanka Rasmiga ah (Canonical)',
                en: 'Active Canonical Origin',
                ar: 'النطاق الأساسي',
                tr: 'Aktif Kanonik Alan Adı',
              })}
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-sky-300">{canonicalOrigin}</p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Configuration + Live Google Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Domain, Google & International Config Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5"
        >
          <div className="border-b border-slate-100 pb-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {pickLang(lang, {
                so: '1. Dejinta Domain-ka & Google Search',
                en: '1. Custom Domain & Google Search Settings',
                ar: '١. إعدادات النطاق المخصص وبحث Google',
                tr: '1. Alan Adı ve Google Arama Ayarları',
              })}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {pickLang(lang, {
                so: 'Isbeddelku wuxuu toos u cusboonaysiinayaa SEO-ga bogga iyo faylasha sitemap/DNS.',
                en: 'Saving updates live canonical tags, Google verification meta, DNS records, and sitemap exports.',
                ar: 'يؤدي الحفظ إلى تحديث وسوم SEO وسجلات DNS وملف خريطة الموقع فوراً.',
                tr: 'Kaydettiğinizde kanonik etiketler, Google doğrulaması, DNS kayıtları ve site haritası güncellenir.',
              })}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="primary-domain" className="block text-xs font-semibold text-slate-700">
                {pickLang(lang, {
                  so: 'Domain-ka Caalamiga ah',
                  en: 'Primary Domain',
                  ar: 'النطاق الرئيسي',
                  tr: 'Ana Alan Adı',
                })}
              </label>
              <input
                id="primary-domain"
                type="text"
                value={draft.primaryDomain}
                onChange={(e) => setDraft({ ...draft, primaryDomain: e.target.value })}
                placeholder="aljazeeratravel.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="canonical-mode" className="block text-xs font-semibold text-slate-700">
                {pickLang(lang, {
                  so: 'Qaabka Cinwaanka (Canonical)',
                  en: 'Canonical URL Format',
                  ar: 'تنسيق الرابط الأساسي',
                  tr: 'Kanonik URL Formatı',
                })}
              </label>
              <select
                id="canonical-mode"
                value={draft.canonicalMode}
                onChange={(e) => setDraft({ ...draft, canonicalMode: e.target.value as CanonicalMode })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                <option value="apex">https://{normalizeDomain(draft.primaryDomain)} (Root / Apex)</option>
                <option value="www">https://www.{normalizeDomain(draft.primaryDomain)} (WWW)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="gsc-token" className="block text-xs font-semibold text-slate-700">
                Google Search Console Verification Token
              </label>
              <input
                id="gsc-token"
                type="text"
                value={draft.googleVerificationToken}
                onChange={(e) => setDraft({ ...draft, googleVerificationToken: e.target.value })}
                placeholder="e.g. X9kL2mP... (from Search Console)"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ga4-id" className="block text-xs font-semibold text-slate-700">
                Google Analytics 4 ID (Optional)
              </label>
              <input
                id="ga4-id"
                type="text"
                value={draft.googleAnalyticsId}
                onChange={(e) => setDraft({ ...draft, googleAnalyticsId: e.target.value })}
                placeholder="G-XXXXXXXXXX"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Hosting Provider Selector */}
          <div>
            <span className="block text-xs font-semibold text-slate-700">
              {pickLang(lang, {
                so: '2. Dooro Shirkadda Hosting-ka Caalamiga ah',
                en: '2. Select Global Hosting Provider',
                ar: '٢. اختر مزود الاستضافة العالمي',
                tr: '2. Küresel Hosting Sağlayıcısı Seçin',
              })}
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {providers.map((p) => {
                const selected = draft.hostingProvider === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, hostingProvider: p.id })}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900">{p.title}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-slate-600">{p.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* International Defaults */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="default-intl-lang" className="block text-xs font-semibold text-slate-700">
                {pickLang(lang, {
                  so: 'Luuqadda Caalamiga ah ee Hore',
                  en: 'Default International Language',
                  ar: 'اللغة الافتراضية',
                  tr: 'Varsayılan Dil',
                })}
              </label>
              <select
                id="default-intl-lang"
                value={draft.defaultLanguage}
                onChange={(e) =>
                  setDraft({ ...draft, defaultLanguage: e.target.value as LanguageCode })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.short} — {l.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="default-intl-currency" className="block text-xs font-semibold text-slate-700">
                {pickLang(lang, {
                  so: 'Lacagta Bandhigga Caalamiga ah',
                  en: 'Default Display Currency',
                  ar: 'العملة الافتراضية',
                  tr: 'Varsayılan Para Birimi',
                })}
              </label>
              <select
                id="default-intl-currency"
                value={draft.defaultCurrency}
                onChange={(e) =>
                  setDraft({ ...draft, defaultCurrency: e.target.value as CurrencyCode })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="support-email" className="block text-xs font-semibold text-slate-700">
                {pickLang(lang, {
                  so: 'Iimaylka Caalamiga ah',
                  en: 'International Booking Email',
                  ar: 'البريد الدولي للحجوزات',
                  tr: 'Uluslararası Rezervasyon E-postası',
                })}
              </label>
              <input
                id="support-email"
                type="email"
                value={draft.supportEmail}
                onChange={(e) => setDraft({ ...draft, supportEmail: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="support-phone" className="block text-xs font-semibold text-slate-700">
                {pickLang(lang, {
                  so: 'Khadka WhatsApp / Caalamiga',
                  en: 'Global Hotline / WhatsApp',
                  ar: 'رقم الهاتف / واتساب العالمي',
                  tr: 'Küresel Destek Hattı',
                })}
              </label>
              <input
                id="support-phone"
                type="text"
                value={draft.supportPhone}
                onChange={(e) => setDraft({ ...draft, supportPhone: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {pickLang(lang, {
                  so: 'Kaydi & Cusboonaysii SEO + Domain',
                  en: 'Save Domain & Apply Google SEO',
                  ar: 'حفظ وتطبيق إعدادات النطاق وGoogle',
                  tr: 'Alan Adını Kaydet ve SEO’yu Uygula',
                })}
              </span>
            </button>

            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>
                  {pickLang(lang, {
                    so: 'Waa la kaydiyay!',
                    en: 'Saved & applied to <head> metadata',
                    ar: 'تم الحفظ والتطبيق بنجاح',
                    tr: 'Kaydedildi ve uygulandı',
                  })}
                </span>
              </span>
            )}
          </div>
        </form>

        {/* Right: Google Search Preview & DNS Table */}
        <div className="lg:col-span-6 space-y-6">
          {/* Google Search Snippet Preview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-sky-700" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  {pickLang(lang, {
                    so: 'Muuqaalka Google Search (Live Preview)',
                    en: 'Google Search Result Preview',
                    ar: 'معاينة نتيجة البحث في Google',
                    tr: 'Google Arama Sonucu Önizlemesi',
                  })}
                </h2>
              </div>
              <a
                href="https://search.google.com/search-console/welcome"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900"
              >
                <span>Search Console</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0c1427] font-display text-[9px] font-bold text-white">
                  AJ
                </span>
                <div>
                  <p className="font-medium text-slate-800">Al Jazeera Travel Agency</p>
                  <p className="font-mono text-[11px] text-slate-500">{canonicalOrigin}</p>
                </div>
              </div>
              <p className="pt-1 text-base font-semibold text-[#1a0dab]">
                Al Jazeera Travel Agency | Global Travel, Hajj &amp; Cargo
              </p>
              <p className="text-xs leading-relaxed text-slate-700">
                Book Hajj &amp; Umrah, Turkey All-Inclusive resorts, global flights, visas, cargo,
                hotels, rentals &amp; VIP transfers across Somalia, Somaliland &amp; 195+ countries.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-[#1a0dab] sm:grid-cols-4">
                <span className="truncate font-medium">Hajj &amp; Umrah</span>
                <span className="truncate font-medium">Turkey All-Inclusive</span>
                <span className="truncate font-medium">195+ World Countries</span>
                <span className="truncate font-medium">Air &amp; Sea Cargo</span>
              </div>
            </div>
          </div>

          {/* DNS Records Table */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  {pickLang(lang, {
                    so: 'Diiwaannada DNS ee Domain-kaaga',
                    en: 'Required Domain DNS Records',
                    ar: 'سجلات DNS المطلوبة للنطاق',
                    tr: 'Gerekli Alan Adı DNS Kayıtları',
                  })}
                </h2>
              </div>
              <span className="font-mono text-[11px] text-slate-500">
                {normalizeDomain(draft.primaryDomain)}
              </span>
            </div>

            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Type</th>
                    <th className="py-2 pr-3 font-semibold">Host</th>
                    <th className="py-2 pr-3 font-semibold">Value / Target</th>
                    <th className="py-2 text-right font-semibold">Copy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dnsRecords.map((rec, idx) => {
                    const key = `dns-${idx}`;
                    return (
                      <tr key={key} className="align-top">
                        <td className="py-2.5 pr-3">
                          <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-800">
                            {rec.type}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[11px] font-semibold text-slate-700">
                          {rec.host}
                        </td>
                        <td className="py-2.5 pr-3">
                          <p className="break-all font-mono text-[11px] text-slate-900">{rec.value}</p>
                          <p className="mt-0.5 text-[11px] text-slate-500">{rec.purpose}</p>
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleCopy(key, rec.value)}
                            aria-label={`Copy ${rec.type} value`}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                          >
                            {copiedKey === key ? (
                              <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                            ) : (
                              <Copy className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>{copiedKey === key ? 'Copied' : 'Copy'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom: Live Generated Sitemap.xml, Robots.txt, and Hosting Configuration */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <FileCode2 className="h-4 w-4 text-sky-700" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                {pickLang(lang, {
                  so: 'Faylasha Google Indexing & Hosting-ka (Diyaar u ah Soo-dejinta)',
                  en: 'Generated Google Indexing & Hosting Files',
                  ar: 'ملفات الفهرسة لـ Google وإعدادات الاستضافة الجاهزة',
                  tr: 'Oluşturulan Google İndeksleme ve Hosting Dosyaları',
                })}
              </h2>
              <p className="text-xs text-slate-500">
                {pickLang(lang, {
                  so: 'Ku dar faylashan root-ka hosting-kaaga ama u gudbi sitemap.xml Google Search Console.',
                  en: 'Deploy these files with your hosting provider and submit sitemap.xml in Google Search Console.',
                  ar: 'ارفع هذه الملفات إلى الاستضافة وأرسل sitemap.xml إلى Google Search Console.',
                  tr: 'Bu dosyaları hosting sunucunuza yükleyin ve sitemap.xml’i Google Search Console’a gönderin.',
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy('export-file', activeFileContent)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copiedKey === 'export-file' ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copiedKey === 'export-file' ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleDownload(
                  activeFileName.split('/').pop() || activeFileName,
                  activeFileContent,
                  activeExportTab === 'sitemap' ? 'application/xml' : 'text/plain'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0c1427] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download {activeFileName.split('/').pop()}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              { id: 'sitemap', label: 'sitemap.xml (Google Sitemap)' },
              { id: 'robots', label: 'robots.txt (Googlebot)' },
              { id: 'hosting', label: `${hostingSnippet.filename} (Hosting Config)` },
            ] as Array<{ id: ExportTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveExportTab(tab.id)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                activeExportTab === tab.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <pre className="mt-4 max-h-80 overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-[11px] leading-relaxed text-slate-100">
          <code>{activeFileContent}</code>
        </pre>
      </div>
    </section>
  );
};
