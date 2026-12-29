import type { DivisionConfig, DivisionId, LanguageCode, MainSection } from '../types/agency';
import type { CurrencyCode } from './international';

export type HostingProviderId = 'cloudflare' | 'vercel' | 'cloud-run' | 'cpanel-nginx';
export type CanonicalMode = 'apex' | 'www';

export interface DomainHostingConfig {
  primaryDomain: string;
  canonicalMode: CanonicalMode;
  hostingProvider: HostingProviderId;
  googleVerificationToken: string;
  googleAnalyticsId: string;
  supportEmail: string;
  supportPhone: string;
  defaultLanguage: LanguageCode;
  defaultCurrency: CurrencyCode;
}

export interface DnsRecordSpec {
  type: 'A' | 'AAAA' | 'CNAME' | 'TXT';
  host: string;
  value: string;
  ttl: string;
  purpose: string;
}

export const DEFAULT_DOMAIN_HOSTING_CONFIG: DomainHostingConfig = {
  primaryDomain: 'aljazeeratravel.com',
  canonicalMode: 'apex',
  hostingProvider: 'cloudflare',
  googleVerificationToken: '',
  googleAnalyticsId: '',
  supportEmail: 'bookings@aljazeeratravel.com',
  supportPhone: '+252 63 400 1122',
  defaultLanguage: 'so',
  defaultCurrency: 'USD',
};

export function normalizeDomain(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split('?')[0]
    .split('#')[0]
    .replace(/:\d+$/, '')
    .replace(/[^a-z0-9.-]/g, '');

  if (!cleaned || !cleaned.includes('.')) {
    return DEFAULT_DOMAIN_HOSTING_CONFIG.primaryDomain;
  }
  return cleaned;
}

export function buildCanonicalOrigin(config: DomainHostingConfig): string {
  const apex = normalizeDomain(config.primaryDomain);
  const host = config.canonicalMode === 'www' ? `www.${apex}` : apex;
  return `https://${host}`;
}

export function buildCanonicalPageUrl(
  origin: string,
  section: MainSection,
  divisionId?: DivisionId
): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  if (section === 'home') {
    return `${cleanOrigin}/`;
  }
  if (section === 'divisions' && divisionId) {
    return `${cleanOrigin}/?section=divisions&division=${encodeURIComponent(divisionId)}`;
  }
  if (section === 'divisions') {
    return `${cleanOrigin}/?section=divisions`;
  }
  return `${cleanOrigin}/?section=${encodeURIComponent(section)}`;
}

export function generateDnsRecords(config: DomainHostingConfig): DnsRecordSpec[] {
  const apex = normalizeDomain(config.primaryDomain);
  const records: DnsRecordSpec[] = [];

  if (config.hostingProvider === 'cloudflare') {
    records.push(
      {
        type: 'CNAME',
        host: '@',
        value: 'al-jazeera-travel.pages.dev',
        ttl: 'Auto (Proxied)',
        purpose: 'Apex domain to Cloudflare Pages global edge CDN + Free Universal SSL',
      },
      {
        type: 'CNAME',
        host: 'www',
        value: config.canonicalMode === 'www' ? 'al-jazeera-travel.pages.dev' : apex,
        ttl: 'Auto (Proxied)',
        purpose:
          config.canonicalMode === 'www'
            ? 'Primary www host'
            : `Redirect www.${apex} -> ${apex} (301 canonical)`,
      }
    );
  } else if (config.hostingProvider === 'vercel') {
    records.push(
      {
        type: 'A',
        host: '@',
        value: '76.76.21.21',
        ttl: '300',
        purpose: 'Apex domain to Vercel Global Edge Network',
      },
      {
        type: 'CNAME',
        host: 'www',
        value: 'cname.vercel-dns.com',
        ttl: '300',
        purpose: 'WWW subdomain to Vercel Edge SSL',
      }
    );
  } else if (config.hostingProvider === 'cloud-run') {
    records.push(
      {
        type: 'A',
        host: '@',
        value: '216.239.32.21',
        ttl: '3600',
        purpose: 'Google Cloud Run custom domain Load Balancer IPv4 (1 of 4 A records)',
      },
      {
        type: 'AAAA',
        host: '@',
        value: '2001:4860:4802:32::15',
        ttl: '3600',
        purpose: 'Google Cloud Run global IPv6 routing',
      },
      {
        type: 'CNAME',
        host: 'www',
        value: 'ghs.googlehosted.com',
        ttl: '3600',
        purpose: 'Google Cloud Run managed SSL for www subdomain',
      }
    );
  } else {
    records.push(
      {
        type: 'A',
        host: '@',
        value: 'YOUR_SERVER_PUBLIC_IPV4',
        ttl: '300',
        purpose: 'Point apex domain to VPS / cPanel Nginx origin server',
      },
      {
        type: 'CNAME',
        host: 'www',
        value: apex,
        ttl: '300',
        purpose: 'Alias www subdomain to apex host',
      }
    );
  }

  const verificationToken = config.googleVerificationToken.trim() || 'REPLACE_WITH_GOOGLE_SEARCH_CONSOLE_TOKEN';
  records.push({
    type: 'TXT',
    host: '@',
    value: `google-site-verification=${verificationToken}`,
    ttl: '300',
    purpose: 'Google Search Console domain ownership verification',
  });

  records.push({
    type: 'TXT',
    host: '@',
    value: `v=spf1 include:_spf.google.com ~all`,
    ttl: '3600',
    purpose: `Authorizes international agency email (${config.supportEmail || `bookings@${apex}`})`,
  });

  return records;
}

