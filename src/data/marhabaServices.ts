export type MarhabaCategory =
  | 'all'
  | 'meet-greet'
  | 'lounge-fasttrack'
  | 'transfers-logistics'
  | 'concierge-support';

export interface MarhabaHub {
  code: string;
  city: string;
  country: string;
  flagCode: string;
  isHomeHub?: boolean;
}

export interface MarhabaServicePackage {
  id: string;
  category: Exclude<MarhabaCategory, 'all'>;
  tierLabel: string;
  titleEn: string;
  titleSo: string;
  subtitleEn: string;
  subtitleSo: string;
  priceUsd: number;
  unitEn: string;
  unitSo: string;
  durationHint: string;
  badgeColor: string;
  topAccentClass: string;
  highlightsEn: string[];
  highlightsSo: string[];
  availableHubs: string[];
}

export const MARHABA_HUBS: MarhabaHub[] = [
  { code: 'HGA', city: 'Hargeisa', country: 'Somaliland', flagCode: 'so', isHomeHub: true },
  { code: 'BBO', city: 'Berbera', country: 'Somaliland', flagCode: 'so', isHomeHub: true },
  { code: 'MGQ', city: 'Mogadishu', country: 'Somalia', flagCode: 'so', isHomeHub: true },
  { code: 'BSA', city: 'Bosaso', country: 'Somalia', flagCode: 'so', isHomeHub: true },
  { code: 'DXB', city: 'Dubai', country: 'UAE', flagCode: 'ae' },
  { code: 'DOH', city: 'Doha', country: 'Qatar', flagCode: 'qa' },
  { code: 'JED', city: 'Jeddah', country: 'Saudi Arabia', flagCode: 'sa' },
  { code: 'IST', city: 'Istanbul', country: 'Turkey', flagCode: 'tr' },
  { code: 'ADD', city: 'Addis Ababa', country: 'Ethiopia', flagCode: 'et' },
  { code: 'NBO', city: 'Nairobi', country: 'Kenya', flagCode: 'ke' },
  { code: 'LHR', city: 'London Heathrow', country: 'UK', flagCode: 'gb' },
];

