import L from 'leaflet';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  ExternalLink,
  Maximize2,
  Minimize2,
  Pause,
  Plane,
  Play,
  Radar,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import {
  AIRPORT_HUBS,
  buildExternalRadarUrl,
  FEATURED_FLIGHT_CORRIDORS,
  getAltitudeColor,
  identifyPartnerAirline,
  RADAR_REGION_PRESETS,
  type FlightCorridor,
  type LiveAircraft,
} from '../data/radarPresets';
import type { LanguageCode } from '../types/agency';
import { formatCurrency, pickLang, type CurrencyCode } from '../utils/international';
import { CountryFlag } from './CountryFlag';

interface GlobalFlightRadarProps {
  lang: LanguageCode;
  currency?: CurrencyCode;
  defaultExpanded?: boolean;
  onBookCorridor?: (corridor: FlightCorridor) => void;
}

function buildPlaneIconHtml(trackDeg: number, color: string, isSelected: boolean, isPartner: boolean): string {
  const size = isSelected ? 28 : isPartner ? 22 : 18;
  const ring = isSelected
    ? `<span style="position:absolute;inset:-5px;border-radius:9999px;border:2px solid #22d3ee;background:rgba(34,211,238,0.18);"></span>`
    : isPartner
    ? `<span style="position:absolute;inset:-2px;border-radius:9999px;border:1px solid ${color};opacity:0.55;"></span>`
    : '';

  return `<div style="position:relative;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;">
    ${ring}
    <svg viewBox="0 0 24 24" width="${size}" height="${size}" style="transform:rotate(${trackDeg}deg);filter:drop-shadow(0 1px 3px rgba(0,0,0,0.85));" aria-hidden="true">
      <path d="M12 2L14.2 9.2L21 13.5V15.6L14.2 13.3L13.8 18.8L16.5 20.8V22.2L12 21L7.5 22.2V20.8L10.2 18.8L9.8 13.3L3 15.6V13.5L9.8 9.2L12 2Z" fill="${color}" stroke="#061121" stroke-width="0.9" stroke-linejoin="round" />
    </svg>
  </div>`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const GlobalFlightRadar: React.FC<GlobalFlightRadarProps> = ({
  lang,
  currency = 'USD',
  defaultExpanded = false,
  onBookCorridor,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const planesLayerRef = useRef<L.LayerGroup | null>(null);
  const corridorsLayerRef = useRef<L.LayerGroup | null>(null);

  const [activeRegionId, setActiveRegionId] = useState<string>('global');
  const [viewLat, setViewLat] = useState<number>(28.0);
  const [viewLon, setViewLon] = useState<number>(32.0);
  const [viewZoom, setViewZoom] = useState<number>(4);
  const [activeAirportsLabel, setActiveAirportsLabel] = useState<string>(
    'Global Hubs · Dubai · Jeddah · Istanbul · Horn · Europe'
  );
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aircraft, setAircraft] = useState<LiveAircraft[]>([]);
  const [feedSource, setFeedSource] = useState<string>('ADS-B Live');
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [partnerOnly, setPartnerOnly] = useState<boolean>(false);
  const [selectedHex, setSelectedHex] = useState<string | null>(null);
  const [activeCorridorId, setActiveCorridorId] = useState<string | null>(null);

  const activePreset = useMemo(
    () => RADAR_REGION_PRESETS.find((r) => r.id === activeRegionId) ?? RADAR_REGION_PRESETS[0],
    [activeRegionId]
  );

  const filteredAircraft = useMemo(() => {
    const q = searchQuery.trim().toUpperCase();
    return aircraft.filter((ac) => {
      const partner = identifyPartnerAirline(ac.flight);
      if (partnerOnly && !partner) return false;
      if (!q) return true;
      return (
        ac.flight.toUpperCase().includes(q) ||
        ac.reg.toUpperCase().includes(q) ||
        ac.type.toUpperCase().includes(q) ||
        ac.desc.toUpperCase().includes(q) ||
        (partner && partner.name.toUpperCase().includes(q)) ||
        (partner && partner.iata.toUpperCase().includes(q))
      );
    });
  }, [aircraft, partnerOnly, searchQuery]);

  const selectedAircraft = useMemo(
    () => aircraft.find((a) => a.hex === selectedHex) ?? null,
    [aircraft, selectedHex]
  );

  const partnerAircraftCount = useMemo(
    () => aircraft.filter((a) => identifyPartnerAirline(a.flight) !== null).length,
    [aircraft]
  );

  const fetchRadarData = useCallback(async (presetId: string) => {
    const preset = RADAR_REGION_PRESETS.find((r) => r.id === presetId) ?? RADAR_REGION_PRESETS[0];
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const endpoint = preset.isGlobal
        ? '/api/radar/global'
        : `/api/radar?lat=${preset.lat.toFixed(2)}&lon=${preset.lon.toFixed(2)}&dist=${preset.distNm}`;
      const res = await fetch(endpoint, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Radar feed unavailable');
      }
      setAircraft(Array.isArray(data.aircraft) ? data.aircraft : []);
      setFeedSource(String(data.source ?? 'ADS-B Live'));
      setLastUpdated(Number(data.updatedAt) || Date.now());
    } catch {
      setErrorMsg(
        pickLang(lang, {
          so: 'Xogta tooska ah ee hawada hadda lama heli karo — riix "Cusboonaysii" ama fur Flightradar24.',
          en: 'Live airspace telemetry temporarily unavailable — click Refresh or open Flightradar24.',
          ar: 'بيانات الرادار المباشرة غير متاحة مؤقتًا — اضغط تحديث أو افتح Flightradar24.',
          tr: 'Canlı hava sahası verisi geçici olarak kullanılamıyor — Yenile\'ye tıklayın.',
        })
      );
    } finally {
      setIsLoading(false);
    }
  }, [lang]);

  // Initialize Leaflet Dark Aviation Map once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const map = L.map(container, {
      center: [28.0, 32.0],
      zoom: 4,
      minZoom: 2,
      maxZoom: 12,
      worldCopyJump: true,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 16,
        attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
      }
    ).addTo(map);

    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 16,
        opacity: 0.9,
        zIndex: 2,
      }
    ).addTo(map);

    const corridorsLayer = L.layerGroup().addTo(map);
    const hubsLayer = L.layerGroup().addTo(map);
    const planesLayer = L.layerGroup().addTo(map);

    // Draw signature flight corridors
    FEATURED_FLIGHT_CORRIDORS.forEach((corridor) => {
      L.polyline([corridor.fromCoords, corridor.toCoords], {
        color: corridor.colorHex,
        weight: 1.75,
        opacity: 0.45,
        dashArray: '5, 7',
      }).addTo(corridorsLayer);
    });

    // Draw major airport hub markers
    AIRPORT_HUBS.forEach((hub) => {
      const dotColor = hub.isHomeHub ? '#10b981' : '#38bdf8';
      const labelBg = hub.isHomeHub ? 'rgba(6,78,59,0.88)' : 'rgba(15,23,42,0.82)';
      const borderCol = hub.isHomeHub ? '#34d399' : 'rgba(56,189,248,0.5)';
      const icon = L.divIcon({
        className: 'airport-hub-marker',
        html: `<div style="display:flex;align-items:center;gap:4px;white-space:nowrap;transform:translate(-6px,-6px);">
          <span style="display:inline-block;width:9px;height:9px;border-radius:9999px;background:${dotColor};border:2px solid #061121;box-shadow:0 0 8px ${dotColor};"></span>
          <span style="font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;color:#fff;background:${labelBg};border:1px solid ${borderCol};padding:0 4px;border-radius:3px;">${escapeHtml(hub.code)}</span>
        </div>`,
        iconSize: [44, 16],
      });
      L.marker([hub.lat, hub.lon], { icon, interactive: false }).addTo(hubsLayer);
    });

    map.on('moveend', () => {
      const center = map.getCenter();
      setViewLat(center.lat);
      setViewLon(center.lng);
      setViewZoom(map.getZoom());
    });

    mapInstanceRef.current = map;
    corridorsLayerRef.current = corridorsLayer;
    planesLayerRef.current = planesLayer;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      planesLayerRef.current = null;
      corridorsLayerRef.current = null;
    };
  }, []);

  // Keep map size synced on Expand / Compact toggle
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const t = window.setTimeout(() => map.invalidateSize(), 320);
    return () => window.clearTimeout(t);
  }, [isExpanded]);

  // Fetch on region change & auto-refresh interval
  useEffect(() => {
    fetchRadarData(activeRegionId);
    if (!autoRefresh) return;
    const intervalMs = activePreset.isGlobal ? 22000 : 12000;
    const timer = window.setInterval(() => {
      fetchRadarData(activeRegionId);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [activeRegionId, activePreset.isGlobal, autoRefresh, fetchRadarData]);

  // Render live aircraft markers onto Leaflet layer
  useEffect(() => {
    const layer = planesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    filteredAircraft.forEach((ac) => {
      const partner = identifyPartnerAirline(ac.flight);
      const isSelected = ac.hex === selectedHex;
      const color = isSelected ? '#22d3ee' : getAltitudeColor(ac.altFt);
      const size = isSelected ? 28 : partner ? 22 : 18;

      const icon = L.divIcon({
        className: 'live-aircraft-icon',
        html: buildPlaneIconHtml(ac.trackDeg, color, isSelected, Boolean(partner)),
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([ac.lat, ac.lon], {
        icon,
        zIndexOffset: isSelected ? 1000 : partner ? 300 : 100,
      });

      const displayLabel = ac.flight || ac.reg || ac.hex;
      marker.bindTooltip(
        `<div style="font-family:'JetBrains Mono',monospace;font-size:11px;line-height:1.3;">
          <strong>${escapeHtml(displayLabel)}</strong>${partner ? ` · <span style="color:#38bdf8;">${escapeHtml(partner.name)}</span>` : ''}
          <br/>${ac.altFt > 0 ? `${ac.altFt.toLocaleString()} ft` : 'GND'} · ${ac.gsKts} kts
        </div>`,
        { direction: 'top', offset: [0, -10], className: 'radar-tooltip' }
      );

      marker.on('click', () => {
        setSelectedHex(ac.hex);
      });

      marker.addTo(layer);
    });
  }, [filteredAircraft, selectedHex]);

  // Highlight selected corridor polyline
  useEffect(() => {
    const layer = corridorsLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    FEATURED_FLIGHT_CORRIDORS.forEach((corridor) => {
      const isSelected = corridor.id === activeCorridorId;
      L.polyline([corridor.fromCoords, corridor.toCoords], {
        color: corridor.colorHex,
        weight: isSelected ? 3.2 : 1.75,
        opacity: isSelected ? 0.95 : 0.45,
        dashArray: isSelected ? undefined : '5, 7',
      }).addTo(layer);
    });
  }, [activeCorridorId]);

  const selectRegion = (regionId: string) => {
    const preset = RADAR_REGION_PRESETS.find((r) => r.id === regionId);
    if (!preset) return;
    setActiveRegionId(preset.id);
    setActiveCorridorId(null);
    setActiveAirportsLabel(preset.airports);
    mapInstanceRef.current?.flyTo([preset.lat, preset.lon], preset.zoom, { duration: 1.0 });
  };

  const focusCorridor = (corridor: FlightCorridor) => {
    setActiveCorridorId(corridor.id);
    setActiveRegionId(corridor.regionPresetId);
    setActiveAirportsLabel(
      `${corridor.fromCode} (${corridor.fromCity}) ↔ ${corridor.toCode} (${corridor.toCity}) · ${corridor.airlines}`
    );
    mapInstanceRef.current?.flyTo([corridor.focusLat, corridor.focusLon], corridor.focusZoom, {
      duration: 1.0,
    });
  };

  const selectedPartner = selectedAircraft ? identifyPartnerAirline(selectedAircraft.flight) : null;
  const externalRadarUrl = buildExternalRadarUrl(viewLat, viewLon, viewZoom);

  return (
    <section
      aria-label="Global Live Flight Radar"
      className="overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#061121] text-white shadow-lg"
    >
      {/* Radar Control Header */}
      <div className="border-b border-cyan-500/20 bg-gradient-to-r from-[#07182d] via-[#092038] to-[#061326] px-4 py-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3.5">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/40">
              <div
                aria-hidden="true"
                className="animate-radar-sweep absolute inset-1 rounded-full border border-cyan-400/30 border-t-cyan-300"
              />
              <Radar className="relative z-10 h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/30">
                  <span
                    className={`h-1.5 w-1.5 rounded-full bg-emerald-400 ${
                      autoRefresh ? 'animate-pulse' : ''
                    }`}
                  />
                  {filteredAircraft.length} LIVE
                </span>
                <span className="font-mono text-[11px] tabular-nums text-cyan-200/80">
                  {viewLat.toFixed(2)}°N · {viewLon.toFixed(2)}°E · Z{viewZoom}
                </span>
                {lastUpdated && (
                  <span className="font-mono text-[10px] text-slate-400">
                    {feedSource} · {new Date(lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                )}
              </div>
              <h2 className="mt-1 font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
                {pickLang(lang, {
                  so: 'Radar-ka Caalamiga ah ee Diyaaradaha (Live Flight Radar)',
                  en: 'Global Live Flight Radar',
                  ar: 'رادار تتبع الرحلات العالمي المباشر',
                  tr: 'Küresel Canlı Uçuş Radarı',
                })}
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">{activeAirportsLabel}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAutoRefresh((a) => !a)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                autoRefresh
                  ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                  : 'border-amber-400/35 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
              }`}
            >
              {autoRefresh ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'so' ? 'Auto ON' : 'Auto ON'}</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'so' ? 'Auto OFF' : 'Paused'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => fetchRadarData(activeRegionId)}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{lang === 'so' ? 'Cusboonaysii' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded((e) => !e)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25"
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'so' ? 'Yaree' : 'Compact'}</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'so' ? 'Balaadhi' : 'Expand'}</span>
                </>
              )}
            </button>

            <a
              href={externalRadarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-cyan-400"
            >
              <span>Flightradar24</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Region Presets + Search & Partner Filter Row */}
        <div className="mt-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {RADAR_REGION_PRESETS.map((preset) => {
              const isActive = activeRegionId === preset.id && activeCorridorId === null;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectRegion(preset.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ring-1 ${
                    isActive
                      ? `${preset.accentClass} shadow-sm`
                      : 'bg-white/5 text-slate-300 ring-white/10 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {preset.flagCode === 'un' ? (
                    <Compass className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  ) : (
                    <CountryFlag code={preset.flagCode} size="xs" />
                  )}
                  <span>
                    {pickLang(lang, {
                      so: preset.labelSo,
                      en: preset.labelEn,
                      ar: preset.labelAr,
                      tr: preset.labelTr,
                    })}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'so' ? 'Raadi: UAE, QTR, THY, FDB...' : 'Filter: UAE, QTR, THY, B77W...'}
                className="w-52 rounded-lg border border-white/15 bg-slate-900/90 py-1.5 pl-8 pr-7 text-xs text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear flight search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setPartnerOnly((p) => !p)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ring-1 whitespace-nowrap ${
                partnerOnly
                  ? 'bg-sky-500/25 text-sky-200 ring-sky-400/50'
                  : 'bg-white/5 text-slate-300 ring-white/10 hover:bg-white/10'
              }`}
            >
              {lang === 'so'
                ? `Diyaaradaheena (${partnerAircraftCount})`
                : `Partners (${partnerAircraftCount})`}
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Dark Leaflet Radar Canvas */}
      <div
        className={`relative w-full bg-[#040c18] transition-all duration-300 ${
          isExpanded ? 'h-[560px] sm:h-[620px]' : 'h-[400px] sm:h-[460px]'
        }`}
      >
        <div ref={mapContainerRef} className="h-full w-full z-0" />

        {/* Subtle Altitude Color Legend (Bottom Left) */}
        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] hidden sm:flex items-center gap-3 rounded-lg border border-white/15 bg-[#061121]/88 px-3 py-1.5 text-[10px] font-mono text-slate-200 backdrop-blur-xs">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> &lt;12k ft
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-cyan-400" /> 12k–26k
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> 26k–36k
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-400" /> FL360+
          </span>
        </div>

        {/* Live Loading / Error Indicator */}
        {errorMsg && (
          <div className="absolute inset-x-4 top-4 z-[450] mx-auto max-w-lg rounded-xl border border-amber-400/40 bg-[#0b172a]/95 px-4 py-3 text-xs text-amber-200 shadow-lg backdrop-blur-xs">
            {errorMsg}
          </div>
        )}

        {/* Selected Aircraft Floating Inspector Panel */}
        {selectedAircraft && (
          <div className="absolute right-3 top-3 z-[500] w-72 max-w-[calc(100%-24px)] rounded-xl border border-cyan-400/45 bg-[#061326]/95 p-4 text-white shadow-2xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <Plane
                    className="h-4 w-4 text-cyan-300"
                    aria-hidden="true"
                  />
                  <h3 className="font-mono text-base font-extrabold tracking-wide text-white">
                    {selectedAircraft.flight || selectedAircraft.reg || selectedAircraft.hex}
                  </h3>
                </div>
                {selectedPartner && (
                  <p className="mt-0.5 text-xs font-bold text-sky-300">
                    {selectedPartner.name} ({selectedPartner.iata})
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedHex(null)}
                aria-label="Close aircraft details"
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {selectedAircraft.desc && (
              <p className="mt-2 truncate rounded bg-white/5 px-2 py-1 text-[11px] font-medium text-slate-200">
                {selectedAircraft.desc} {selectedAircraft.type ? `(${selectedAircraft.type})` : ''}
              </p>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="rounded-lg bg-white/[0.04] p-2">
                <p className="text-[9px] uppercase text-slate-400">Altitude</p>
                <p className="font-bold text-amber-300 tabular-nums">
                  {selectedAircraft.altFt > 0
                    ? `${selectedAircraft.altFt.toLocaleString()} ft`
                    : 'GROUND'}
                </p>
              </div>
              <div className="rounded-lg bg-white/[0.04] p-2">
                <p className="text-[9px] uppercase text-slate-400">Speed</p>
                <p className="font-bold text-cyan-300 tabular-nums">
                  {selectedAircraft.gsKts} kts ({Math.round(selectedAircraft.gsKts * 1.852)} km/h)
                </p>
              </div>
              <div className="rounded-lg bg-white/[0.04] p-2">
                <p className="text-[9px] uppercase text-slate-400">Heading</p>
                <p className="font-bold text-emerald-300 tabular-nums">
                  {selectedAircraft.trackDeg}°
                </p>
              </div>
              <div className="rounded-lg bg-white/[0.04] p-2">
                <p className="text-[9px] uppercase text-slate-400">Reg / Squawk</p>
                <p className="font-bold text-slate-200 tabular-nums">
                  {selectedAircraft.reg || '—'} · {selectedAircraft.squawk || '—'}
                </p>
              </div>
            </div>

            <p className="mt-2 font-mono text-[10px] text-slate-400 tabular-nums">
              {selectedAircraft.lat.toFixed(4)}°N, {selectedAircraft.lon.toFixed(4)}°E · ICAO {selectedAircraft.hex}
            </p>
          </div>
        )}
      </div>

      {/* Signature Flight Corridors Strip — Click to Track or Book */}
      <div className="border-t border-cyan-500/20 bg-[#071426] p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            {pickLang(lang, {
              so: 'DUULIMAADYADA UGU CAANSAN — GUJI SI AAD RADAR-KA UGU EEGTO',
              en: 'SIGNATURE ROUTES — CLICK TO FOCUS LIVE RADAR',
              ar: 'أشهر خطوط الطيران — انقر للتتبع على الرادار',
              tr: 'POPÜLER ROTALAR — RADARDA GÖRÜNTÜLEMEK İÇİN TIKLAYIN',
            })}
          </p>
          <span className="text-[11px] text-slate-400">
            {lang === 'so'
              ? 'Riix diyaarad kasta oo khariidadda ah si aad u aragto xawaaraha & joogga'
              : 'Click any live plane on the map for altitude, speed & callsign'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_FLIGHT_CORRIDORS.map((corridor) => {
            const isSelected = activeCorridorId === corridor.id;
            return (
              <div
                key={corridor.id}
                className={`flex items-center justify-between gap-3 rounded-xl border bg-white/[0.04] p-3 transition-all ${
                  isSelected
                    ? 'border-cyan-400 bg-cyan-500/10 ring-1 ring-cyan-400/30'
                    : corridor.accentBorder
                }`}
              >
                <button
                  type="button"
                  onClick={() => focusCorridor(corridor)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${corridor.badgeClass}`}>
                      {corridor.fromCode}
                    </span>
                    <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${corridor.badgeClass}`}>
                      {corridor.toCode}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {corridor.durationHint}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs font-bold text-white">
                    {corridor.fromCity} → {corridor.toCity}
                  </p>
                  <p className="truncate text-[10px] text-slate-300">
                    {corridor.airlines}
                  </p>
                </button>

                {onBookCorridor && (
                  <button
                    type="button"
                    onClick={() => onBookCorridor(corridor)}
                    className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-cyan-400 hover:text-slate-950"
                  >
                    {formatCurrency(corridor.typicalPriceUsd, currency)}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
