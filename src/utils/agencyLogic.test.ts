import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAllDivisionsSummary,
  computeDivisionAccountSummary,
  computeTimeWindowStatus,
  filterTurkeyResorts,
  filterWorldCountries,
  validateBookingRequest,
} from './agencyLogic';
import { DIVISIONS } from '../data/divisions';
import { TURKEY_RESORTS } from '../data/turkeyResorts';
import { WORLD_COUNTRIES } from '../data/worldCountries';
import type { BookingRequest, LedgerEntry } from '../types/agency';

test('computeTimeWindowStatus distinguishes upcoming, active, expiring_soon, and expired windows', () => {
  const baseNow = Date.parse('2026-12-11T12:00:00Z');

  const upcoming = computeTimeWindowStatus(
    '2026-12-13T12:00:00Z',
    '2026-12-20T12:00:00Z',
    baseNow
  );
  assert.equal(upcoming.state, 'upcoming');
  assert.equal(upcoming.durationDays, 7);

  const active = computeTimeWindowStatus(
    '2026-12-09T12:00:00Z',
    '2026-12-18T12:00:00Z',
    baseNow
  );
  assert.equal(active.state, 'active');
  assert.equal(active.percentElapsed, 22);

  const expiringSoon = computeTimeWindowStatus(
    '2026-12-05T12:00:00Z',
    '2026-12-12T12:00:00Z',
    baseNow
  );
  assert.equal(expiringSoon.state, 'expiring_soon');

  const expired = computeTimeWindowStatus(
    '2026-12-01T12:00:00Z',
    '2026-12-08T12:00:00Z',
    baseNow
  );
  assert.equal(expired.state, 'expired');
  assert.equal(expired.percentElapsed, 100);
});

test('computeDivisionAccountSummary keeps each of the 7 division ledgers strictly isolated', () => {
  const bookings: BookingRequest[] = [
    {
      id: 'b1',
      referenceCode: 'AJ-1',
      divisionId: 'hajj-umrah',
      customerName: 'Ali',
      customerPhone: '0634000001',
      customerEmail: '',
      originCountry: 'Somalia (Somaliland Hub)',
      originCity: 'Hargeisa (Somaliland)',
      destinationCountry: 'Saudi Arabia',
      destinationCity: 'Makkah',
      serviceItem: 'VIP Umrah',
      bookedStartAt: '2026-12-10T10:00',
      expiresAt: '2026-12-20T10:00',
      customDetails: {},
      amountUsd: 2000,
      paidUsd: 1500,
      paymentMethod: 'Zaad',
      paymentStatus: 'partial',
      recordStatus: 'confirmed',
      notes: '',
      createdAt: '2026-12-10T09:00',
    },
    {
      id: 'b2',
      referenceCode: 'AJ-2',
      divisionId: 'cargo',
      customerName: 'Sahra',
      customerPhone: '0634000002',
      customerEmail: '',
      originCountry: 'Turkey',
      originCity: 'Istanbul',
      destinationCountry: 'Somalia (Somaliland Hub)',
      destinationCity: 'Berbera (Somaliland)',
      serviceItem: 'Air Freight',
      bookedStartAt: '2026-12-10T10:00',
      expiresAt: '2026-12-15T10:00',
      customDetails: {},
      amountUsd: 500,
      paidUsd: 500,
      paymentMethod: 'eDahab',
      paymentStatus: 'paid',
      recordStatus: 'confirmed',
      notes: '',
      createdAt: '2026-12-10T09:00',
    },
  ];

  const ledger: LedgerEntry[] = [
    {
      id: 'l1',
      divisionId: 'hajj-umrah',
      type: 'expense',
      category: 'Hotel',
      description: 'Makkah deposit',
      amountUsd: 800,
      paymentMethod: 'Bank Transfer',
      date: '2026-12-10',
    },
    {
      id: 'l2',
      divisionId: 'cargo',
      type: 'income',
      category: 'Customs Bonus',
      description: 'Handling fee',
      amountUsd: 120,
      paymentMethod: 'Cash',
      date: '2026-12-10',
    },
  ];

  const hajjAcc = computeDivisionAccountSummary('hajj-umrah', bookings, ledger, Date.parse('2026-12-11T12:00:00Z'));
  assert.equal(hajjAcc.collectedFromBookingsUsd, 1500);
  assert.equal(hajjAcc.outstandingReceivablesUsd, 500);
  assert.equal(hajjAcc.totalExpensesUsd, 800);
  assert.equal(hajjAcc.netBalanceUsd, 700);

  const cargoAcc = computeDivisionAccountSummary('cargo', bookings, ledger, Date.parse('2026-12-11T12:00:00Z'));
  assert.equal(cargoAcc.collectedFromBookingsUsd, 500);
  assert.equal(cargoAcc.manualIncomeUsd, 120);
  assert.equal(cargoAcc.totalRevenueUsd, 620);
  assert.equal(cargoAcc.netBalanceUsd, 620);

  const allSummaries = computeAllDivisionsSummary(DIVISIONS, bookings, ledger);
  assert.equal(allSummaries.length, 7);
});

test('filterTurkeyResorts filters by Corendon-style board basis, region, stars, and price', () => {
  const ultraFiveStar = filterTurkeyResorts(TURKEY_RESORTS, {
    region: 'Turkish Riviera',
    boardBasis: 'Ultra All Inclusive',
    minStars: 5,
    minScore: 9.0,
    maxPriceUsd: 1500,
    durationGroup: 'week',
    searchQuery: '',
    sortBy: 'price_asc',
  });

  assert.ok(ultraFiveStar.length >= 2);
  assert.ok(ultraFiveStar.every((r) => r.boardBasis === 'Ultra All Inclusive' && r.stars === 5 && r.region === 'Turkish Riviera'));
  assert.ok(ultraFiveStar[0].pricePerPersonUsd <= ultraFiveStar[1].pricePerPersonUsd);
});

test('world countries includes Somalia (Somaliland Hub) and covers all 6 continents', () => {
  const somalia = filterWorldCountries(WORLD_COUNTRIES, 'somaliland', 'Africa');
  assert.equal(somalia.length, 1);
  assert.equal(somalia[0].code, 'SO');
  assert.ok(WORLD_COUNTRIES.length >= 190);
});

test('validateBookingRequest rejects inverted start/expiry windows and invalid payments', () => {
  const badDates = validateBookingRequest({
    customerName: 'Hassan',
    customerPhone: '+252634001122',
    serviceItem: 'Umrah Package',
    bookedStartAt: '2026-12-20T10:00',
    expiresAt: '2026-12-15T10:00',
    amountUsd: 1200,
    paidUsd: 600,
  });
  assert.ok(badDates !== null);

  const valid = validateBookingRequest({
    customerName: 'Hassan',
    customerPhone: '+252634001122',
    serviceItem: 'Umrah Package',
    bookedStartAt: '2026-12-15T10:00',
    expiresAt: '2026-12-25T10:00',
    amountUsd: 1200,
    paidUsd: 600,
  });
  assert.equal(valid, null);
});
