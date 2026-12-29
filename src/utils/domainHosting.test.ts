import test from 'node:test';
import assert from 'node:assert/strict';
import { DIVISIONS } from '../data/divisions';
import {
  DEFAULT_DOMAIN_HOSTING_CONFIG,
  buildCanonicalOrigin,
  buildCanonicalPageUrl,
  generateDnsRecords,
  generateHostingConfigSnippet,
  generateRobotsTxt,
  generateSitemapXml,
  normalizeDomain,
} from './domainHosting';
import { convertUsdToCurrency, formatCurrency, pickLang } from './international';

test('normalizeDomain strips protocol, www, paths, and ports cleanly', () => {
  assert.equal(normalizeDomain('https://www.aljazeeratravel.com/booking?x=1'), 'aljazeeratravel.com');
  assert.equal(normalizeDomain('http://AlJazeeraTravel.so:3000/'), 'aljazeeratravel.so');
  assert.equal(normalizeDomain('invalid'), DEFAULT_DOMAIN_HOSTING_CONFIG.primaryDomain);
});

test('buildCanonicalOrigin respects apex vs www canonical mode', () => {
  assert.equal(
    buildCanonicalOrigin({ ...DEFAULT_DOMAIN_HOSTING_CONFIG, primaryDomain: 'aljazeeratravel.com', canonicalMode: 'apex' }),
    'https://aljazeeratravel.com'
  );
  assert.equal(
    buildCanonicalOrigin({ ...DEFAULT_DOMAIN_HOSTING_CONFIG, primaryDomain: 'aljazeeratravel.com', canonicalMode: 'www' }),
    'https://www.aljazeeratravel.com'
  );
});

test('generateDnsRecords includes provider routing plus Google verification and SPF TXT records', () => {
  const cfRecords = generateDnsRecords({
    ...DEFAULT_DOMAIN_HOSTING_CONFIG,
    hostingProvider: 'cloudflare',
    googleVerificationToken: 'abc123verify',
  });
  assert.ok(cfRecords.some((r) => r.type === 'CNAME' && r.host === '@'));
  assert.ok(cfRecords.some((r) => r.type === 'TXT' && r.value === 'google-site-verification=abc123verify'));

  const vercelRecords = generateDnsRecords({
    ...DEFAULT_DOMAIN_HOSTING_CONFIG,
    hostingProvider: 'vercel',
  });
  assert.ok(vercelRecords.some((r) => r.type === 'A' && r.value === '76.76.21.21'));
});

test('generateRobotsTxt and generateSitemapXml produce valid Google-ready crawl files for all 7 divisions', () => {
  const cfg = {
    ...DEFAULT_DOMAIN_HOSTING_CONFIG,
    primaryDomain: 'aljazeeratravel.com',
  };
  const robots = generateRobotsTxt(cfg);
  assert.ok(robots.includes('User-agent: Googlebot'));
  assert.ok(robots.includes('Sitemap: https://aljazeeratravel.com/sitemap.xml'));

  const sitemap = generateSitemapXml(cfg, DIVISIONS, '2026-12-11');
  assert.ok(sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(sitemap.includes('https://aljazeeratravel.com/?section=turkey'));
  assert.ok(sitemap.includes('https://aljazeeratravel.com/?section=countries'));
  assert.ok(sitemap.includes('hreflang="so"'));
  assert.ok(sitemap.includes('hreflang="ar"'));
  assert.ok(sitemap.includes('hreflang="tr"'));
  for (const div of DIVISIONS) {
    assert.ok(sitemap.includes(`division=${div.id}`), `Missing division ${div.id} in sitemap`);
  }
});

test('generateHostingConfigSnippet generates provider-specific configs and canonical URLs', () => {
  const vercelSnippet = generateHostingConfigSnippet({
    ...DEFAULT_DOMAIN_HOSTING_CONFIG,
    hostingProvider: 'vercel',
  });
  assert.equal(vercelSnippet.filename, 'vercel.json');
  assert.ok(vercelSnippet.content.includes('/index.html'));

  assert.equal(
    buildCanonicalPageUrl('https://aljazeeratravel.com', 'divisions', 'cargo'),
    'https://aljazeeratravel.com/?section=divisions&division=cargo'
  );
});

test('international currency conversion and multilingual pickLang helper work accurately', () => {
  assert.equal(formatCurrency(1000, 'USD'), '$1,000');
  assert.equal(formatCurrency(100, 'EUR'), '€92');
  assert.equal(convertUsdToCurrency(100, 'SAR'), 375);
  assert.equal(
    pickLang('tr', { so: 'Somali', en: 'English', ar: 'Arabic', tr: 'Türkçe' }),
    'Türkçe'
  );
  assert.equal(
    pickLang('ar', { so: 'Somali', en: 'English', ar: 'العربية' }),
    'العربية'
  );
});
