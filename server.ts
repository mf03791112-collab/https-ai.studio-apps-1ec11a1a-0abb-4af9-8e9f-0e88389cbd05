import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

interface NormalizedAircraft {
  hex: string;
  flight: string;
  reg: string;
  type: string;
  desc: string;
  lat: number;
  lon: number;
  altFt: number;
  gsKts: number;
  trackDeg: number;
  baroRate: number;
  squawk: string;
  seenSec: number;
}

interface CacheEntry {
  timestamp: number;
  source: string;
  aircraft: NormalizedAircraft[];
}

const REGION_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 12000;
const GLOBAL_CACHE_TTL_MS = 30000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeRawAircraft(raw: Record<string, unknown>): NormalizedAircraft | null {
  const lat = Number(raw.lat);
  const lon = Number(raw.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;

  const altRaw = raw.alt_baro;
  const altFt = altRaw === 'ground' ? 0 : Number.isFinite(Number(altRaw)) ? Math.round(Number(altRaw)) : 0;
  const gsKts = Number.isFinite(Number(raw.gs)) ? Math.round(Number(raw.gs)) : 0;
  const trackDeg = Number.isFinite(Number(raw.track)) ? Math.round(Number(raw.track)) : 0;
  const baroRate = Number.isFinite(Number(raw.baro_rate)) ? Math.round(Number(raw.baro_rate)) : 0;
  const seenSec = Number.isFinite(Number(raw.seen_pos ?? raw.seen)) ? Number((raw.seen_pos ?? raw.seen)) : 0;

  return {
    hex: String(raw.hex ?? '').trim().toUpperCase(),
    flight: String(raw.flight ?? '').trim(),
    reg: String(raw.r ?? '').trim(),
    type: String(raw.t ?? '').trim(),
    desc: String(raw.desc ?? '').trim(),
    lat,
    lon,
    altFt,
    gsKts,
    trackDeg,
    baroRate,
    squawk: String(raw.squawk ?? '').trim(),
    seenSec: Math.round(seenSec * 10) / 10,
  };
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 5500): Promise<Record<string, unknown>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'AlJazeeraTravelRadar/1.0',
        Accept: 'application/json',
      },
    });
    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status}`);
    }
    return (await res.json()) as Record<string, unknown>;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLivePointAircraft(lat: number, lon: number, dist: number): Promise<CacheEntry> {
  const key = `${lat.toFixed(1)}_${lon.toFixed(1)}_${dist}`;
  const cached = REGION_CACHE.get(key);
  if (cached && cached.aircraft.length > 0 && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached;
  }

  const urls: Array<{ name: string; url: string }> = [
    { name: 'adsb.lol', url: `https://api.adsb.lol/v2/point/${lat.toFixed(2)}/${lon.toFixed(2)}/${dist}` },
    { name: 'adsb.fi', url: `https://opendata.adsb.fi/api/v2/lat/${lat.toFixed(2)}/lon/${lon.toFixed(2)}/dist/${dist}` },
  ];

  let lastError: unknown = null;
  for (const provider of urls) {
    try {
      const data = await fetchJsonWithTimeout(provider.url);
      const rawList = Array.isArray(data.ac)
        ? data.ac
        : Array.isArray(data.aircraft)
        ? data.aircraft
        : [];

      const aircraft: NormalizedAircraft[] = [];
      for (const item of rawList) {
        if (item && typeof item === 'object') {
          const norm = normalizeRawAircraft(item as Record<string, unknown>);
          if (norm) aircraft.push(norm);
        }
      }

      if (aircraft.length > 0 || !cached) {
        const entry: CacheEntry = {
          timestamp: Date.now(),
          source: provider.name,
          aircraft: aircraft.slice(0, 260),
        };
        if (aircraft.length > 0) {
          REGION_CACHE.set(key, entry);
        }
        return entry;
      }
    } catch (err) {
      lastError = err;
    }
  }

  if (cached) {
    return cached;
  }

  throw lastError ?? new Error('Unable to reach live ADS-B providers');
}

const GLOBAL_HUB_QUERIES: Array<{ lat: number; lon: number; dist: number }> = [
  { lat: 25.1, lon: 54.0, dist: 250 }, // Dubai & Gulf
  { lat: 21.6, lon: 39.2, dist: 250 }, // Jeddah / Makkah / Red Sea
  { lat: 41.0, lon: 29.0, dist: 250 }, // Istanbul & Turkey
  { lat: 8.5, lon: 43.0, dist: 250 },  // Horn of Africa & Addis
  { lat: 51.4, lon: 0.2, dist: 250 },  // London & NW Europe
];

async function fetchGlobalHubSnapshot(): Promise<CacheEntry> {
  const key = 'global_snapshot';
  const cached = REGION_CACHE.get(key);
  if (cached && cached.aircraft.length > 0 && Date.now() - cached.timestamp < GLOBAL_CACHE_TTL_MS) {
    return cached;
  }

  const seenHex = new Set<string>();
  const combined: NormalizedAircraft[] = [];
  const sources = new Set<string>();

  for (let i = 0; i < GLOBAL_HUB_QUERIES.length; i++) {
    const hub = GLOBAL_HUB_QUERIES[i];
    if (i > 0) await sleep(240);
    try {
      const result = await fetchLivePointAircraft(hub.lat, hub.lon, hub.dist);
      if (result.aircraft.length > 0) {
        sources.add(result.source);
        for (const ac of result.aircraft.slice(0, 75)) {
          if (!seenHex.has(ac.hex)) {
            seenHex.add(ac.hex);
            combined.push(ac);
          }
        }
      }
    } catch {
      // Skip single hub if upstream hiccups so other hubs still render live traffic
    }
  }

  if (combined.length === 0 && cached) {
    return cached;
  }

  const entry: CacheEntry = {
    timestamp: Date.now(),
    source: sources.size > 0 ? Array.from(sources).join(' + ') : 'adsb.lol',
    aircraft: combined,
  };
  if (combined.length > 0) {
    REGION_CACHE.set(key, entry);
  }
  return entry;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/radar/global', async (_req, res) => {
    try {
      const snapshot = await fetchGlobalHubSnapshot();
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        source: snapshot.source,
        updatedAt: snapshot.timestamp,
        count: snapshot.aircraft.length,
        aircraft: snapshot.aircraft,
      });
    } catch {
      res.status(502).json({
        ok: false,
        error: 'Live global radar feed temporarily unavailable.',
        aircraft: [],
      });
    }
  });

  app.get('/api/radar', async (req, res) => {
    const lat = Number(req.query.lat);
    const lon = Number(req.query.lon);
    const distRaw = Number(req.query.dist ?? 250);

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      res.status(400).json({ ok: false, error: 'Valid lat and lon parameters are required.' });
      return;
    }

    const clampedLat = Math.max(-90, Math.min(90, lat));
    const clampedLon = Math.max(-180, Math.min(180, lon));
    const clampedDist = Number.isFinite(distRaw) ? Math.max(25, Math.min(250, Math.round(distRaw))) : 250;

    try {
      const result = await fetchLivePointAircraft(clampedLat, clampedLon, clampedDist);
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        ok: true,
        source: result.source,
        updatedAt: result.timestamp,
        count: result.aircraft.length,
        aircraft: result.aircraft,
      });
    } catch {
      res.status(502).json({
        ok: false,
        error: 'Live radar feed temporarily unavailable.',
        aircraft: [],
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Al Jazeera Travel Agency server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
