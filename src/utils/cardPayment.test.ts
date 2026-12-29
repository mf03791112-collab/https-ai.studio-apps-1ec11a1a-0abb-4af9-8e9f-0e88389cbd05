import test from 'node:test';
import assert from 'node:assert/strict';
import { DIVISIONS } from '../data/divisions';
import {
  buildCardTxId,
  buildMaskedPreviewDigits,
  DEMO_TEST_CARDS,
  detectCardBrand,
  formatCardNumber,
  formatExpiryInput,
  maskCardNumber,
  parseCardExpiry,
  passesLuhnCheck,
  validateCardPaymentInput,
} from './cardPayment';

test('detectCardBrand accurately identifies Visa and Mastercard BIN ranges', () => {
  assert.equal(detectCardBrand('4242 4242 4242 4242'), 'visa');
  assert.equal(detectCardBrand('5555 5555 5555 4444'), 'mastercard');
  assert.equal(detectCardBrand('5100 1234 1234 1234'), 'mastercard');
  assert.equal(detectCardBrand('2221 0000 0000 0009'), 'mastercard');
  assert.equal(detectCardBrand('2720 9999 9999 9999'), 'mastercard');
  assert.equal(detectCardBrand('3782 8224 6310 005'), null);
  assert.equal(detectCardBrand(''), null);
});

test('passesLuhnCheck validates Visa and Mastercard demo cards and rejects bad numbers', () => {
  assert.equal(passesLuhnCheck(DEMO_TEST_CARDS.visa.cardNumber), true);
  assert.equal(passesLuhnCheck(DEMO_TEST_CARDS.mastercard.cardNumber), true);
  assert.equal(passesLuhnCheck('4242 4242 4242 4243'), false);
  assert.equal(passesLuhnCheck('4242 4242'), false);
});

test('formatting helpers group digits and insert MM/YY slash', () => {
  assert.equal(formatCardNumber('424242424242424299'), '4242 4242 4242 4242');
  assert.equal(formatExpiryInput('1229'), '12/29');
  assert.equal(formatExpiryInput('08'), '08');
  assert.equal(maskCardNumber('4242'), '•••• •••• •••• 4242');
  assert.equal(buildMaskedPreviewDigits('4242424242424242'), '4242 •••• •••• 4242');
});

test('parseCardExpiry accepts future months and rejects past or invalid months', () => {
  const ref = new Date(2026, 11, 1); // Dec 2026
  assert.equal(parseCardExpiry('12/26', ref).valid, true);
  assert.equal(parseCardExpiry('01/29', ref).valid, true);
  assert.equal(parseCardExpiry('11/26', ref).valid, false);
  assert.equal(parseCardExpiry('13/29', ref).valid, false);
  assert.equal(parseCardExpiry('00/29', ref).valid, false);
  assert.equal(parseCardExpiry('1229', ref).valid, false);
});

test('validateCardPaymentInput validates brand match, Luhn, expiry, CVV, and amount', () => {
  const now = new Date(2026, 11, 1);

  const okVisa = validateCardPaymentInput({
    holderName: 'Cabdi Nuur',
    cardNumber: DEMO_TEST_CARDS.visa.cardNumber,
    expiry: '12/29',
    cvv: '424',
    amountUsd: 150,
    expectedBrand: 'visa',
    now,
  });
  assert.equal(okVisa.valid, true);
  assert.equal(okVisa.brand, 'visa');
  assert.equal(okVisa.last4, '4242');

  const wrongBrand = validateCardPaymentInput({
    holderName: 'Cabdi Nuur',
    cardNumber: DEMO_TEST_CARDS.visa.cardNumber,
    expiry: '12/29',
    cvv: '424',
    amountUsd: 150,
    expectedBrand: 'mastercard',
    now,
  });
  assert.equal(wrongBrand.valid, false);

  const badCvv = validateCardPaymentInput({
    holderName: 'Cabdi Nuur',
    cardNumber: DEMO_TEST_CARDS.mastercard.cardNumber,
    expiry: '10/29',
    cvv: '12',
    amountUsd: 150,
    now,
  });
  assert.equal(badCvv.valid, false);

  const zeroAmt = validateCardPaymentInput({
    holderName: 'Cabdi Nuur',
    cardNumber: DEMO_TEST_CARDS.mastercard.cardNumber,
    expiry: '10/29',
    cvv: '555',
    amountUsd: 0,
    now,
  });
  assert.equal(zeroAmt.valid, false);
});

test('buildCardTxId creates brand- and division-scoped transaction references', () => {
  const hajj = DIVISIONS[0];
  const txVisa = buildCardTxId('visa', hajj, '4242', 1650);
  const txMc = buildCardTxId('mastercard', hajj, '4444', 1650);
  assert.ok(txVisa.startsWith('VISA-01-4242-'));
  assert.ok(txMc.startsWith('MC-01-4444-'));
});
