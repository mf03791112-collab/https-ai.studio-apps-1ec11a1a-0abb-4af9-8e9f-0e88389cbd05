import test from 'node:test';
import assert from 'node:assert/strict';
import { DIVISIONS } from '../data/divisions';
import {
  buildMerchantQrPayload,
  generateQrMatrix,
  getDivisionMerchantProfile,
  parseMerchantScanPayload,
} from './merchantScan';

test('each of the 7 divisions has a distinct merchant shortcode and USSD dial string', () => {
  const codes = new Set<string>();
  for (const div of DIVISIONS) {
    const profile = getDivisionMerchantProfile(div, 250);
    codes.add(profile.merchantCode);
    assert.ok(profile.zaadUssd.includes(`*880*${profile.merchantCode}*250#`));
    assert.ok(profile.edahabUssd.includes(`*110*${profile.merchantCode}*250#`));
  }
  assert.equal(codes.size, 7);
});

test('buildMerchantQrPayload and parseMerchantScanPayload round-trip and enforce division isolation', () => {
  const cargo = DIVISIONS.find((d) => d.id === 'cargo')!;
  const payload = buildMerchantQrPayload(cargo, 370, 'AJ-CRG-201');

  const validParsed = parseMerchantScanPayload(payload, 'ACC-02-CARGO');
  assert.equal(validParsed.valid, true);
  assert.equal(validParsed.amountUsd, 370);
  assert.equal(validParsed.merchantCode, '4012');
  assert.equal(validParsed.referenceCode, 'AJ-CRG-201');

  const wrongDivision = parseMerchantScanPayload(payload, 'ACC-01-HAJJ');
  assert.equal(wrongDivision.valid, false);
});

test('parseMerchantScanPayload accepts Zaad/eDahab USSD merchant slips', () => {
  const parsed = parseMerchantScanPayload('*880*4011*1650#');
  assert.equal(parsed.valid, true);
  assert.equal(parsed.merchantCode, '4011');
  assert.equal(parsed.amountUsd, 1650);
});

test('generateQrMatrix produces deterministic 21x21 boolean grid with corner finder patterns', () => {
  const m1 = generateQrMatrix('AJ-MERCHANT|ACC-02-CARGO|4012|370|REF:AJ-CRG-201');
  const m2 = generateQrMatrix('AJ-MERCHANT|ACC-02-CARGO|4012|370|REF:AJ-CRG-201');
  assert.equal(m1.length, 21);
  assert.equal(m1[0].length, 21);
  assert.deepEqual(m1, m2);
  // Top-left finder corners are filled
  assert.equal(m1[0][0], true);
  assert.equal(m1[3][3], true);
});
