import type { DivisionCatalogItem } from '../types/agency';

export interface HotelImagePool {
  bookingHotel: string;
  hotelModernFacade: string;
  hotelLuxurySuite: string;
  hotelLobbyLounge: string;
  hotelCourtyardTerrace: string;
  hotelGrandHaadi: string;
  hotelDiamondDining: string;
  hotelBaraarTwilight: string;
  rentalHome: string;
}

interface HotelSeedEntry {
  name: string;
  priceUsd: number;
  subtitle: string;
  highlights: string[];
  imageKey: keyof HotelImagePool;
}

function slugifyHotelId(prefix: string, name: string, index: number): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${prefix}-${index + 1}-${slug}`;
}

function mapHotelList(
  prefix: string,
  city: string,
  location: string,
  titleSuffixSo: string,
  durationHintDays: number,
  entries: HotelSeedEntry[],
  images: HotelImagePool
): DivisionCatalogItem[] {
  return entries.map((entry, index) => ({
    id: slugifyHotelId(prefix, entry.name, index),
    title: entry.name,
    titleSo: `${entry.name} — ${titleSuffixSo}`,
    subtitle: entry.subtitle,
    location,
    city,
    priceUsd: entry.priceUsd,
    unitLabel: 'per night',
    unitLabelSo: 'habeenkii',
    durationHintDays,
    highlights: entry.highlights,
    imageUrl: images[entry.imageKey],
  }));
}

const BERBERA_ENTRIES: HotelSeedEntry[] = [
  {
    name: 'Ambassador Hotel',
    priceUsd: 135,
    subtitle: 'Executive Coastal Stay · Restaurant & Lounge · Airport Transfers',
    highlights: ['Executive Suites', 'Airport Shuttle', 'High-Speed Wi-Fi'],
    imageKey: 'hotelGrandHaadi',
  },
  {
    name: 'Maan Soor Hotel',
    priceUsd: 140,
    subtitle: 'Iconic Berbera Hospitality · Conference Halls · Dining Terrace',
    highlights: ['Sea Breeze Grounds', 'Meeting & Event Halls', 'Breakfast Included'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Damal Hotel',
    priceUsd: 145,
    subtitle: '4-Star Red Sea Branch · Breakfast Buffet · Port & Airport Access',
    highlights: ['4-Star Amenities', 'Complimentary Breakfast', 'Airport Shuttle'],
    imageKey: 'hotelBaraarTwilight',
  },
  {
    name: 'Hayat Hotel',
    priceUsd: 95,
    subtitle: 'Modern Comfort Rooms · Air Conditioning · Central Berbera Access',
    highlights: ['Air-Conditioned Rooms', 'Free Wi-Fi', '24/7 Reception'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Berbera Seaside Resort',
    priceUsd: 150,
    subtitle: 'Beachfront Resort Stay · Pool & Sea Views · Fresh Seafood Dining',
    highlights: ['Direct Beachfront', 'Swimming Pool', 'Sea View Rooms'],
    imageKey: 'bookingHotel',
  },
  {
    name: 'Airport Inn Hotel & Resort',
    priceUsd: 115,
    subtitle: 'Convenient Airport Transit · Spacious Suites · Shuttle Service',
    highlights: ['Near Berbera Airport', 'Resort Courtyard', 'Free Pickup'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'Diamond Hotel',
    priceUsd: 105,
    subtitle: 'Refined City Hotel · Restaurant & Cafe · Business & Family Rooms',
    highlights: ['On-Site Restaurant', 'Family Rooms', 'Fast Wi-Fi'],
    imageKey: 'hotelDiamondDining',
  },
  {
    name: 'Alloore Hotel',
    priceUsd: 80,
    subtitle: 'Comfortable Coastal Stay · Quiet Rooms · Port Proximity',
    highlights: ['AC Rooms', 'Central Location', 'Daily Housekeeping'],
    imageKey: 'hotelLobbyLounge',
  },
  {
    name: 'Alxarbi Hotel',
    priceUsd: 75,
    subtitle: 'Accessible Berbera Lodging · Clean Guest Rooms · Warm Service',
    highlights: ['Air Conditioning', 'Private Bath', '24/7 Front Desk'],
    imageKey: 'rentalHome',
  },
  {
    name: 'Dhega Carmo Hotel',
    priceUsd: 70,
    subtitle: 'Relaxed Local Hospitality · Dining Lounge · Easy Town Access',
    highlights: ['Local Dining', 'AC Comfort', 'Free Parking'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'Al-Madiina Hotel',
    priceUsd: 75,
    subtitle: 'Family-Friendly Stay · Halal Kitchen · Close to Town Center',
    highlights: ['Halal Meals', 'Family Suites', 'Wi-Fi Available'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Cali Balaqbalaq Hotel',
    priceUsd: 65,
    subtitle: 'Practical Coastal Rooms · Convenient Access · Cool Interiors',
    highlights: ['Budget Friendly', 'AC Rooms', 'Central Berbera'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Aw Caqli Hotel',
    priceUsd: 68,
    subtitle: 'Quiet Guest Rooms · Helpful Staff · Ideal for Short Visits',
    highlights: ['Quiet Atmosphere', 'Air Conditioning', 'Room Service'],
    imageKey: 'hotelLobbyLounge',
  },
  {
    name: 'Nayruus Hotel',
    priceUsd: 72,
    subtitle: 'Bright Contemporary Rooms · Cafe Lounge · Town Center',
    highlights: ['Cafe Lounge', 'High-Speed Wi-Fi', '24/7 Security'],
    imageKey: 'hotelDiamondDining',
  },
  {
    name: 'Esco Hotel',
    priceUsd: 78,
    subtitle: 'Business & Port Visitor Stay · Modern Interiors · Parking',
    highlights: ['Port Access', 'Private Parking', 'Clean Suites'],
    imageKey: 'hotelGrandHaadi',
  },
  {
    name: 'Yaxye Hotel',
    priceUsd: 65,
    subtitle: 'Cozy Berbera Rooms · Friendly Reception · Great Value',
    highlights: ['Value Rates', 'AC Rooms', 'Easy Check-In'],
    imageKey: 'rentalHome',
  },
  {
    name: 'Shida Yare Hotel',
    priceUsd: 62,
    subtitle: 'Comfortable Rest Stop · Local Meals · Central District',
    highlights: ['Local Kitchen', 'Air Conditioning', '24/7 Support'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'Barwaaqo Hotel',
    priceUsd: 82,
    subtitle: 'Welcoming Family & Business Hotel · Restaurant · Quiet Rooms',
    highlights: ['On-Site Dining', 'Family Rooms', 'Free Wi-Fi'],
    imageKey: 'hotelBaraarTwilight',
  },
  {
    name: 'Gamadiid Hotel',
    priceUsd: 70,
    subtitle: 'Calm Coastal Lodging · Spacious Layout · Attentive Service',
    highlights: ['Spacious Rooms', 'AC & Wi-Fi', 'Secure Compound'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Dirir Hotel',
    priceUsd: 68,
    subtitle: 'Central Berbera Stay · Quick Port Transit · Clean Amenities',
    highlights: ['Town Center', 'Private Bath', '24/7 Reception'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Al-Rayaan Hotel',
    priceUsd: 85,
    subtitle: 'Refined Hospitality · Tea & Dining Lounge · Comfortable Suites',
    highlights: ['Lounge Cafe', 'Modern Decor', 'Free Wi-Fi'],
    imageKey: 'bookingHotel',
  },
];

const BURCO_ENTRIES: HotelSeedEntry[] = [
  {
    name: 'Burao International Hotel',
    priceUsd: 110,
    subtitle: 'Flagship Burco Property · Conference Halls · Restaurant & Parking',
    highlights: ['Conference Center', 'Executive Suites', 'Full Restaurant'],
    imageKey: 'hotelBaraarTwilight',
  },
  {
    name: 'City Plaza Hotel',
    priceUsd: 95,
    subtitle: 'Central Plaza Location · Modern Rooms · Business Lounge',
    highlights: ['City Center', 'Fast Wi-Fi', 'Dining Lounge'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Deero Hotel',
    priceUsd: 88,
    subtitle: 'Well-Known Burco Hotel · Spacious Compound · Events & Dining',
    highlights: ['Event Venue', 'Family Suites', 'On-Site Dining'],
    imageKey: 'hotelGrandHaadi',
  },
  {
    name: 'Gacan Libaax Hotel',
    priceUsd: 85,
    subtitle: 'Comfortable Business Stay · Clean Rooms · Warm Hospitality',
    highlights: ['Business Friendly', 'Quiet Rooms', 'Free Parking'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Daalo Hotel',
    priceUsd: 80,
    subtitle: 'Classic Burco Hospitality · Central Access · Restaurant',
    highlights: ['Central Burco', 'Local & Somali Cuisine', '24/7 Reception'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'MIIR Hotel & Restaurant',
    priceUsd: 90,
    subtitle: 'Boutique Hotel & Dining · Stylish Cafe · Comfortable Suites',
    highlights: ['Signature Restaurant', 'Modern Cafe', 'High-Speed Wi-Fi'],
    imageKey: 'hotelDiamondDining',
  },
  {
    name: 'Jaar Hotel',
    priceUsd: 62,
    subtitle: 'Practical City Stay · Clean Rooms · Friendly Staff',
    highlights: ['Central Access', 'Private Bath', 'Room Service'],
    imageKey: 'hotelLobbyLounge',
  },
  {
    name: 'Cali Gadhle Hotel',
    priceUsd: 60,
    subtitle: 'Trusted Local Lodging · Quiet Environment · Easy Access',
    highlights: ['Quiet Stay', 'Secure Parking', '24/7 Desk'],
    imageKey: 'rentalHome',
  },
  {
    name: 'Xudun Hotel',
    priceUsd: 58,
    subtitle: 'Comfortable Rest & Travel Rooms · Good Value · Central Burco',
    highlights: ['Value Pricing', 'Clean Rooms', 'Warm Service'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Dalwanaaje Hotel',
    priceUsd: 68,
    subtitle: 'Relaxed Guest Rooms · Tea Lounge · Ideal for Families',
    highlights: ['Family Friendly', 'Lounge Area', 'Free Wi-Fi'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'Gaba Xadi Hotel',
    priceUsd: 55,
    subtitle: 'Simple & Clean Stay · Local Dining Nearby · Budget Friendly',
    highlights: ['Budget Rates', 'Central District', 'Helpful Staff'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Togdheer Hotel',
    priceUsd: 78,
    subtitle: 'Established Regional Hotel · Meeting Space · Dining Hall',
    highlights: ['Meeting Space', 'On-Site Dining', 'Secure Compound'],
    imageKey: 'hotelGrandHaadi',
  },
  {
    name: 'Barwaaqo Hotel',
    priceUsd: 70,
    subtitle: 'Family & Group Accommodation · Restaurant · Quiet Streets',
    highlights: ['Group Friendly', 'Halal Kitchen', 'Wi-Fi Access'],
    imageKey: 'hotelDiamondDining',
  },
  {
    name: 'Al-Barako Hotel',
    priceUsd: 64,
    subtitle: 'Welcoming Guest House · Clean Interiors · Central Location',
    highlights: ['Town Center', 'Private Rooms', '24/7 Security'],
    imageKey: 'hotelLobbyLounge',
  },
  {
    name: 'Maydhane Hotel',
    priceUsd: 60,
    subtitle: 'Calm Burco Lodging · Comfortable Bedding · Room Service',
    highlights: ['Comfortable Beds', 'Quiet Area', 'Easy Check-In'],
    imageKey: 'rentalHome',
  },
  {
    name: 'ABCO Hotel',
    priceUsd: 74,
    subtitle: 'Modern Rooms & Lounge · Ideal for Traders & Travelers',
    highlights: ['Business Ready', 'Free Wi-Fi', 'On-Site Cafe'],
    imageKey: 'hotelBaraarTwilight',
  },
  {
    name: 'Badha Badhaa Hotel',
    priceUsd: 56,
    subtitle: 'Affordable Local Hotel · Clean Facilities · Friendly Service',
    highlights: ['Great Value', 'Private Bath', '24/7 Reception'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'Dube Hotel',
    priceUsd: 58,
    subtitle: 'Central Burco Lodging · Comfortable Stay · Local Meals',
    highlights: ['Central Spot', 'Room Service', 'Parking'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Ramad Hotel',
    priceUsd: 65,
    subtitle: 'Contemporary Comfort · Dining Corner · Peaceful Setting',
    highlights: ['Peaceful Stay', 'Dining Corner', 'Free Wi-Fi'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Cigaal Hotel',
    priceUsd: 62,
    subtitle: 'Recognized Local Stay · Convenient Town Access · Helpful Team',
    highlights: ['Town Access', 'Clean Suites', '24/7 Support'],
    imageKey: 'hotelLobbyLounge',
  },
  {
    name: 'Ubax Hotel',
    priceUsd: 60,
    subtitle: 'Cozy Guest Rooms · Family Hospitality · Great Value',
    highlights: ['Family Welcome', 'Clean Rooms', 'Central Location'],
    imageKey: 'hotelDiamondDining',
  },
  {
    name: 'Shiine Hotel',
    priceUsd: 62,
    subtitle: 'Business & Overnight Stay · Tidy Rooms · Central Access',
    highlights: ['Fast Check-In', 'Private Bath', 'Secure Stay'],
    imageKey: 'rentalHome',
  },
  {
    name: 'New Burco Hotel',
    priceUsd: 75,
    subtitle: 'Updated Modern Rooms · Meeting Access · Cafe & Dining',
    highlights: ['Refreshed Interiors', 'Free Wi-Fi', 'Restaurant'],
    imageKey: 'hotelGrandHaadi',
  },
  {
    name: 'Bootaan Hotel',
    priceUsd: 64,
    subtitle: 'Relaxed Lodging · Good Amenities · Friendly Staff',
    highlights: ['Comfortable Stay', 'Parking Space', '24/7 Desk'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'Burco Stars Hotel',
    priceUsd: 78,
    subtitle: 'Bright Contemporary Rooms · Lounge Seating · Business Ready',
    highlights: ['Modern Finish', 'Lounge Area', 'High-Speed Wi-Fi'],
    imageKey: 'hotelBaraarTwilight',
  },
  {
    name: 'Kulan Hotel',
    priceUsd: 68,
    subtitle: 'Gathering & Business Hotel · Clean Suites · Warm Hospitality',
    highlights: ['Meeting Friendly', 'On-Site Tea & Meals', 'Central Burco'],
    imageKey: 'hotelModernFacade',
  },
];

const JIGJIGA_ENTRIES: HotelSeedEntry[] = [
  {
    name: 'Duule Luxury Hotel',
    priceUsd: 130,
    subtitle: 'Upscale Luxury Stay · Executive Suites · Fine Dining & Events',
    highlights: ['Luxury Suites', 'Fine Dining', 'Airport Pickup'],
    imageKey: 'hotelBaraarTwilight',
  },
  {
    name: 'Amerah Palace Hotel',
    priceUsd: 125,
    subtitle: 'Grand Palace Interiors · Banquet & Conference Halls · Lounge',
    highlights: ['Palace Suites', 'Conference Center', 'Halal Restaurant'],
    imageKey: 'hotelGrandHaadi',
  },
  {
    name: 'Shamis Hotel & Suites',
    priceUsd: 118,
    subtitle: 'Serviced Suites · Family Rooms · Cafe & Business Desk',
    highlights: ['Spacious Suites', 'Family Friendly', 'High-Speed Wi-Fi'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Istanbul Plaza Hotel',
    priceUsd: 115,
    subtitle: 'Turkish-Inspired Hospitality · Plaza Dining · Central Jigjiga',
    highlights: ['Modern Plaza Design', 'Cafe & Restaurant', '24/7 Concierge'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Jigjiga International Hotel',
    priceUsd: 120,
    subtitle: 'Premier International Stay · Meeting Halls · Full Breakfast',
    highlights: ['International Standard', 'Breakfast Buffet', 'Event Halls'],
    imageKey: 'hotelGrandHaadi',
  },
  {
    name: 'Royal International Hotel',
    priceUsd: 115,
    subtitle: 'Refined Executive Rooms · Dining Terrace · Secure Parking',
    highlights: ['Executive Lounge', 'Secure Compound', 'Airport Shuttle'],
    imageKey: 'hotelBaraarTwilight',
  },
  {
    name: 'Sky Hotel & Suites',
    priceUsd: 112,
    subtitle: 'Elevated City Views · Contemporary Suites · Rooftop Lounge',
    highlights: ['City View Suites', 'Modern Lounge', 'Free Wi-Fi'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'ZM International Hotel',
    priceUsd: 105,
    subtitle: 'Business & Family Hotel · Dining Hall · Central Access',
    highlights: ['Business Ready', 'On-Site Dining', '24/7 Reception'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Hassan Wali Hotel',
    priceUsd: 90,
    subtitle: 'Established Jigjiga Landmark · Spacious Rooms · Restaurant',
    highlights: ['Central Location', 'Somali & Ethiopian Cuisine', 'Parking'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'Hamda Hotel',
    priceUsd: 88,
    subtitle: 'Warm Hospitality · Comfortable Rooms · Cafe & Dining',
    highlights: ['Family Rooms', 'Cafe Lounge', 'High-Speed Wi-Fi'],
    imageKey: 'hotelDiamondDining',
  },
  {
    name: 'Ramaas Hotel',
    priceUsd: 82,
    subtitle: 'Modern Comfort · Central District · Friendly Reception',
    highlights: ['Clean Interiors', 'Wi-Fi Included', 'Room Service'],
    imageKey: 'hotelLobbyLounge',
  },
  {
    name: 'Egan Hotel',
    priceUsd: 78,
    subtitle: 'Calm Guest Rooms · Dining Corner · Good Value Rates',
    highlights: ['Quiet Rooms', 'On-Site Meals', '24/7 Desk'],
    imageKey: 'rentalHome',
  },
  {
    name: 'Nogob Garden Hotel',
    priceUsd: 92,
    subtitle: 'Green Garden Courtyard · Relaxing Stay · Outdoor Dining',
    highlights: ['Garden Terrace', 'Outdoor Cafe', 'Family Friendly'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'SolKeb Hotel',
    priceUsd: 85,
    subtitle: 'Contemporary City Hotel · Business Suites · Fast Wi-Fi',
    highlights: ['Modern Suites', 'Business Desk', 'Secure Parking'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'City Crown Hotel',
    priceUsd: 95,
    subtitle: 'Prime Downtown Jigjiga · Stylish Rooms · Restaurant & Lounge',
    highlights: ['Downtown Access', 'Stylish Decor', 'Breakfast Option'],
    imageKey: 'hotelBaraarTwilight',
  },
  {
    name: 'Universal Hotel',
    priceUsd: 80,
    subtitle: 'Convenient Central Stay · Clean Rooms · Warm Service',
    highlights: ['Central Spot', 'Private Bath', '24/7 Reception'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Kulmiye Hotel',
    priceUsd: 72,
    subtitle: 'Welcoming Local Stay · Dining Nearby · Easy Transit',
    highlights: ['Friendly Staff', 'Clean Bedding', 'Free Wi-Fi'],
    imageKey: 'hotelLobbyLounge',
  },
  {
    name: 'Maryan Hotel',
    priceUsd: 70,
    subtitle: 'Family & Traveler Rooms · Calm Setting · Good Value',
    highlights: ['Family Welcome', 'Quiet Street', 'Room Service'],
    imageKey: 'rentalHome',
  },
  {
    name: 'Amoud Hotel',
    priceUsd: 76,
    subtitle: 'Comfortable City Lodging · Cafe Lounge · Central Access',
    highlights: ['Cafe Lounge', 'Modern Rooms', 'Secure Entry'],
    imageKey: 'hotelDiamondDining',
  },
  {
    name: 'Ayan Hotel',
    priceUsd: 72,
    subtitle: 'Neat Contemporary Rooms · Helpful Team · Great Location',
    highlights: ['Tidy Interiors', 'Fast Check-In', 'Wi-Fi Available'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'Bade Hotel',
    priceUsd: 65,
    subtitle: 'Practical Overnight Stay · Central Jigjiga · Affordable Rates',
    highlights: ['Value Pricing', 'Private Bath', '24/7 Support'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Barakat Hotel',
    priceUsd: 68,
    subtitle: 'Halal Friendly Hotel · Comfortable Rooms · Warm Hospitality',
    highlights: ['Halal Kitchen', 'Clean Rooms', 'Central District'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Blue Hotel',
    priceUsd: 74,
    subtitle: 'Fresh Modern Finish · Lounge Seating · Wi-Fi Included',
    highlights: ['Contemporary Decor', 'Lounge Area', 'Free Wi-Fi'],
    imageKey: 'hotelGrandHaadi',
  },
  {
    name: 'Bootada Salle Hotel',
    priceUsd: 62,
    subtitle: 'Simple & Reliable Stay · Friendly Reception · Value Rates',
    highlights: ['Budget Stay', 'Clean Facilities', 'Central Access'],
    imageKey: 'rentalHome',
  },
  {
    name: 'CabdiSamad Hotel',
    priceUsd: 64,
    subtitle: 'Quiet Neighborhood Hotel · Comfortable Beds · Room Service',
    highlights: ['Quiet Area', 'Comfortable Beds', '24/7 Desk'],
    imageKey: 'hotelLobbyLounge',
  },
  {
    name: 'Galool Hotel',
    priceUsd: 66,
    subtitle: 'Classic Jigjiga Hospitality · Local Meals · Cozy Rooms',
    highlights: ['Local Cuisine', 'Warm Service', 'Easy Parking'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'Horshagah Hotel',
    priceUsd: 62,
    subtitle: 'Accessible Town Stay · Clean Guest Rooms · Good Value',
    highlights: ['Town Access', 'Tidy Rooms', '24/7 Reception'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Sahal Hotel',
    priceUsd: 70,
    subtitle: 'Smooth Check-In · Comfortable Rooms · Central Jigjiga',
    highlights: ['Easy Check-In', 'Free Wi-Fi', 'Dining Nearby'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Sahra Hotel',
    priceUsd: 68,
    subtitle: 'Welcoming Guest Rooms · Cafe Corner · Family Friendly',
    highlights: ['Family Friendly', 'Cafe Corner', 'Secure Stay'],
    imageKey: 'hotelDiamondDining',
  },
  {
    name: 'New Wardheer Hotel',
    priceUsd: 72,
    subtitle: 'Refreshed Rooms · Spacious Layout · Ideal for Regional Trips',
    highlights: ['Updated Rooms', 'Spacious Suites', 'Parking Space'],
    imageKey: 'hotelBaraarTwilight',
  },
  {
    name: 'Hreed Hotel',
    priceUsd: 60,
    subtitle: 'Practical Comfort · Central Spot · Budget Friendly',
    highlights: ['Great Value', 'Private Bath', '24/7 Front Desk'],
    imageKey: 'rentalHome',
  },
  {
    name: 'Ilyas Hotel',
    priceUsd: 64,
    subtitle: 'Friendly Local Hotel · Clean Stay · Quick Town Transit',
    highlights: ['Central Transit', 'Clean Rooms', 'Warm Reception'],
    imageKey: 'hotelLobbyLounge',
  },
  {
    name: 'Basbaas Hotel & Restaurant',
    priceUsd: 78,
    subtitle: 'Popular Dining & Hotel · Signature Restaurant · Comfortable Rooms',
    highlights: ['Signature Restaurant', 'Lively Dining', 'Free Wi-Fi'],
    imageKey: 'hotelDiamondDining',
  },
  {
    name: '3H Hotel',
    priceUsd: 74,
    subtitle: 'Clean Modern Rooms · Convenient Access · Business & Leisure',
    highlights: ['Modern Look', 'Fast Wi-Fi', '24/7 Security'],
    imageKey: 'hotelGrandHaadi',
  },
  {
    name: 'Iman Hotel',
    priceUsd: 66,
    subtitle: 'Calm Family Lodging · Halal Meals · Central Neighborhood',
    highlights: ['Family Rooms', 'Halal Dining', 'Quiet Stay'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'Wendimamachoch Hotel',
    priceUsd: 65,
    subtitle: 'Welcoming Ethiopian Hospitality · Dining Hall · Value Stay',
    highlights: ['Dining Hall', 'Friendly Staff', 'Central Location'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Guleed Hotel',
    priceUsd: 76,
    subtitle: 'Trusted Jigjiga Stay · Spacious Rooms · Restaurant & Parking',
    highlights: ['Spacious Rooms', 'On-Site Dining', 'Secure Parking'],
    imageKey: 'hotelBaraarTwilight',
  },
];

const ADDIS_ABABA_ENTRIES: HotelSeedEntry[] = [
  {
    name: 'Ramada Addis',
    priceUsd: 165,
    subtitle: 'Bole District · International Brand · Spa, Gym & Airport Shuttle',
    highlights: ['Near Bole Airport', 'Breakfast Buffet', 'Free Airport Shuttle'],
    imageKey: 'hotelBaraarTwilight',
  },
  {
    name: 'Friendship International Hotel',
    priceUsd: 145,
    subtitle: 'Bole Road Flagship · Executive Suites · Restaurants & Events',
    highlights: ['Bole Road Access', 'Conference Halls', 'Health Club'],
    imageKey: 'hotelGrandHaadi',
  },
  {
    name: 'Dreamliner Hotel',
    priceUsd: 135,
    subtitle: 'Meskel Flower · Modern High-Rise · Rooftop & Fitness Center',
    highlights: ['City Panorama', 'Fitness & Spa', 'Airport Transfer'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Debredamo Hotel',
    priceUsd: 115,
    subtitle: 'Bole Sub-City · Classic Hospitality · Meeting Rooms & Dining',
    highlights: ['Central Bole', 'Meeting Venues', 'On-Site Restaurant'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Gatefam Hotel',
    priceUsd: 140,
    subtitle: 'Contemporary 4-Star Stay · Pool, Spa & International Dining',
    highlights: ['Swimming Pool', 'Spa & Sauna', 'Airport Pickup'],
    imageKey: 'hotelCourtyardTerrace',
  },
  {
    name: 'Mado Hotel',
    priceUsd: 120,
    subtitle: 'Bole Medhanialem · Boutique Style · Restaurant & Terrace',
    highlights: ['Boutique Suites', 'Restaurant & Cafe', 'Free Wi-Fi'],
    imageKey: 'hotelDiamondDining',
  },
  {
    name: 'The Hub Hotel',
    priceUsd: 130,
    subtitle: 'Sleek Business Hotel · Executive Floors · Fast Airport Link',
    highlights: ['Business Center', 'Modern Suites', 'Breakfast Included'],
    imageKey: 'hotelLobbyLounge',
  },
  {
    name: 'Best Western Plus Addis Ababa',
    priceUsd: 155,
    subtitle: 'Bole Medhanialem · Global Brand Standard · Airport Shuttle',
    highlights: ['International Brand', 'Gym & Dining', 'Airport Shuttle'],
    imageKey: 'hotelModernFacade',
  },
  {
    name: 'Best Western Plus Pearl Addis',
    priceUsd: 160,
    subtitle: 'Premium Pearl Wing · Spacious Suites · Event & Dining Facilities',
    highlights: ['Executive Suites', 'Full Breakfast', 'Concierge Desk'],
    imageKey: 'hotelBaraarTwilight',
  },
  {
    name: 'Azzeman Hotel',
    priceUsd: 138,
    subtitle: 'Bole Area · Upscale Interiors · Wellness & Dining Lounge',
    highlights: ['Spa & Wellness', 'Executive Lounge', 'High-Speed Wi-Fi'],
    imageKey: 'hotelGrandHaadi',
  },
  {
    name: 'Getfam Hotel',
    priceUsd: 148,
    subtitle: '5-Star Comfort · Heated Pool · Conference & Fine Dining',
    highlights: ['5-Star Amenities', 'Heated Pool', 'Airport Shuttle'],
    imageKey: 'bookingHotel',
  },
  {
    name: 'Bole Ambassador Hotel',
    priceUsd: 142,
    subtitle: 'Minutes from Bole Airport · Classic Suites · Dining & Bar',
    highlights: ['5 Min to Airport', 'Meeting Halls', 'Breakfast Buffet'],
    imageKey: 'hotelLuxurySuite',
  },
  {
    name: 'Daisy Hotel',
    priceUsd: 105,
    subtitle: 'Comfortable Boutique Stay · Quiet Location · Cafe & Dining',
    highlights: ['Cozy Boutique', 'Quiet Street', 'Free Wi-Fi'],
    imageKey: 'hotelDiamondDining',
  },
  {
    name: 'Point Central Hotel',
    priceUsd: 112,
    subtitle: 'Central Addis Access · Modern Rooms · Business Friendly',
    highlights: ['Central Location', 'Modern Rooms', '24/7 Reception'],
    imageKey: 'hotelLobbyLounge',
  },
  {
    name: 'Inter Luxury Hotel',
    priceUsd: 175,
    subtitle: 'Kazanchis Diplomatic Hub · Luxury Pool, Spa & Fine Dining',
    highlights: ['Kazanchis Hub', 'Luxury Pool & Spa', 'Executive Suites'],
    imageKey: 'hotelBaraarTwilight',
  },
];

export function buildPartnerHotels(images: HotelImagePool): DivisionCatalogItem[] {
  return [
    ...mapHotelList(
      'brb',
      'Berbera',
      'Berbera, Somaliland',
      'Berbera',
      3,
      BERBERA_ENTRIES,
      images
    ),
    ...mapHotelList(
      'brc',
      'Burco',
      'Burco, Somaliland',
      'Burco',
      3,
      BURCO_ENTRIES,
      images
    ),
    ...mapHotelList(
      'jij',
      'Jigjiga',
      'Jigjiga, Ethiopia',
      'Jigjiga',
      3,
      JIGJIGA_ENTRIES,
      images
    ),
    ...mapHotelList(
      'add',
      'Addis Ababa',
      'Addis Ababa, Ethiopia',
      'Addis Ababa',
      4,
      ADDIS_ABABA_ENTRIES,
      images
    ),
  ];
}
