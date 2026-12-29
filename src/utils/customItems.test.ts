import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCustomCatalogItem,
  buildCustomCountry,
  buildCustomTurkeyResort,
  mergeCountriesList,
  mergeDivisionCatalog,
  mergeTurkeyResorts,
  sanitizeImageUrl,
  validateCustomCatalogItem,
  validateCustomCountry,
  validateCustomTurkeyResort,
} from './customItems';
import type { DivisionCatalogItem, TurkeyResort, WorldCountry } from '../types/agency';

test('sanitizeImageUrl allows safe http/https and relative paths only', () => {
  assert.equal(sanitizeImageUrl('https://example.com/pic.jpg'), 'https://example.com/pic.jpg');
  assert.equal(sanitizeImageUrl('/assets/hotel.png'), '/assets/hotel.png');
  assert.equal(sanitizeImageUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeImageUrl('//evil.com/x.png'), undefined);
  assert.equal(sanitizeImageUrl('   '), undefined);
});

test('validateCustomCatalogItem and buildCustomCatalogItem create custom division entries', () => {
  assert.ok(
    validateCustomCatalogItem({
      title: '',
      subtitle: '',
      location: 'Hargeisa',
      priceUsd: 100,
      unitLabel: 'night',
      durationHintDays: 1,
      highlightsRaw: '',
    })
  );

  assert.ok(
    validateCustomCatalogItem({
      title: 'Grand Hotel',
      subtitle: 'VIP stay',
      location: 'Hargeisa',
      priceUsd: 0,
      unitLabel: 'night',
      durationHintDays: 1,
      highlightsRaw: '',
    })
  );

  const validInput = {
    title: 'Sea View Hotel',
    subtitle: 'Beachfront rooms & breakfast',
    location: 'Berbera, Somaliland',
    city: 'Berbera',
    priceUsd: 95,
    unitLabel: 'habeen',
    durationHintDays: 2,
    highlightsRaw: 'WiFi, Breakfast, Pool',
    imageUrl: 'https://example.com/seaview.jpg',
  };
  assert.equal(validateCustomCatalogItem(validInput), null);

  const built = buildCustomCatalogItem('booking-hotel', validInput, 'custom-1');
  assert.equal(built.id, 'custom-1');
  assert.equal(built.isCustom, true);
  assert.equal(built.city, 'Berbera');
  assert.deepEqual(built.highlights, ['WiFi', 'Breakfast', 'Pool']);

  const base: DivisionCatalogItem[] = [
    {
      id: 'base-1',
      title: 'Base Hotel',
      titleSo: 'Base Hotel',
      subtitle: 'Base',
      location: 'Hargeisa',
      priceUsd: 70,
      unitLabel: 'night',
      unitLabelSo: 'habeen',
      durationHintDays: 1,
      highlights: ['WiFi'],
    },
  ];
  const merged = mergeDivisionCatalog(base, [built]);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].id, 'custom-1');
});

test('validateCustomCountry prevents invalid ISO codes and duplicates', () => {
  const existing: WorldCountry[] = [
    {
      code: 'SO',
      name: 'Somalia',
      continent: 'Africa',
      visaSummary: 'Home',
      flightTimeFromHga: '0h',
    },
  ];

  assert.ok(
    validateCustomCountry(
      { code: 'SOM', name: 'Somalia', continent: 'Africa', visaSummary: 'x', flightTimeFromHga: '0h' },
      existing
    )
  );
  assert.ok(
    validateCustomCountry(
      { code: 'so', name: 'Somalia Copy', continent: 'Africa', visaSummary: 'x', flightTimeFromHga: '0h' },
      existing
    )
  );

  const valid = {
    code: 'gl',
    name: 'Greenland',
    continent: 'Americas' as const,
    featuredHub: 'Nuuk',
    visaSummary: 'Schengen / Special Permit',
    flightTimeFromHga: '16h 00m',
  };
  assert.equal(validateCustomCountry(valid, existing), null);

  const built = buildCustomCountry(valid);
  assert.equal(built.code, 'GL');
  assert.equal(built.isCustom, true);
  assert.equal(mergeCountriesList(existing, [built]).length, 2);
});

test('validateCustomTurkeyResort and buildCustomTurkeyResort build custom resorts cleanly', () => {
  assert.ok(
    validateCustomTurkeyResort({
      name: 'A',
      region: 'Turkish Riviera',
      subRegion: 'Antalya',
      stars: 5,
      boardBasis: 'Ultra All Inclusive',
      durationNights: 7,
      pricePerPersonUsd: 900,
      distanceToBeachMeters: 0,
      departureHub: 'Hargeisa',
      facilitiesRaw: 'Pool',
      summary: 'Great',
    })
  );

  const input = {
    name: 'Rixos Test Palace',
    region: 'Turkish Riviera' as const,
    subRegion: 'Belek, Antalya',
    stars: 5 as const,
    boardBasis: 'Ultra All Inclusive' as const,
    durationNights: 7,
    pricePerPersonUsd: 1100,
    distanceToBeachMeters: 50,
    departureHub: 'Hargeisa · Mogadishu',
    facilitiesRaw: 'Halal Buffet, Spa, Kids Club',
    summary: 'Luxury beachfront stay.',
  };
  assert.equal(validateCustomTurkeyResort(input), null);

  const built = buildCustomTurkeyResort(input, '/assets/resort.jpg', 'tr-custom-1');
  assert.equal(built.id, 'tr-custom-1');
  assert.equal(built.isCustom, true);
  assert.equal(built.originalPriceUsd, 1265);
  assert.equal(built.imageUrl, '/assets/resort.jpg');

  const base: TurkeyResort[] = [];
  assert.equal(mergeTurkeyResorts(base, [built]).length, 1);
});
