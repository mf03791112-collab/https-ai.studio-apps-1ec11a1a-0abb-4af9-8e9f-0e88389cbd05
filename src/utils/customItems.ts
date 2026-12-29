import type {
  BoardBasis,
  DivisionCatalogItem,
  DivisionId,
  TurkeyResort,
  WorldCountry,
} from '../types/agency';

export type CustomCatalogByDivision = Partial<Record<DivisionId, DivisionCatalogItem[]>>;

export interface CustomCollectionsState {
  catalogByDivision: CustomCatalogByDivision;
  countries: WorldCountry[];
  turkeyResorts: TurkeyResort[];
}

export const EMPTY_CUSTOM_COLLECTIONS: CustomCollectionsState = {
  catalogByDivision: {},
  countries: [],
  turkeyResorts: [],
};

/**
 * Allows only safe http/https URLs or root-relative local asset paths.
 */
export function sanitizeImageUrl(raw: string | undefined): string | undefined {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/')) {
    return trimmed.startsWith('//') ? undefined : trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function parseHighlightsList(raw: string): string[] {
  return raw
    .split(/[,\n]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .slice(0, 8);
}

export interface CustomCatalogItemInput {
  title: string;
  subtitle: string;
  location: string;
  city?: string;
  priceUsd: number;
  unitLabel: string;
  durationHintDays: number;
  highlightsRaw: string;
  imageUrl?: string;
}

export function validateCustomCatalogItem(input: CustomCatalogItemInput): string | null {
  if (!input.title.trim() || input.title.trim().length < 2) {
    return 'Fadlan geli magaca adeegga ama sheyga / Please enter the item title.';
  }
  if (!input.location.trim()) {
    return 'Fadlan geli goobta ama magaalada / Please enter the location or city.';
  }
  if (!Number.isFinite(input.priceUsd) || input.priceUsd <= 0) {
    return 'Qiimuhu waa inuu ka badnaadaa $0 / Price must be greater than $0.';
  }
  if (!Number.isFinite(input.durationHintDays) || input.durationHintDays < 1) {
    return 'Mudada waa inay ugu yaraan tahay 1 maalin / Duration must be at least 1 day.';
  }
  if (input.imageUrl && input.imageUrl.trim() && !sanitizeImageUrl(input.imageUrl)) {
    return 'Link-ga sawirku ma saxna (isticmaal https://...) / Invalid image URL.';
  }
  return null;
}

export function buildCustomCatalogItem(
  divisionId: DivisionId,
  input: CustomCatalogItemInput,
  idOverride?: string
): DivisionCatalogItem {
  const title = input.title.trim();
  const location = input.location.trim();
  const city = input.city?.trim() || location.split(/[,·→]/)[0]?.trim() || location;
  const unit = input.unitLabel.trim() || 'qofkiiba';
  const highlights = parseHighlightsList(input.highlightsRaw);
  const safeImage = sanitizeImageUrl(input.imageUrl);

  return {
    id: idOverride ?? `custom-${divisionId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    titleSo: title,
    subtitle: input.subtitle.trim() || `${location} · ${title}`,
    location,
    city,
    priceUsd: Math.round(input.priceUsd * 100) / 100,
    unitLabel: unit,
    unitLabelSo: unit,
    durationHintDays: Math.max(1, Math.round(input.durationHintDays)),
    highlights: highlights.length > 0 ? highlights : ['24/7 Agency Support', location],
    ...(safeImage ? { imageUrl: safeImage } : {}),
    isCustom: true,
  };
}

export function mergeDivisionCatalog(
  baseCatalog: DivisionCatalogItem[],
  customItems: DivisionCatalogItem[] | undefined
): DivisionCatalogItem[] {
  if (!customItems || customItems.length === 0) return baseCatalog;
  const customIds = new Set(customItems.map((i) => i.id));
  return [...customItems, ...baseCatalog.filter((i) => !customIds.has(i.id))];
}

export interface CustomCountryInput {
  code: string;
  name: string;
  continent: WorldCountry['continent'];
  featuredHub?: string;
  visaSummary: string;
  flightTimeFromHga: string;
}

export function validateCustomCountry(
  input: CustomCountryInput,
  existingCountries: WorldCountry[]
): string | null {
  const code = input.code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) {
    return 'Koodhka ISO waa inuu noqdaa 2 xaraf (tusaale: SE, JP, SO) / ISO code must be 2 letters.';
  }
  if (!input.name.trim() || input.name.trim().length < 2) {
    return 'Fadlan geli magaca waddanka / Please enter the country name.';
  }
  if (existingCountries.some((c) => c.code.toUpperCase() === code)) {
    return `Waddan leh koodhka "${code}" horay ayuu ugu jiraa liiska / Country code "${code}" already exists.`;
  }
  if (!input.visaSummary.trim()) {
    return 'Fadlan geli macluumaadka fiisaha / Please enter a visa summary.';
  }
  if (!input.flightTimeFromHga.trim()) {
    return 'Fadlan geli saacadaha duulimaadka HGA / Please enter flight time from HGA.';
  }
  return null;
}

export function buildCustomCountry(input: CustomCountryInput): WorldCountry {
  const hub = input.featuredHub?.trim();
  return {
    code: input.code.trim().toUpperCase(),
    name: input.name.trim(),
    continent: input.continent,
    ...(hub ? { featuredHub: hub } : {}),
    visaSummary: input.visaSummary.trim(),
    flightTimeFromHga: input.flightTimeFromHga.trim(),
    isCustom: true,
  };
}

export function mergeCountriesList(
  baseCountries: WorldCountry[],
  customCountries: WorldCountry[] | undefined
): WorldCountry[] {
  if (!customCountries || customCountries.length === 0) return baseCountries;
  const customCodes = new Set(customCountries.map((c) => c.code.toUpperCase()));
  return [...customCountries, ...baseCountries.filter((c) => !customCodes.has(c.code.toUpperCase()))];
}

export interface CustomTurkeyResortInput {
  name: string;
  region: TurkeyResort['region'];
  subRegion: string;
  stars: 3 | 4 | 5;
  boardBasis: BoardBasis;
  durationNights: number;
  pricePerPersonUsd: number;
  distanceToBeachMeters: number;
  departureHub: string;
  facilitiesRaw: string;
  summary: string;
  imageUrl?: string;
}

export function validateCustomTurkeyResort(input: CustomTurkeyResortInput): string | null {
  if (!input.name.trim() || input.name.trim().length < 2) {
    return 'Fadlan geli magaca huteelka ama resort-ka / Please enter the resort name.';
  }
  if (!input.subRegion.trim()) {
    return 'Fadlan geli magaalada (tusaale: Antalya, Side, Bodrum) / Please enter the city or area.';
  }
  if (!Number.isFinite(input.pricePerPersonUsd) || input.pricePerPersonUsd <= 0) {
    return 'Qiimuhu waa inuu ka badnaadaa $0 / Price must be greater than $0.';
  }
  if (!Number.isFinite(input.durationNights) || input.durationNights < 1) {
    return 'Tirada habeenadu waa inay ugu yaraan tahay 1 / Nights must be at least 1.';
  }
  if (input.imageUrl && input.imageUrl.trim() && !sanitizeImageUrl(input.imageUrl)) {
    return 'Link-ga sawirku ma saxna (isticmaal https://...) / Invalid image URL.';
  }
  return null;
}

export function buildCustomTurkeyResort(
  input: CustomTurkeyResortInput,
  fallbackImageUrl: string,
  idOverride?: string
): TurkeyResort {
  const price = Math.round(input.pricePerPersonUsd);
  const facilities = parseHighlightsList(input.facilitiesRaw);
  const safeImage = sanitizeImageUrl(input.imageUrl) ?? fallbackImageUrl;
  return {
    id: idOverride ?? `custom-tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: input.name.trim(),
    region: input.region,
    subRegion: input.subRegion.trim(),
    stars: input.stars,
    guestScore: 8.8,
    reviewCount: 1,
    boardBasis: input.boardBasis,
    durationNights: Math.max(1, Math.round(input.durationNights)),
    pricePerPersonUsd: price,
    originalPriceUsd: Math.round(price * 1.15),
    distanceToBeachMeters: Math.max(0, Math.round(input.distanceToBeachMeters || 0)),
    departureHub: input.departureHub.trim() || 'Hargeisa · Mogadishu · Istanbul',
    facilities: facilities.length > 0 ? facilities : ['Halal Dining', 'Airport Transfer', 'Pool'],
    highlightTag: 'New Partner',
    summary: input.summary.trim() || `${input.boardBasis} stay in ${input.subRegion.trim()}, ${input.region}.`,
    imageUrl: safeImage,
    isCustom: true,
  };
}

export function mergeTurkeyResorts(
  baseResorts: TurkeyResort[],
  customResorts: TurkeyResort[] | undefined
): TurkeyResort[] {
  if (!customResorts || customResorts.length === 0) return baseResorts;
  const customIds = new Set(customResorts.map((r) => r.id));
  return [...customResorts, ...baseResorts.filter((r) => !customIds.has(r.id))];
}
