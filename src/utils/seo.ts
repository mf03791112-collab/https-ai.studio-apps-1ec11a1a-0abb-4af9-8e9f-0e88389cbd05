import type { DivisionConfig, LanguageCode, MainSection } from '../types/agency';
import type { DomainHostingConfig } from './domainHosting';
import { buildCanonicalPageUrl } from './domainHosting';
import { LANGUAGE_OPTIONS } from './international';

export interface SeoPageDescriptor {
  title: string;
  description: string;
  canonicalUrl: string;
}

export function buildSeoDescriptor(
  section: MainSection,
  division: DivisionConfig,
  lang: LanguageCode,
  origin: string
): SeoPageDescriptor {
  const canonicalUrl = buildCanonicalPageUrl(
    origin,
    section,
    section === 'divisions' ? division.id : undefined
  );

  if (section === 'home') {
    return {
      title:
        lang === 'so'
          ? 'Al Jazeera Travel Agency — Bogga Hore | Your World. Our Destination.'
          : lang === 'ar'
          ? 'وكالة الجزيرة للسفر — الصفحة الرئيسية | عالمك وجهتنا'
          : lang === 'tr'
          ? 'Al Jazeera Travel Agency — Ana Sayfa | Dünyanız Bizim Rotamız'
          : 'Al Jazeera Travel Agency — Your World. Our Destination.',
      description:
        'Al Jazeera Travel Agency connects Somalia, Somaliland, Dubai, Jeddah, Istanbul, and 195+ global destinations with flights, hotels, Hajj & Umrah, visas, cargo, real estate, car rentals, and live flight tracking.',
      canonicalUrl,
    };
  }

  if (section === 'turkey') {
    return {
      title:
        lang === 'so'
          ? 'Turkiga All-Inclusive — Al Jazeera Travel Agency'
          : lang === 'tr'
          ? 'Türkiye Her Şey Dahil Tatiller — Al Jazeera Travel'
          : lang === 'ar'
          ? 'عطلات تركيا الشاملة — وكالة الجزيرة للسفر'
          : 'Turkey All-Inclusive Resorts — Al Jazeera Travel Agency',
      description:
        'Explore verified Antalya, Side, Alanya, and Bodrum Ultra All-Inclusive resorts with flights and airport transfers from Al Jazeera Travel Agency.',
      canonicalUrl,
    };
  }

  if (section === 'countries') {
    return {
      title:
        lang === 'so'
          ? '195+ Waddan oo Caalamka ah — Al Jazeera Travel Agency'
          : lang === 'ar'
          ? 'أكثر من 195 وجهة عالمية — وكالة الجزيرة للسفر'
          : lang === 'tr'
          ? '195+ Dünya Ülkesi — Al Jazeera Travel Agency'
          : '195+ World Countries & Routes — Al Jazeera Travel Agency',
      description:
        'Connect from Somalia and Somaliland hubs to 195+ countries worldwide with flights, visas, tourism packages, and global cargo logistics.',
      canonicalUrl,
    };
  }

  if (section === 'cards') {
    return {
      title:
        lang === 'so'
          ? 'Mastercard & Visa Card — Al Jazeera Travel Agency'
          : lang === 'ar'
          ? 'ماستركارد وفيزا — وكالة الجزيرة للسفر'
          : lang === 'tr'
          ? 'Mastercard ve Visa Kart Ödemeleri — Al Jazeera Travel'
          : 'Mastercard & Visa Card Payments — Al Jazeera Travel Agency',
      description:
        'Accept secure Visa and Mastercard payments across all 7 Al Jazeera Travel Agency divisions with isolated ledger routing and masked card references.',
      canonicalUrl,
    };
  }

  if (section === 'accounts') {
    return {
      title: '7 Independent Division Accounts — Al Jazeera Travel Agency',
      description:
        'Consolidated financial overview and isolated division ledgers across all 7 divisions of Al Jazeera Travel Agency.',
      canonicalUrl,
    };
  }

  if (section === 'marhaba') {
    return {
      title:
        lang === 'so'
          ? 'Marhaba Service: Your All-in-One Service Platform — Al Jazeera Travel Agency'
          : lang === 'ar'
          ? 'خدمة مرحبا: منصتك الشاملة للخدمات — وكالة الجزيرة للسفر'
          : lang === 'tr'
          ? 'Marhaba Hizmeti: Hepsi Bir Arada Hizmet Platformunuz — Al Jazeera Travel'
          : 'Marhaba Service: Your All-in-One Service Platform — Al Jazeera Travel Agency',
      description:
        'Airport VIP Meet & Greet, Fast-Track immigration, executive lounge access, chauffeur transfers, luggage porterage, senior assistance, and all-in-one concierge services across Hargeisa, Mogadishu, Dubai, Jeddah, Istanbul, and worldwide hubs.',
      canonicalUrl,
    };
  }

  if (section === 'radar') {
    return {
      title:
        lang === 'so'
          ? 'Radar-ka Caalamiga ah ee Diyaaradaha — Al Jazeera Travel Agency'
          : lang === 'ar'
          ? 'رادار تتبع الرحلات العالمي — وكالة الجزيرة للسفر'
          : lang === 'tr'
          ? 'Küresel Canlı Uçuş Radarı — Al Jazeera Travel Agency'
          : 'Global Live Flight Radar — Al Jazeera Travel Agency',
      description:
        'Track live flights across Somalia, Somaliland, the Gulf, Makkah/Jeddah, Turkey, Europe, and worldwide in real time with Al Jazeera Travel Agency.',
      canonicalUrl,
    };
  }

  if (section === 'advertising') {
    return {
      title:
        lang === 'so'
          ? 'Xayeysiiska & Brand — Al Jazeera Travel Agency'
          : lang === 'ar'
          ? 'الإعلانات والعلامة التجارية — وكالة الجزيرة للسفر'
          : lang === 'tr'
          ? 'Küresel Reklam ve Marka — Al Jazeera Travel Agency'
          : 'Global Travel & Tourism Advertising — Al Jazeera Travel Agency',
      description:
        'Your World. Our Destination. Connecting People. Discovering Destinations. Creating Memories. Explore official Al Jazeera Travel Agency advertising banners, services, slogans, and social campaigns.',
      canonicalUrl,
    };
  }

  if (section === 'global-setup') {
    return {
      title: 'Google SEO, Domain & Hosting Hub — Al Jazeera Travel Agency',
      description:
        'Configure international custom domain, DNS records, Google Search Console verification, XML sitemap, and global hosting for Al Jazeera Travel Agency.',
      canonicalUrl,
    };
  }

  return {
    title: `${division.nameEn} | Al Jazeera Travel Agency`,
    description: `${division.taglineEn} Book online with Al Jazeera Travel Agency across Somalia, Somaliland, Turkey, and 195+ global destinations.`,
    canonicalUrl,
  };
}

export function syncDocumentSeoAndHtmlLang(
  descriptor: SeoPageDescriptor,
  lang: LanguageCode,
  domainConfig: DomainHostingConfig
): void {
  if (typeof document === 'undefined') return;

  const langMeta = LANGUAGE_OPTIONS.find((l) => l.code === lang) ?? LANGUAGE_OPTIONS[0];
  document.documentElement.lang = langMeta.hreflang;
  document.documentElement.dir = langMeta.dir;
  document.title = descriptor.title;

  const setMeta = (selector: string, attrName: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('meta[name="description"]', 'name', 'description', descriptor.description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', descriptor.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', descriptor.description);
  setMeta('meta[property="og:url"]', 'property', 'og:url', descriptor.canonicalUrl);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', descriptor.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', descriptor.description);

  let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', descriptor.canonicalUrl);

  const token = domainConfig.googleVerificationToken.trim();
  const existingGsc = document.querySelector<HTMLMetaElement>('meta[name="google-site-verification"]');
  if (token) {
    setMeta('meta[name="google-site-verification"]', 'name', 'google-site-verification', token);
  } else if (existingGsc) {
    existingGsc.remove();
  }
}
