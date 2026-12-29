import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DIVISIONS } from '../data/divisions';
import {
  INITIAL_BOOKINGS,
  INITIAL_LEDGER_ENTRIES,
  INITIAL_PROMO_POSTS,
} from '../data/seedState';
import {
  extractCatalogCities,
  filterDivisionBookings,
  filterDivisionCatalog,
  filterDivisionLedger,
  filterDivisionPromos,
  filterDivisions,
  matchesSearchTerms,
} from './divisionSearch';

describe('divisionSearch pure helpers', () => {
  it('supports multi-token case-insensitive matching', () => {
    assert.equal(matchesSearchTerms(['Makkah Royal Umrah', 'Jeddah'], 'makkah jeddah'), true);
    assert.equal(matchesSearchTerms(['Makkah Royal Umrah', 'Jeddah'], 'makkah antalya'), false);
    assert.equal(matchesSearchTerms(['Anything'], '   '), true);
  });

  it('filters the 7 divisions by name, account code, catalog service, or merchant code', () => {
    const byVisa = filterDivisions(DIVISIONS, 'visa');
    assert.equal(byVisa.some((d) => d.id === 'travel-scholarship-health'), true);

    const byShowroom = filterDivisions(DIVISIONS, 'carwooyinka');
    assert.equal(byShowroom.some((d) => d.id === 'showroom-marketing'), true);

    const byCode = filterDivisions(DIVISIONS, 'ACC-02-CARGO');
    assert.equal(byCode.length, 1);
    assert.equal(byCode[0].id, 'cargo');

    const byCustomMeta = filterDivisions(DIVISIONS, '904108', (d) =>
      d.id === 'travel-scholarship-health' ? ['904108'] : []
    );
    assert.equal(byCustomMeta.length, 1);
    assert.equal(byCustomMeta[0].id, 'travel-scholarship-health');

    assert.equal(filterDivisions(DIVISIONS, '').length, 7);
  });

  it('filters and sorts division catalog packages by price', () => {
    const hajj = DIVISIONS.find((d) => d.id === 'hajj-umrah')!;
    const asc = filterDivisionCatalog(hajj.catalog, '', 'price-asc');
    assert.ok(asc[0].priceUsd <= asc[asc.length - 1].priceUsd);

    const desc = filterDivisionCatalog(hajj.catalog, '', 'price-desc');
    assert.ok(desc[0].priceUsd >= desc[desc.length - 1].priceUsd);

    const narrow = filterDivisionCatalog(hajj.catalog, 'Makkah');
    assert.ok(narrow.length > 0);
    assert.equal(filterDivisionCatalog(hajj.catalog, 'nonexistent-xyz-term').length, 0);
  });

  it('filters division promo posts by query and published status', () => {
    const allPublished = filterDivisionPromos(INITIAL_PROMO_POSTS, '', 'published');
    assert.ok(allPublished.every((p) => p.published));

    const turkey = filterDivisionPromos(INITIAL_PROMO_POSTS, 'Antalya', 'all');
    assert.ok(turkey.length >= 1);
    assert.ok(turkey.some((p) => p.divisionId === 'travel-scholarship-health'));
  });

  it('filters bookings across reference, customer, custom details, and payment status', () => {
    const all = filterDivisionBookings(INITIAL_BOOKINGS, '', 'all');
    assert.equal(all.length, INITIAL_BOOKINGS.length);

    const unpaid = filterDivisionBookings(INITIAL_BOOKINGS, '', 'unpaid');
    assert.ok(unpaid.every((b) => b.paymentStatus !== 'paid'));

    const sample = INITIAL_BOOKINGS[0];
    const byRef = filterDivisionBookings(INITIAL_BOOKINGS, sample.referenceCode, 'all');
    assert.equal(byRef.length, 1);
    assert.equal(byRef[0].id, sample.id);
  });

  it('filters ledger entries by text query and income/expense type', () => {
    const expenses = filterDivisionLedger(INITIAL_LEDGER_ENTRIES, '', 'expense');
    assert.ok(expenses.every((l) => l.type === 'expense'));

    const incomes = filterDivisionLedger(INITIAL_LEDGER_ENTRIES, '', 'income');
    assert.ok(incomes.every((l) => l.type === 'income'));

    const sample = INITIAL_LEDGER_ENTRIES[0];
    const matched = filterDivisionLedger(INITIAL_LEDGER_ENTRIES, sample.category, 'all');
    assert.ok(matched.some((l) => l.id === sample.id));
  });

  it('extracts all 6 Booking Hotels cities with exact partner hotel counts and supports city filtering', () => {
    const hotels = DIVISIONS.find((d) => d.id === 'booking-hotel')!;
    const cities = extractCatalogCities(hotels.catalog);
    const cityMap = Object.fromEntries(cities.map((c) => [c.city, c.count]));

    assert.equal(cityMap['Hargeysa'], 8);
    assert.equal(cityMap['Berbera'], 22);
    assert.equal(cityMap['Burco'], 26);
    assert.equal(cityMap['Jigjiga'], 37);
    assert.equal(cityMap['Addis Ababa'], 15);
    assert.equal(cityMap['Dubai'], 1);
    assert.equal(hotels.catalog.length, 109);

    const berberaSeaside = filterDivisionCatalog(hotels.catalog, 'Seaside', 'featured', 'Berbera');
    assert.equal(berberaSeaside.length, 1);
    assert.equal(berberaSeaside[0].title, 'Berbera Seaside Resort');

    const burcoMiir = filterDivisionCatalog(hotels.catalog, 'MIIR', 'featured', 'Burco');
    assert.equal(burcoMiir.length, 1);

    const jigjigaDuule = filterDivisionCatalog(hotels.catalog, 'Duule', 'featured', 'Jigjiga');
    assert.equal(jigjigaDuule.length, 1);

    const addisInter = filterDivisionCatalog(hotels.catalog, 'Inter Luxury', 'featured', 'Addis Ababa');
    assert.equal(addisInter.length, 1);

    assert.equal(filterDivisionCatalog(hotels.catalog, 'Inter Luxury', 'featured', 'Burco').length, 0);
  });
});
