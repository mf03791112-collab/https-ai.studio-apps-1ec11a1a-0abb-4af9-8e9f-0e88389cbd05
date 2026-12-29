import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeTripEstimate,
  convertBetweenCurrencies,
  evaluateExpression,
} from './calculatorLogic';

test('evaluateExpression handles arithmetic precedence and symbols', () => {
  const r1 = evaluateExpression('10 + 5 × 2');
  assert.equal(r1.ok, true);
  if (r1.ok) assert.equal(r1.value, 20);

  const r2 = evaluateExpression('(100 - 20) ÷ 4');
  assert.equal(r2.ok, true);
  if (r2.ok) assert.equal(r2.value, 20);

  const r3 = evaluateExpression('0.1 + 0.2');
  assert.equal(r3.ok, true);
  if (r3.ok) assert.equal(r3.value, 0.3);

  const r4 = evaluateExpression('200 * 15%');
  assert.equal(r4.ok, true);
  if (r4.ok) assert.equal(r4.value, 30);

  const r5 = evaluateExpression('-12 + 30');
  assert.equal(r5.ok, true);
  if (r5.ok) assert.equal(r5.value, 18);
});

test('evaluateExpression reports division by zero and malformed syntax', () => {
  const div0 = evaluateExpression('15 / 0');
  assert.equal(div0.ok, false);

  const bad = evaluateExpression('5 + * 2');
  assert.equal(bad.ok, false);
});

test('convertBetweenCurrencies converts accurately across platform currencies', () => {
  const eur = convertBetweenCurrencies(100, 'USD', 'EUR');
  assert.equal(Math.round(eur), 92);

  const usdFromSar = convertBetweenCurrencies(375, 'SAR', 'USD');
  assert.equal(Math.round(usdFromSar), 100);

  const roundTrip = convertBetweenCurrencies(250, 'AED', 'AED');
  assert.equal(roundTrip, 250);
});

test('computeTripEstimate applies discount and service fee accurately', () => {
  const est = computeTripEstimate({
    unitPrice: 100,
    quantity: 2,
    days: 3,
    discountPercent: 10,
    feePercent: 5,
    currency: 'USD',
  });
  assert.equal(est.subtotal, 600);
  assert.equal(est.discountAmount, 60);
  assert.equal(est.afterDiscount, 540);
  assert.equal(est.feeAmount, 27);
  assert.equal(est.total, 567);
  assert.equal(est.totalUsd, 567);
  assert.equal(est.perUnit, 283.5);
});