export const MARHABA_PACKAGES: MarhabaServicePackage[] = [
  {
    id: 'bronze-meet-greet',
    category: 'meet-greet',
    tierLabel: 'Bronze',
    titleEn: 'Bronze Meet & Greet',
    titleSo: 'Soo-dhaweynta Bronze (Meet & Greet)',
    subtitleEn: 'Warm personal welcome at arrival gate or check-in desk with guided airport escort.',
    subtitleSo: 'Soo-dhaweyn gaar ah oo laga bilaabo albaabka diyaaradda ilaa baaritaanka & alaabta.',
    priceUsd: 65,
    unitEn: 'per passenger',
    unitSo: 'qofkiiba',
    durationHint: 'Arrival or Departure',
    badgeColor: 'bg-amber-700/15 text-amber-800',
    topAccentClass: 'border-t-amber-700',
    highlightsEn: [
      'Named greeting at gate / terminal entrance',
      'Guided immigration & customs walkthrough',
      'Baggage belt & exit escort',
    ],
    highlightsSo: [
      'Soo-dhaweyn magac lagu qabtay albaabka garoonka',
      'Hagidda baasaboorka & kastamka',
      'Caawimaadda qaadashada shandadaha & bixitaanka',
    ],
    availableHubs: ['HGA', 'BBO', 'MGQ', 'BSA', 'DXB', 'DOH', 'JED', 'IST', 'ADD', 'NBO', 'LHR'],
  },
  {
    id: 'silver-fast-track',
    category: 'lounge-fasttrack',
    tierLabel: 'Silver Express',
    titleEn: 'Silver Fast-Track Express',
    titleSo: 'Silver Fast-Track (Marin Degdeg ah)',
    subtitleEn: 'Skip standard airport queues with priority security, immigration, and check-in lanes.',
    subtitleSo: 'Ka gudub safafka dhaadheer adigoo isticmaalaya marin degdeg ah oo gaar ah.',
    priceUsd: 110,
    unitEn: 'per passenger',
    unitSo: 'qofkiiba',
    durationHint: '15–25 min clearance',
    badgeColor: 'bg-slate-600/15 text-slate-800',
    topAccentClass: 'border-t-slate-500',
    highlightsEn: [
      'Dedicated multilingual Marhaba agent',
      'Fast-track passport & security clearance',
      'Flight gate updates & boarding assist',
    ],
    highlightsSo: [
      'Wakiil Marhaba oo af-Soomaali & luuqado kale ku hadla',
      'Marin degdeg ah oo baasaboorka & amniga',
      'La socoshada albaabka duulimaadka & fuulitaanka',
    ],
    availableHubs: ['HGA', 'MGQ', 'DXB', 'DOH', 'JED', 'IST', 'ADD', 'NBO', 'LHR'],
  },
  {
    id: 'gold-vip-lounge',
    category: 'meet-greet',
    tierLabel: 'Gold VIP',
    titleEn: 'Gold VIP Meet & Lounge',
    titleSo: 'Gold VIP (Soo-dhaweyn + Lounge)',
    subtitleEn: 'Signature end-to-end VIP escort paired with 3-hour executive lounge hospitality.',
    subtitleSo: 'Adeegga VIP ee buuxa oo lagu daray 3 saacadood oo nasasho ah oo Lounge-ka sare.',
    priceUsd: 185,
    unitEn: 'per passenger',
    unitSo: 'qofkiiba',
    durationHint: '3 hrs Lounge + Escort',
    badgeColor: 'bg-amber-500/20 text-amber-800',
    topAccentClass: 'border-t-amber-500',
    highlightsEn: [
      'Everything in Silver Fast-Track Express',
      '3-hour Executive Lounge buffet, Wi-Fi & prayer room',
      'Dedicated luggage porter service',
    ],
    highlightsSo: [
      'Dhammaan adeegyada Silver Fast-Track',
      '3 saacadood oo Lounge sare (cunto, Wi-Fi & masaajid)',
      'Shaqaale gaar ah oo shandadaha qaada',
    ],
    availableHubs: ['HGA', 'MGQ', 'DXB', 'DOH', 'JED', 'IST', 'ADD', 'LHR'],
  },
  {
    id: 'diamond-royal-suite',
    category: 'meet-greet',
    tierLabel: 'Diamond Royal',
    titleEn: 'Diamond Royal Family Suite',
    titleSo: 'Diamond Royal (Qoys & Madax)',
    subtitleEn: 'Private lounge suite, tarmac vehicle transfer, full family escort, and chauffeur arrival.',
    subtitleSo: 'Qol nasasho oo gaar ah, gaadiid tarmac, hagidda qoyska oo dhan & baabuur magaalada ku geeya.',
    priceUsd: 340,
    unitEn: 'up to 4 guests',
    unitSo: 'ilaa 4 qof',
    durationHint: 'Full VIP Journey',
    badgeColor: 'bg-indigo-600/15 text-indigo-800',
    topAccentClass: 'border-t-indigo-600',
    highlightsEn: [
      'Private VIP suite with refreshments & shower',
      'Direct apron/tarmac transfer where permitted',
      'Luxury sedan / SUV transfer to hotel or home',
    ],
    highlightsSo: [
      'Qol VIP oo gaar ah oo leh cabitaan & qubays',
      'Gaadiid toos ah oo diyaaradda laga soo qaado',
      'Baabuur raaxo ah oo huteelka ama guriga ku geeya',
    ],
    availableHubs: ['HGA', 'MGQ', 'DXB', 'DOH', 'JED', 'IST', 'LHR'],
  },
  {
    id: 'executive-lounge-pass',
    category: 'lounge-fasttrack',
    tierLabel: 'Lounge Pass',
    titleEn: 'Executive Airport Lounge Pass',
    titleSo: 'Gelitaanka Lounge-ka Garoonka',
    subtitleEn: 'Relax before takeoff or between connections with hot dining, quiet seats, and high-speed Wi-Fi.',
    subtitleSo: 'Ku naso ka hor duulimaadkaaga adigoo helaya cunto kulul, Wi-Fi degdeg ah iyo kursi raaxo ah.',
    priceUsd: 55,
    unitEn: 'per pass (3 hrs)',
    unitSo: 'qofkiiba (3 saac)',
    durationHint: '3 hours access',
    badgeColor: 'bg-teal-600/15 text-teal-800',
    topAccentClass: 'border-t-teal-600',
    highlightsEn: [
      'Hot buffet meals, coffee & soft beverages',
      'High-speed Wi-Fi & charging stations',
      'Quiet prayer space & flight status displays',
    ],
    highlightsSo: [
      'Cunto kulul, qaxwo & cabitaanno kala duwan',
      'Internet degdeg ah & meelo taleefanka lagu dallaco',
      'Goob cibaado & shaashadaha waqtiga duulimaadka',
    ],
    availableHubs: ['HGA', 'MGQ', 'DXB', 'DOH', 'JED', 'IST', 'ADD', 'NBO', 'LHR'],
  },
  {
    id: 'chauffeur-transfer',
    category: 'transfers-logistics',
    tierLabel: 'Transfer',
    titleEn: 'Chauffeur & Airport Transfer',
    titleSo: 'Gaadiid & Darawal Gaar ah',
    subtitleEn: 'Door-to-door air-conditioned sedan, SUV, or family van with live flight-delay tracking.',
    subtitleSo: 'Baabuur raaxo ah oo leh qaboojiye & darawal khibrad leh oo albaabka kaa soo qaada.',
    priceUsd: 75,
    unitEn: 'per vehicle',
    unitSo: 'gaadhigiiba',
    durationHint: 'One-way city ride',
    badgeColor: 'bg-sky-600/15 text-sky-800',
    topAccentClass: 'border-t-sky-600',
    highlightsEn: [
      'Flight tracking with complimentary wait time',
      'Clean executive sedan, SUV, or 7-seat van',
      'Direct hotel, office, or residence drop-off',
    ],
    highlightsSo: [
      'La socoshada dib-u-dhaca duulimaadka bilaa lacag',
      'Sedan, Land Cruiser/SUV ama van 7 qof qaada',
      'Geyn toos ah huteelka, xafiiska ama guriga',
    ],
    availableHubs: ['HGA', 'BBO', 'MGQ', 'BSA', 'DXB', 'DOH', 'JED', 'IST', 'ADD', 'NBO', 'LHR'],
  },
  {
    id: 'luggage-porter-wrap',
    category: 'transfers-logistics',
    tierLabel: 'Baggage',
    titleEn: 'Luggage Porter & Wrapping',
    titleSo: 'Qaadidda & Duubista Shandadaha',
    subtitleEn: 'Hands-free trolley porterage, protective wrap, and express baggage handling across terminals.',
    subtitleSo: 'Shaqaale shandadaha kula qaada, duubis ilaalin ah & daryeelka alaabtaada.',
    priceUsd: 35,
    unitEn: 'up to 4 bags',
    unitSo: 'ilaa 4 shandadood',
    durationHint: 'Per terminal move',
    badgeColor: 'bg-emerald-600/15 text-emerald-800',
    topAccentClass: 'border-t-emerald-600',
    highlightsEn: [
      'Dedicated porter from curb to check-in or car',
      'Protective plastic wrap for fragile bags',
      'Lost/delayed baggage claim coordination',
    ],
    highlightsSo: [
      'Shaqaale gaar ah ilaa check-in ama gaadhiga',
      'Duubis ilaalin ah oo alaabta jilicsan',
      'Caawimaadda raadiynta shandadaha dib u dhaca',
    ],
    availableHubs: ['HGA', 'BBO', 'MGQ', 'BSA', 'DXB', 'DOH', 'JED', 'IST', 'ADD', 'NBO'],
  },
  {
    id: 'senior-medical-assist',
    category: 'concierge-support',
    tierLabel: 'Care Support',
    titleEn: 'Senior & Medical Assistance',
    titleSo: 'Caawimaadda Waayeelka & Bukaanka',
    subtitleEn: 'Compassionate wheelchair escort, priority boarding, and family coordination throughout transit.',
    subtitleSo: 'Daryeel naxariis leh oo kursi curyaan, fuulitaan degdeg ah & xiriir joogto ah oo qoyska ah.',
    priceUsd: 50,
    unitEn: 'per passenger',
    unitSo: 'qofkiiba',
    durationHint: 'Gate-to-gate care',
    badgeColor: 'bg-rose-600/15 text-rose-800',
    topAccentClass: 'border-t-rose-600',
    highlightsEn: [
      'Wheelchair & electric buggy escort',
      'Priority security, boarding & seating help',
      'Live WhatsApp/phone updates for family',
    ],
    highlightsSo: [
      'Kursi curyaan & gaadiidka gudaha garoonka',
      'Kormeerka amniga, fuulitaanka & kursiga',
      'Warbixin toos ah oo qoyska loo diro',
    ],
    availableHubs: ['HGA', 'BBO', 'MGQ', 'BSA', 'DXB', 'DOH', 'JED', 'IST', 'ADD', 'NBO', 'LHR'],
  },
  {
    id: 'all-in-one-concierge',
    category: 'concierge-support',
    tierLabel: 'All-in-One',
    titleEn: 'All-in-One Travel Desk Concierge',
    titleSo: 'Concierge-ka Guud (All-in-One)',
    subtitleEn: 'Your personal travel problem-solver: flight changes, hotels, visa docs, SIM cards & city guidance.',
    subtitleSo: 'Xalliyaha safarkaaga oo dhan: beddelka tigidhka, huteelka, fiisaha, SIM card & hagidda magaalada.',
    priceUsd: 95,
    unitEn: 'per trip bundle',
    unitSo: 'safarkiiba',
    durationHint: '24/7 Trip Support',
    badgeColor: 'bg-violet-600/15 text-violet-800',
    topAccentClass: 'border-t-violet-600',
    highlightsEn: [
      '24/7 emergency rebooking & hotel coordination',
      'Visa assistance, travel insurance & eSIM setup',
      'Local interpreter & business meeting support',
    ],
    highlightsSo: [
      '24/7 beddelka duulimaadka & qabsashada huteelka',
      'Caawimaadda fiisaha, caymiska & eSIM/SIM card',
      'Turjubaan & caawimaadda kulamada ganacsiga',
    ],
    availableHubs: ['HGA', 'BBO', 'MGQ', 'BSA', 'DXB', 'DOH', 'JED', 'IST', 'ADD', 'NBO', 'LHR'],
  },
];
