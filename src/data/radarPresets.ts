import type { AirlinePartnerId } from './airlines';

export interface LiveAircraft {
  hex: string;
  flight: string;
  reg: string;
  type: string;
  desc: string;
  lat: number;
  lon: number;
  altFt: number;
  gsKts: number;
  trackDeg: number;
  baroRate: number;
  squawk: string;
  seenSec: number;
}

export interface AirportHubPin {
  code: string;
  city: string;
  lat: number;
  lon: number;
  isHomeHub?: boolean;
}

export interface RadarRegionPreset {
  id: string;
  labelEn: string;
  labelSo: string;
  labelAr: string;
  labelTr: string;
  flagCode: string;
  lat: number;
  lon: number;
  zoom: number;
  distNm: number;
  isGlobal?: boolean;
  airports: string;
  accentClass: string;
}

export interface FlightCorridor {
  id: string;
  fromCode: string;
  toCode: string;
  fromCity: string;
  toCity: string;
  fromCoords: [number, number];
  toCoords: [number, number];
  airlines: string;
  durationHint: string;
  typicalPriceUsd: number;
  regionPresetId: string;
  focusLat: number;
  focusLon: number;
  focusZoom: number;
  colorHex: string;
  accentBorder: string;
  badgeClass: string;
}

export interface PartnerAirlineMatch {
  id: AirlinePartnerId;
  name: string;
  iata: string;
  colorHex: string;
}

export const AIRLINE_ICAO_MAP: Record<string, PartnerAirlineMatch> = {
  QTR: { id: 'qatar-airways', name: 'Qatar Airways', iata: 'QR', colorHex: '#5C0632' },
  MSR: { id: 'egyptair', name: 'EGYPTAIR', iata: 'MS', colorHex: '#002D72' },
  ETH: { id: 'ethiopian', name: 'Ethiopian Airlines', iata: 'ET', colorHex: '#078930' },
  UAE: { id: 'emirates', name: 'Emirates', iata: 'EK', colorHex: '#D71921' },
  THY: { id: 'turkish-airlines', name: 'Turkish Airlines', iata: 'TK', colorHex: '#C70A0C' },
  KQA: { id: 'kenya-airways', name: 'Kenya Airways', iata: 'KQ', colorHex: '#C8102E' },
  FDB: { id: 'flydubai', name: 'flydubai', iata: 'FZ', colorHex: '#F15A22' },
  ABY: { id: 'air-arabia', name: 'Air Arabia', iata: 'G9', colorHex: '#E40046' },
  TRQ: { id: 'tarco-air', name: 'TARCO AIR', iata: '3T', colorHex: '#164194' },
  SVA: { id: 'saudia', name: 'Saudia', iata: 'SV', colorHex: '#006C35' },
  ETD: { id: 'etihad', name: 'Etihad Airways', iata: 'EY', colorHex: '#BD8B13' },
  OMA: { id: 'oman-air', name: 'Oman Air', iata: 'WY', colorHex: '#00629B' },
  KAC: { id: 'kuwait-airways', name: 'Kuwait Airways', iata: 'KU', colorHex: '#003087' },
  JZR: { id: 'jazeera-airways', name: 'Jazeera Airways', iata: 'J9', colorHex: '#0072CE' },
  DAO: { id: 'daallo', name: 'Daallo Airlines', iata: 'D3', colorHex: '#0284C7' },
  JUB: { id: 'jubba', name: 'Jubba Airways', iata: '3J', colorHex: '#0F766E' },
  DJB: { id: 'air-djibouti', name: 'Air Djibouti', iata: 'DJ', colorHex: '#1D4ED8' },
  OMS: { id: 'salamair', name: 'SalamAir', iata: 'OV', colorHex: '#009A93' },
};

export function identifyPartnerAirline(callsign: string): PartnerAirlineMatch | null {
  const clean = callsign.trim().toUpperCase();
  if (clean.length < 3) return null;
  const prefix = clean.slice(0, 3);
  return AIRLINE_ICAO_MAP[prefix] ?? null;
}

export function getAltitudeColor(altFt: number): string {
  if (altFt <= 1500) return '#94a3b8'; // Ground / Taxi / Final
  if (altFt < 12000) return '#34d399'; // Emerald — Climb / Approach
  if (altFt < 26000) return '#22d3ee'; // Cyan — Mid Altitude
  if (altFt < 36000) return '#fbbf24'; // Amber — Cruise
  return '#fb7185';                    // Rose — High Cruise FL360+
}

