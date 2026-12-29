import { IMAGE_ASSETS } from './divisions';
import type { DivisionId, MainSection } from '../types/agency';

export const BRAND_IDENTITY = {
  name: 'AL JAZEERA TRAVEL AGENCY',
  subtitle: 'GLOBAL TRAVEL & TOURISM ADVERTISING CONTENT',
  primaryTagline: 'Your World. Our Destination.',
  secondaryTagline: 'Connecting People. Discovering Destinations. Creating Memories.',
} as const;

export const MAIN_ADVERTISEMENT = {
  headline: 'Discover the World with AL JAZEERA TRAVEL AGENCY!',
  paragraphs: [
    'Are you dreaming of exploring new destinations, enjoying unforgettable holidays, or planning your next international journey?',
    'We are here to make your travel experience easier, more comfortable and memorable.',
    'From flight reservations to hotel accommodation, Hajj and Umrah packages, international visa assistance and tourism services, we are your travel partner.',
  ],
  closingTagline: 'Travel Beyond Borders. Experience the World.',
} as const;

export interface AdvertisingServiceCard {
  id: string;
  title: string;
  description: string;
  iconKey:
    | 'plane'
    | 'landmark'
    | 'passport'
    | 'hotel'
    | 'palmtree'
    | 'car'
    | 'building'
    | 'compass';
  accentBar: string;
  cardBorder: string;
  iconBg: string;
  titleColor: string;
  btnClass: string;
  targetSection: MainSection;
  targetDivision?: DivisionId;
}

export const ADVERTISING_SERVICES: AdvertisingServiceCard[] = [
  {
    id: 'srv-flights',
    title: 'INTERNATIONAL FLIGHT BOOKING',
    description: 'Book international and domestic flights to destinations around the world.',
    iconKey: 'plane',
    accentBar: 'bg-sky-600',
    cardBorder: 'border-sky-200 hover:border-sky-400',
    iconBg: 'bg-sky-100 text-sky-700',
    titleColor: 'text-sky-900',
    btnClass: 'bg-sky-50 text-sky-800 hover:bg-sky-100 border-sky-200',
    targetSection: 'divisions',
    targetDivision: 'travel-scholarship-health',
  },
  {
    id: 'srv-hajj',
    title: 'HAJJ & UMRAH SERVICES',
    description: 'Experience your spiritual journey with organized Hajj and Umrah travel services.',
    iconKey: 'landmark',
    accentBar: 'bg-emerald-600',
    cardBorder: 'border-emerald-200 hover:border-emerald-400',
    iconBg: 'bg-emerald-100 text-emerald-700',
    titleColor: 'text-emerald-900',
    btnClass: 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border-emerald-200',
    targetSection: 'divisions',
    targetDivision: 'hajj-umrah',
  },
  {
    id: 'srv-visa',
    title: 'INTERNATIONAL VISA ASSISTANCE',
    description: 'Get professional guidance and assistance with international visa applications.',
    iconKey: 'passport',
    accentBar: 'bg-indigo-600',
    cardBorder: 'border-indigo-200 hover:border-indigo-400',
    iconBg: 'bg-indigo-100 text-indigo-700',
    titleColor: 'text-indigo-900',
    btnClass: 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border-indigo-200',
    targetSection: 'divisions',
    targetDivision: 'travel-scholarship-health',
  },
  {
    id: 'srv-hotels',
    title: 'HOTEL RESERVATIONS',
    description: 'Discover and book comfortable hotels and accommodation worldwide.',
    iconKey: 'hotel',
    accentBar: 'bg-amber-500',
    cardBorder: 'border-amber-200 hover:border-amber-400',
    iconBg: 'bg-amber-100 text-amber-700',
    titleColor: 'text-amber-900',
    btnClass: 'bg-amber-50 text-amber-800 hover:bg-amber-100 border-amber-200',
    targetSection: 'divisions',
    targetDivision: 'booking-hotel',
  },
  {
    id: 'srv-tourism',
    title: 'HOLIDAY & TOURISM',
    description:
      'Explore beautiful destinations, international holiday packages and unforgettable travel experiences.',
    iconKey: 'palmtree',
    accentBar: 'bg-rose-600',
    cardBorder: 'border-rose-200 hover:border-rose-400',
    iconBg: 'bg-rose-100 text-rose-700',
    titleColor: 'text-rose-900',
    btnClass: 'bg-rose-50 text-rose-800 hover:bg-rose-100 border-rose-200',
    targetSection: 'turkey',
  },
  {
    id: 'srv-cars',
    title: 'CAR RENTAL SERVICES',
    description: 'Enjoy convenient vehicle rental services for business and personal travel.',
    iconKey: 'car',
    accentBar: 'bg-violet-600',
    cardBorder: 'border-violet-200 hover:border-violet-400',
    iconBg: 'bg-violet-100 text-violet-700',
    titleColor: 'text-violet-900',
    btnClass: 'bg-violet-50 text-violet-800 hover:bg-violet-100 border-violet-200',
    targetSection: 'divisions',
    targetDivision: 'car-sale-rental',
  },
  {
    id: 'srv-apartments',
    title: 'APARTMENT & HOME RENTALS',
    description: 'Find comfortable apartments and accommodation for short-term and long-term stays.',
    iconKey: 'building',
    accentBar: 'bg-teal-600',
    cardBorder: 'border-teal-200 hover:border-teal-400',
    iconBg: 'bg-teal-100 text-teal-700',
    titleColor: 'text-teal-900',
    btnClass: 'bg-teal-50 text-teal-800 hover:bg-teal-100 border-teal-200',
    targetSection: 'divisions',
    targetDivision: 'real-estate',
  },
  {
    id: 'srv-consultation',
    title: 'TRAVEL CONSULTATION',
    description: 'Get professional travel guidance and assistance for your next journey.',
    iconKey: 'compass',
    accentBar: 'bg-cyan-600',
    cardBorder: 'border-cyan-200 hover:border-cyan-400',
    iconBg: 'bg-cyan-100 text-cyan-700',
    titleColor: 'text-cyan-900',
    btnClass: 'bg-cyan-50 text-cyan-800 hover:bg-cyan-100 border-cyan-200',
    targetSection: 'countries',
  },
];

