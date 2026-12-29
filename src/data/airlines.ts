export type AirlinePartnerId =
  | 'qatar-airways'
  | 'egyptair'
  | 'ethiopian'
  | 'emirates'
  | 'turkish-airlines'
  | 'kenya-airways'
  | 'flydubai'
  | 'air-arabia'
  | 'tarco-air'
  | 'saudia'
  | 'etihad'
  | 'oman-air'
  | 'kuwait-airways'
  | 'jazeera-airways'
  | 'daallo'
  | 'jubba'
  | 'air-djibouti'
  | 'salamair';

export interface AirlinePartner {
  id: AirlinePartnerId;
  name: string;
  code: string;
  hub: string;
  region: 'Gulf & Middle East' | 'East Africa & Horn' | 'Global Connector';
  row: 1 | 2;
  accentHex: string;
  badgeClass: string;
  routesNoteEn: string;
  routesNoteSo: string;
  featuredFromReference: boolean;
}

export const AIRLINE_PARTNERS: AirlinePartner[] = [
  // ROW 1 — Primary International Airlines (starts with the exact 5 top-row brands from reference)
  {
    id: 'qatar-airways',
    name: 'Qatar Airways',
    code: 'QR',
    hub: 'Doha (DOH)',
    region: 'Gulf & Middle East',
    row: 1,
    accentHex: '#5C0632',
    badgeClass: 'bg-[#5C0632]/10 text-[#5C0632] ring-[#5C0632]/20',
    routesNoteEn: 'MGQ / HGA / JIB → Doha → Worldwide',
    routesNoteSo: 'MGQ / HGA / JIB → Doha → Caalamka oo dhan',
    featuredFromReference: true,
  },
  {
    id: 'egyptair',
    name: 'EGYPTAIR',
    code: 'MS',
    hub: 'Cairo (CAI)',
    region: 'Global Connector',
    row: 1,
    accentHex: '#002D72',
    badgeClass: 'bg-[#002D72]/10 text-[#002D72] ring-[#002D72]/20',
    routesNoteEn: 'Horn of Africa → Cairo → Europe & Middle East',
    routesNoteSo: 'Geeska Afrika → Qaahira → Yurub & Bariga Dhexe',
    featuredFromReference: true,
  },
  {
    id: 'ethiopian',
    name: 'Ethiopian Airlines',
    code: 'ET',
    hub: 'Addis Ababa (ADD)',
    region: 'East Africa & Horn',
    row: 1,
    accentHex: '#078930',
    badgeClass: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    routesNoteEn: 'Daily HGA · MGQ · Burao/BBO → Addis → 130+ Global',
    routesNoteSo: 'Duulimaad maalinle HGA · MGQ → Addis → 130+ Dal',
    featuredFromReference: true,
  },
  {
    id: 'emirates',
    name: 'Emirates',
    code: 'EK',
    hub: 'Dubai (DXB)',
    region: 'Gulf & Middle East',
    row: 1,
    accentHex: '#D71921',
    badgeClass: 'bg-red-50 text-[#D71921] ring-red-200',
    routesNoteEn: 'Dubai Hub → Asia, Europe, UK & Americas',
    routesNoteSo: 'Xarunta Dubai → Aasiya, Yurub, UK & Ameerika',
    featuredFromReference: true,
  },
  {
    id: 'turkish-airlines',
    name: 'Turkish Airlines',
    code: 'TK',
    hub: 'Istanbul (IST)',
    region: 'Global Connector',
    row: 1,
    accentHex: '#C70A0C',
    badgeClass: 'bg-rose-50 text-[#C70A0C] ring-rose-200',
    routesNoteEn: 'Direct Mogadishu → Istanbul → 340+ Destinations',
    routesNoteSo: 'Toos MGQ → Istanbul → 340+ Waddan & Caalamka',
    featuredFromReference: true,
  },
  {
    id: 'etihad',
    name: 'Etihad Airways',
    code: 'EY',
    hub: 'Abu Dhabi (AUH)',
    region: 'Gulf & Middle East',
    row: 1,
    accentHex: '#BD8B13',
    badgeClass: 'bg-amber-50 text-amber-800 ring-amber-200',
    routesNoteEn: 'Abu Dhabi → Europe, India, Asia & Australia',
    routesNoteSo: 'Abu Dhabi → Yurub, Hindiya, Aasiya & Australia',
    featuredFromReference: false,
  },
  {
    id: 'oman-air',
    name: 'Oman Air',
    code: 'WY',
    hub: 'Muscat (MCT)',
    region: 'Gulf & Middle East',
    row: 1,
    accentHex: '#00629B',
    badgeClass: 'bg-sky-50 text-sky-800 ring-sky-200',
    routesNoteEn: 'Muscat Connections → Gulf & Far East',
    routesNoteSo: 'Isku-xirka Muscat → Khaliijka & Bariga Fog',
    featuredFromReference: false,
  },
  {
    id: 'kuwait-airways',
    name: 'Kuwait Airways',
    code: 'KU',
    hub: 'Kuwait City (KWI)',
    region: 'Gulf & Middle East',
    row: 1,
    accentHex: '#003087',
    badgeClass: 'bg-blue-50 text-blue-900 ring-blue-200',
    routesNoteEn: 'Kuwait Hub → Middle East, Europe & Asia',
    routesNoteSo: 'Xarunta Kuwait → Bariga Dhexe, Yurub & Aasiya',
    featuredFromReference: false,
  },
  {
    id: 'jazeera-airways',
    name: 'Jazeera Airways',
    code: 'J9',
    hub: 'Kuwait City (KWI)',
    region: 'Gulf & Middle East',
    row: 1,
    accentHex: '#0072CE',
    badgeClass: 'bg-sky-50 text-sky-700 ring-sky-200',
    routesNoteEn: 'Value Gulf & Pilgrimage Connections',
    routesNoteSo: 'Duulimaadyo jaban oo Khaliijka & Xajka/Cumrada',
    featuredFromReference: false,
  },

  // ROW 2 — Regional, Gulf & East Africa Airlines (starts with the exact 5 bottom-row brands from reference)
  {
    id: 'kenya-airways',
    name: 'Kenya Airways',
    code: 'KQ',
    hub: 'Nairobi (NBO)',
    region: 'East Africa & Horn',
    row: 2,
    accentHex: '#C8102E',
    badgeClass: 'bg-red-50 text-red-700 ring-red-200',
    routesNoteEn: 'Mogadishu / East Africa → Nairobi → Africa & Europe',
    routesNoteSo: 'Muqdisho / Bariga Afrika → Nairobi → Afrika & Yurub',
    featuredFromReference: true,
  },
  {
    id: 'flydubai',
    name: 'flydubai',
    code: 'FZ',
    hub: 'Dubai (DXB)',
    region: 'Gulf & Middle East',
    row: 2,
    accentHex: '#F15A22',
    badgeClass: 'bg-orange-50 text-orange-700 ring-orange-200',
    routesNoteEn: 'Direct Hargeisa (HGA) & Mogadishu → Dubai',
    routesNoteSo: 'Toos Hargeysa (HGA) & Muqdisho → Dubai',
    featuredFromReference: true,
  },
  {
    id: 'air-arabia',
    name: 'Air Arabia',
    code: 'G9',
    hub: 'Sharjah (SHJ)',
    region: 'Gulf & Middle East',
    row: 2,
    accentHex: '#E40046',
    badgeClass: 'bg-rose-50 text-rose-700 ring-rose-200',
    routesNoteEn: 'Affordable UAE, Saudi & South Asia Flights',
    routesNoteSo: 'Duulimaadyo jaban oo Imaaraatka, Sucuudiga & Aasiya',
    featuredFromReference: true,
  },
  {
    id: 'tarco-air',
    name: 'TARCO AIR',
    code: '3T',
    hub: 'Regional Hub',
    region: 'East Africa & Horn',
    row: 2,
    accentHex: '#164194',
    badgeClass: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
    routesNoteEn: 'Red Sea, Horn of Africa & Gulf Routes',
    routesNoteSo: 'Badda Cas, Geeska Afrika & Khaliijka',
    featuredFromReference: true,
  },
  {
    id: 'saudia',
    name: 'Saudia',
    code: 'SV',
    hub: 'Jeddah (JED) · Riyadh',
    region: 'Gulf & Middle East',
    row: 2,
    accentHex: '#006C35',
    badgeClass: 'bg-emerald-50 text-[#006C35] ring-emerald-200',
    routesNoteEn: 'Prime Hajj & Umrah Gateway to Makkah & Madinah',
    routesNoteSo: 'Diyaaradda ugu habboon Xajka & Cumrada — Jeddah/Madiina',
    featuredFromReference: true,
  },
  {
    id: 'daallo',
    name: 'Daallo Airlines',
    code: 'D3',
    hub: 'Hargeisa · Mogadishu',
    region: 'East Africa & Horn',
    row: 2,
    accentHex: '#0284C7',
    badgeClass: 'bg-sky-50 text-sky-800 ring-sky-200',
    routesNoteEn: 'Somalia & Somaliland → Jeddah, Dubai & Djibouti',
    routesNoteSo: 'Soomaaliya & Somaliland → Jeddah, Dubai & Jabuuti',
    featuredFromReference: false,
  },
  {
    id: 'jubba',
    name: 'Jubba Airways',
    code: '3J',
    hub: 'Mogadishu · Hargeisa',
    region: 'East Africa & Horn',
    row: 2,
    accentHex: '#0F766E',
    badgeClass: 'bg-teal-50 text-teal-800 ring-teal-200',
    routesNoteEn: 'Domestic Hubs + Nairobi, Dubai & Jeddah',
    routesNoteSo: 'Gudaha Dalka + Nairobi, Dubai & Jeddah',
    featuredFromReference: false,
  },
  {
    id: 'air-djibouti',
    name: 'Air Djibouti',
    code: 'DJ',
    hub: 'Djibouti (JIB)',
    region: 'East Africa & Horn',
    row: 2,
    accentHex: '#1D4ED8',
    badgeClass: 'bg-blue-50 text-blue-800 ring-blue-200',
    routesNoteEn: 'HGA · MGQ · BBO → Djibouti & Regional Links',
    routesNoteSo: 'HGA · MGQ · BBO → Jabuuti & Geeska Afrika',
    featuredFromReference: false,
  },
  {
    id: 'salamair',
    name: 'SalamAir',
    code: 'OV',
    hub: 'Muscat (MCT)',
    region: 'Gulf & Middle East',
    row: 2,
    accentHex: '#009A93',
    badgeClass: 'bg-cyan-50 text-cyan-800 ring-cyan-200',
    routesNoteEn: 'Direct Budget Gulf, Umrah & Asia Flights',
    routesNoteSo: 'Duulimaadyo toos ah oo jaban oo Khaliijka & Cumrada',
    featuredFromReference: false,
  },
];

export const AIRLINE_ROW_1 = AIRLINE_PARTNERS.filter((a) => a.row === 1);
export const AIRLINE_ROW_2 = AIRLINE_PARTNERS.filter((a) => a.row === 2);