export const AIRPORT_HUBS: AirportHubPin[] = [
  { code: 'HGA', city: 'Hargeisa', lat: 9.518, lon: 44.088, isHomeHub: true },
  { code: 'MGQ', city: 'Mogadishu', lat: 2.014, lon: 45.304, isHomeHub: true },
  { code: 'BBO', city: 'Berbera', lat: 10.389, lon: 44.941, isHomeHub: true },
  { code: 'BSA', city: 'Bosaso', lat: 11.275, lon: 49.15, isHomeHub: true },
  { code: 'ADD', city: 'Addis Ababa', lat: 8.977, lon: 38.799 },
  { code: 'JIB', city: 'Djibouti', lat: 11.547, lon: 43.159 },
  { code: 'NBO', city: 'Nairobi', lat: -1.319, lon: 36.927 },
  { code: 'DXB', city: 'Dubai', lat: 25.253, lon: 55.365 },
  { code: 'DOH', city: 'Doha', lat: 25.273, lon: 51.608 },
  { code: 'AUH', city: 'Abu Dhabi', lat: 24.433, lon: 54.651 },
  { code: 'SHJ', city: 'Sharjah', lat: 25.328, lon: 55.517 },
  { code: 'MCT', city: 'Muscat', lat: 23.593, lon: 58.284 },
  { code: 'KWI', city: 'Kuwait City', lat: 29.226, lon: 47.968 },
  { code: 'JED', city: 'Jeddah', lat: 21.679, lon: 39.156 },
  { code: 'MED', city: 'Madinah', lat: 24.553, lon: 39.705 },
  { code: 'RUH', city: 'Riyadh', lat: 24.957, lon: 46.698 },
  { code: 'CAI', city: 'Cairo', lat: 30.121, lon: 31.405 },
  { code: 'IST', city: 'Istanbul', lat: 41.275, lon: 28.751 },
  { code: 'AYT', city: 'Antalya', lat: 36.898, lon: 30.8 },
  { code: 'LHR', city: 'London Heathrow', lat: 51.47, lon: -0.454 },
  { code: 'FRA', city: 'Frankfurt', lat: 50.037, lon: 8.562 },
];

export const RADAR_REGION_PRESETS: RadarRegionPreset[] = [
  {
    id: 'global',
    labelEn: 'Global World',
    labelSo: 'Caalamka oo Dhan',
    labelAr: 'العالم كله',
    labelTr: 'Tüm Dünya',
    flagCode: 'un',
    lat: 28.0,
    lon: 32.0,
    zoom: 4,
    distNm: 250,
    isGlobal: true,
    airports: 'Global Hubs · Dubai · Jeddah · Istanbul · Horn · Europe',
    accentClass: 'bg-amber-500/20 text-amber-300 ring-amber-400/40',
  },
  {
    id: 'gulf-dubai',
    labelEn: 'Dubai & Gulf Hubs',
    labelSo: 'Dubai & Khaliijka',
    labelAr: 'دبي والخليج',
    labelTr: 'Dubai ve Körfez',
    flagCode: 'ae',
    lat: 25.1,
    lon: 54.0,
    zoom: 7,
    distNm: 250,
    airports: 'DXB · DOH · AUH · SHJ · MCT',
    accentClass: 'bg-sky-500/20 text-sky-300 ring-sky-400/40',
  },
  {
    id: 'makkah-jeddah',
    labelEn: 'Hajj & Umrah Sky',
    labelSo: 'Hawada Xajka & Cumrada',
    labelAr: 'أجواء الحج والعمرة',
    labelTr: 'Hac ve Umre Hava Sahası',
    flagCode: 'sa',
    lat: 22.0,
    lon: 39.5,
    zoom: 6,
    distNm: 250,
    airports: 'JED · MED · Red Sea Airspace',
    accentClass: 'bg-teal-500/20 text-teal-300 ring-teal-400/40',
  },
  {
    id: 'turkey-hub',
    labelEn: 'Istanbul & Turkey',
    labelSo: 'Istanbul & Turkiga',
    labelAr: 'إسطنبول وتركيا',
    labelTr: 'İstanbul ve Türkiye',
    flagCode: 'tr',
    lat: 40.6,
    lon: 29.0,
    zoom: 6,
    distNm: 250,
    airports: 'IST · SAW · AYT · ESB',
    accentClass: 'bg-rose-500/20 text-rose-300 ring-rose-400/40',
  },
  {
    id: 'horn-africa',
    labelEn: 'Somalia & Horn',
    labelSo: 'Soomaaliya & Geeska',
    labelAr: 'الصومال والقرن الأفريقي',
    labelTr: 'Somali ve Afrika Boynuzu',
    flagCode: 'so',
    lat: 8.5,
    lon: 43.0,
    zoom: 5,
    distNm: 250,
    airports: 'HGA · MGQ · BBO · BSA · ADD · JIB',
    accentClass: 'bg-emerald-500/20 text-emerald-300 ring-emerald-400/40',
  },
  {
    id: 'europe',
    labelEn: 'Europe & UK',
    labelSo: 'Yurub & UK',
    labelAr: 'أوروبا وبريطانيا',
    labelTr: 'Avrupa ve İngiltere',
    flagCode: 'gb',
    lat: 51.4,
    lon: 0.2,
    zoom: 6,
    distNm: 250,
    airports: 'LHR · LGW · AMS · CDG · FRA',
    accentClass: 'bg-indigo-500/20 text-indigo-300 ring-indigo-400/40',
  },
];