export function generateRobotsTxt(config: DomainHostingConfig): string {
  const origin = buildCanonicalOrigin(config);
  return [
    '# Al Jazeera Travel Agency — Global Search Indexing Policy',
    'User-agent: *',
    'Allow: /',
    '',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
  ].join('\n');
}

export function generateSitemapXml(
  config: DomainHostingConfig,
  divisions: DivisionConfig[],
  lastMod: string = '2026-12-11'
): string {
  const origin = buildCanonicalOrigin(config);
  const urls: Array<{ loc: string; priority: string; changefreq: string }> = [
    { loc: `${origin}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${origin}/?section=turkey`, priority: '0.9', changefreq: 'daily' },
    { loc: `${origin}/?section=countries`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${origin}/?section=accounts`, priority: '0.6', changefreq: 'weekly' },
  ];

  for (const div of divisions) {
    urls.push({
      loc: `${origin}/?section=divisions&division=${encodeURIComponent(div.id)}`,
      priority: '0.85',
      changefreq: 'weekly',
    });
  }

  const escapeXml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  const urlNodes = urls
    .map((u) => {
      const separator = u.loc.includes('?') ? '&' : '?';
      const alternates = ['so', 'en', 'ar', 'tr']
        .map(
          (lng) =>
            `    <xhtml:link rel="alternate" hreflang="${lng}" href="${escapeXml(`${u.loc}${separator}lang=${lng}`)}" />`
        )
        .join('\n');

      return [
        '  <url>',
        `    <loc>${escapeXml(u.loc)}</loc>`,
        `    <lastmod>${lastMod}</lastmod>`,
        `    <changefreq>${u.changefreq}</changefreq>`,
        `    <priority>${u.priority}</priority>`,
        alternates,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(u.loc)}" />`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    urlNodes,
    '</urlset>',
  ].join('\n');
}

export function generateHostingConfigSnippet(config: DomainHostingConfig): {
  filename: string;
  content: string;
} {
  const origin = buildCanonicalOrigin(config);
  const apex = normalizeDomain(config.primaryDomain);

  if (config.hostingProvider === 'vercel') {
    return {
      filename: 'vercel.json',
      content: JSON.stringify(
        {
          $schema: 'https://openapi.vercel.sh/vercel.json',
          cleanUrls: true,
          trailingSlash: false,
          rewrites: [{ source: '/(.*)', destination: '/index.html' }],
          headers: [
            {
              source: '/(.*)',
              headers: [
                { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains; preload' },
                { key: 'X-Content-Type-Options', value: 'nosniff' },
                { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
              ],
            },
          ],
        },
        null,
        2
      ),
    };
  }

  if (config.hostingProvider === 'cpanel-nginx') {
    return {
      filename: 'nginx.conf',
      content: [
        'server {',
        '  listen 443 ssl http2;',
        `  server_name ${apex} www.${apex};`,
        '  root /var/www/aljazeeratravel/dist;',
        '  index index.html;',
        '',
        '  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;',
        '  add_header X-Content-Type-Options "nosniff" always;',
        '  add_header Referrer-Policy "strict-origin-when-cross-origin" always;',
        '',
        '  location / {',
        '    try_files $uri $uri/ /index.html;',
        '  }',
        '',
        '  location ~* \\.(js|css|png|jpg|jpeg|svg|woff2)$ {',
        '    expires 30d;',
        '    add_header Cache-Control "public, immutable";',
        '  }',
        '}',
      ].join('\n'),
    };
  }

  if (config.hostingProvider === 'cloud-run') {
    return {
      filename: 'cloud-run-domain.sh',
      content: [
        '# Build production bundle and map international custom domain on Google Cloud Run',
        'npm run build',
        `gcloud beta run domain-mappings create --service al-jazeera-travel --domain ${apex} --region europe-west1`,
        `# Verify canonical origin: ${origin}`,
      ].join('\n'),
    };
  }

  return {
    filename: 'public/_headers',
    content: [
      `# Cloudflare Pages / Netlify Global Edge Headers (${origin})`,
      '/*',
      '  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload',
      '  X-Content-Type-Options: nosniff',
      '  Referrer-Policy: strict-origin-when-cross-origin',
      '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
      '',
      '/assets/*',
      '  Cache-Control: public, max-age=31536000, immutable',
      '',
      '/sitemap.xml',
      '  Content-Type: application/xml; charset=utf-8',
      '  Cache-Control: public, max-age=3600',
      '',
      '/robots.txt',
      '  Content-Type: text/plain; charset=utf-8',
      '  Cache-Control: public, max-age=3600',
    ].join('\n'),
  };
}