export const ADVERTISING_SLOGANS = [
  {
    text: 'Explore More. Travel Further.',
    style: 'border-sky-200 bg-sky-50/70 text-sky-900',
    badge: 'bg-sky-600 text-white',
  },
  {
    text: 'Your Journey Starts Here.',
    style: 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
    badge: 'bg-emerald-600 text-white',
  },
  {
    text: 'Discover the World with Confidence.',
    style: 'border-indigo-200 bg-indigo-50/70 text-indigo-900',
    badge: 'bg-indigo-600 text-white',
  },
  {
    text: 'Beyond Borders, Beyond Expectations.',
    style: 'border-violet-200 bg-violet-50/70 text-violet-900',
    badge: 'bg-violet-600 text-white',
  },
  {
    text: 'Your Travel Dreams, Our Commitment.',
    style: 'border-rose-200 bg-rose-50/70 text-rose-900',
    badge: 'bg-rose-600 text-white',
  },
  {
    text: 'One Agency. Endless Destinations.',
    style: 'border-amber-200 bg-amber-50/70 text-amber-900',
    badge: 'bg-amber-600 text-white',
  },
  {
    text: 'Making Every Journey Memorable.',
    style: 'border-teal-200 bg-teal-50/70 text-teal-900',
    badge: 'bg-teal-600 text-white',
  },
] as const;

export interface SocialMediaAdCard {
  id: string;
  platform: string;
  headerGradient: string;
  cardBorder: string;
  badgeText: string;
  copyText: string;
  lines: string[];
}

export const SOCIAL_MEDIA_ADS: SocialMediaAdCard[] = [
  {
    id: 'social-fb-ig',
    platform: 'FACEBOOK & INSTAGRAM',
    headerGradient: 'from-blue-600 via-indigo-600 to-pink-600',
    cardBorder: 'border-pink-200',
    badgeText: 'Post / Carousel',
    lines: [
      'The World Is Waiting for You!',
      'Plan your next adventure with AL JAZEERA TRAVEL AGENCY.',
      '✈️ Flight Bookings',
      '🌍 International Tourism',
      '🕋 Hajj & Umrah',
      '🏨 Hotel Reservations',
      '🛂 Visa Assistance',
      '🚘 Car Rentals',
      'Contact us today and let your journey begin!',
    ],
    copyText: [
      'The World Is Waiting for You!',
      '',
      'Plan your next adventure with AL JAZEERA TRAVEL AGENCY.',
      '',
      '✈️ Flight Bookings',
      '🌍 International Tourism',
      '🕋 Hajj & Umrah',
      '🏨 Hotel Reservations',
      '🛂 Visa Assistance',
      '🚘 Car Rentals',
      '',
      'Contact us today and let your journey begin!',
    ].join('\n'),
  },
  {
    id: 'social-tiktok',
    platform: 'TIKTOK & REELS',
    headerGradient: 'from-slate-900 via-cyan-900 to-rose-700',
    cardBorder: 'border-cyan-200',
    badgeText: 'Short Video Script',
    lines: [
      'Dream destinations. Amazing journeys. Unforgettable experiences.',
      'Wherever you want to go, let AL JAZEERA TRAVEL AGENCY help you plan your journey.',
      'Your World. Our Destination.',
    ],
    copyText: [
      'Dream destinations. Amazing journeys. Unforgettable experiences.',
      '',
      'Wherever you want to go, let AL JAZEERA TRAVEL AGENCY help you plan your journey.',
      '',
      'Your World. Our Destination.',
    ].join('\n'),
  },
  {
    id: 'social-youtube',
    platform: 'YOUTUBE ADVERTISEMENT',
    headerGradient: 'from-red-700 via-red-600 to-amber-600',
    cardBorder: 'border-red-200',
    badgeText: 'Video Ad Script',
    lines: [
      'Welcome to AL JAZEERA TRAVEL AGENCY.',
      'Your trusted travel partner for international flights, tourism, hotel reservations, Hajj and Umrah, visa assistance and more.',
      'Discover new destinations and experience a better way to travel.',
      'AL JAZEERA TRAVEL AGENCY — Connecting You to the World.',
    ],
    copyText: [
      'Welcome to AL JAZEERA TRAVEL AGENCY.',
      '',
      'Your trusted travel partner for international flights, tourism, hotel reservations, Hajj and Umrah, visa assistance and more.',
      '',
      'Discover new destinations and experience a better way to travel.',
      '',
      'AL JAZEERA TRAVEL AGENCY — Connecting You to the World.',
    ].join('\n'),
  },
];