export const FEATURED_FLIGHT_CORRIDORS: FlightCorridor[] = [
  {
    id: 'hga-dxb',
    fromCode: 'HGA',
    toCode: 'DXB',
    fromCity: 'Hargeisa',
    toCity: 'Dubai',
    fromCoords: [9.518, 44.088],
    toCoords: [25.253, 55.365],
    airlines: 'flydubai · Daallo · Air Arabia',
    durationHint: '3h 35m',
    typicalPriceUsd: 390,
    regionPresetId: 'gulf-dubai',
    focusLat: 25.1,
    focusLon: 54.0,
    focusZoom: 6,
    colorHex: '#f97316',
    accentBorder: 'border-orange-400/40 hover:border-orange-400',
    badgeClass: 'bg-orange-500/20 text-orange-300',
  },
  {
    id: 'mgq-ist',
    fromCode: 'MGQ',
    toCode: 'IST',
    fromCity: 'Mogadishu',
    toCity: 'Istanbul',
    fromCoords: [2.014, 45.304],
    toCoords: [41.275, 28.751],
    airlines: 'Turkish Airlines (Direct)',
    durationHint: '6h 45m',
    typicalPriceUsd: 680,
    regionPresetId: 'turkey-hub',
    focusLat: 40.6,
    focusLon: 29.0,
    focusZoom: 5,
    colorHex: '#fb7185',
    accentBorder: 'border-rose-400/40 hover:border-rose-400',
    badgeClass: 'bg-rose-500/20 text-rose-300',
  },
  {
    id: 'hga-jed',
    fromCode: 'HGA',
    toCode: 'JED',
    fromCity: 'Hargeisa',
    toCity: 'Jeddah (Umrah)',
    fromCoords: [9.518, 44.088],
    toCoords: [21.679, 39.156],
    airlines: 'Saudia · Daallo · Jubba',
    durationHint: '2h 40m',
    typicalPriceUsd: 420,
    regionPresetId: 'makkah-jeddah',
    focusLat: 22.0,
    focusLon: 39.5,
    focusZoom: 6,
    colorHex: '#34d399',
    accentBorder: 'border-emerald-400/40 hover:border-emerald-400',
    badgeClass: 'bg-emerald-500/20 text-emerald-300',
  },
  {
    id: 'mgq-doh',
    fromCode: 'MGQ',
    toCode: 'DOH',
    fromCity: 'Mogadishu',
    toCity: 'Doha',
    fromCoords: [2.014, 45.304],
    toCoords: [25.273, 51.608],
    airlines: 'Qatar Airways · Ethiopian',
    durationHint: '4h 10m',
    typicalPriceUsd: 540,
    regionPresetId: 'gulf-dubai',
    focusLat: 25.1,
    focusLon: 52.0,
    focusZoom: 6,
    colorHex: '#f472b6',
    accentBorder: 'border-pink-400/40 hover:border-pink-400',
    badgeClass: 'bg-pink-500/20 text-pink-300',
  },
  {
    id: 'hga-add',
    fromCode: 'HGA',
    toCode: 'ADD',
    fromCity: 'Hargeisa',
    toCity: 'Addis Ababa',
    fromCoords: [9.518, 44.088],
    toCoords: [8.977, 38.799],
    airlines: 'Ethiopian Airlines (Daily)',
    durationHint: '1h 25m',
    typicalPriceUsd: 245,
    regionPresetId: 'horn-africa',
    focusLat: 8.8,
    focusLon: 41.5,
    focusZoom: 6,
    colorHex: '#fbbf24',
    accentBorder: 'border-amber-400/40 hover:border-amber-400',
    badgeClass: 'bg-amber-500/20 text-amber-300',
  },
  {
    id: 'mgq-nbo',
    fromCode: 'MGQ',
    toCode: 'NBO',
    fromCity: 'Mogadishu',
    toCity: 'Nairobi',
    fromCoords: [2.014, 45.304],
    toCoords: [-1.319, 36.927],
    airlines: 'Kenya Airways · Jubba',
    durationHint: '2h 00m',
    typicalPriceUsd: 310,
    regionPresetId: 'horn-africa',
    focusLat: 1.5,
    focusLon: 41.0,
    focusZoom: 5,
    colorHex: '#38bdf8',
    accentBorder: 'border-sky-400/40 hover:border-sky-400',
    badgeClass: 'bg-sky-500/20 text-sky-300',
  },
];

export function buildExternalRadarUrl(lat: number, lon: number, zoom: number): string {
  return `https://www.flightradar24.com/${lat.toFixed(2)},${lon.toFixed(2)}/${Math.max(2, Math.min(10, zoom))}`;
}