export interface WebsiteBannerItem {
  id: string;
  label: string;
  headline: string;
  subline: string;
  cta?: string;
  imageUrl: string;
  scrimClass: string;
  accentBadgeClass: string;
  targetSection: MainSection;
  targetDivision?: DivisionId;
}

export const WEBSITE_BANNERS: WebsiteBannerItem[] = [
  {
    id: 'banner-1',
    label: 'BANNER 1',
    headline: 'EXPLORE THE WORLD',
    subline: 'Your next adventure starts with us.',
    cta: 'BOOK YOUR JOURNEY TODAY.',
    imageUrl: IMAGE_ASSETS.commandHorizon,
    scrimClass: 'from-indigo-950/92 via-sky-900/70 to-transparent',
    accentBadgeClass: 'bg-sky-500 text-white',
    targetSection: 'countries',
  },
  {
    id: 'banner-2',
    label: 'BANNER 2',
    headline: 'FLY TO YOUR DREAM DESTINATION',
    subline: 'International Flight Reservations.',
    cta: 'Travel Beyond Borders.',
    imageUrl: IMAGE_ASSETS.flightTickets,
    scrimClass: 'from-blue-950/92 via-cyan-900/70 to-transparent',
    accentBadgeClass: 'bg-cyan-500 text-slate-950',
    targetSection: 'divisions',
    targetDivision: 'travel-scholarship-health',
  },
  {
    id: 'banner-3',
    label: 'BANNER 3',
    headline: 'YOUR SPIRITUAL JOURNEY',
    subline: 'Hajj & Umrah Travel Services.',
    cta: 'Begin Your Journey with Confidence.',
    imageUrl: IMAGE_ASSETS.hajjUmrah,
    scrimClass: 'from-emerald-950/92 via-teal-900/70 to-transparent',
    accentBadgeClass: 'bg-emerald-500 text-white',
    targetSection: 'divisions',
    targetDivision: 'hajj-umrah',
  },
  {
    id: 'banner-4',
    label: 'BANNER 4',
    headline: 'DISCOVER YOUR NEXT HOLIDAY',
    subline: 'Amazing Destinations. Memorable Experiences.',
    cta: 'Explore Holidays',
    imageUrl: IMAGE_ASSETS.turkeyResort,
    scrimClass: 'from-rose-950/90 via-amber-900/65 to-transparent',
    accentBadgeClass: 'bg-rose-500 text-white',
    targetSection: 'turkey',
  },
  {
    id: 'banner-5',
    label: 'BANNER 5',
    headline: 'FIND YOUR PERFECT STAY',
    subline: 'Worldwide Hotel & Apartment Reservations.',
    cta: 'Browse Hotels & Stays',
    imageUrl: IMAGE_ASSETS.bookingHotel,
    scrimClass: 'from-amber-950/92 via-stone-900/70 to-transparent',
    accentBadgeClass: 'bg-amber-500 text-slate-950',
    targetSection: 'divisions',
    targetDivision: 'booking-hotel',
  },
];

export const CORPORATE_BRAND_MESSAGE = [
  'At AL JAZEERA TRAVEL AGENCY, we believe that every journey is an opportunity to discover something new.',
  'Our mission is to connect people with destinations through reliable travel services, professional assistance and memorable experiences.',
  'We aim to provide convenient travel solutions for individuals, families, groups and business travelers around the world.',
] as const;

export const FINAL_BRAND_MESSAGE = {
  brand: 'AL JAZEERA TRAVEL AGENCY',
  tagline: 'YOUR WORLD. OUR DESTINATION.',
  pillars: 'EXPLORE. DISCOVER. EXPERIENCE.',
  closing: 'Connecting People. Discovering Destinations. Creating Memories.',
} as const;
