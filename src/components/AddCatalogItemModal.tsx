import React, { useEffect, useState } from 'react';
import { ImagePlus, Plus, X } from 'lucide-react';
import type {
  DivisionCatalogItem,
  DivisionConfig,
  DivisionId,
  LanguageCode,
} from '../types/agency';
import {
  buildCustomCatalogItem,
  validateCustomCatalogItem,
} from '../utils/customItems';
import { getDivisionDisplayName, pickLang } from '../utils/international';

interface AddCatalogItemModalProps {
  isOpen: boolean;
  division: DivisionConfig;
  lang: LanguageCode;
  defaultCity?: string;
  onAdd: (divisionId: DivisionId, item: DivisionCatalogItem) => void;
  onClose: () => void;
}

const PLACEHOLDERS_BY_DIVISION: Record<
  DivisionId,
  {
    titleSo: string;
    titleEn: string;
    location: string;
    unitSo: string;
    unitEn: string;
    highlights: string;
    addLabelSo: string;
    addLabelEn: string;
  }
> = {
  'hajj-umrah': {
    titleSo: 'Tusaale: Cumrada Xirmo VIP 10 Habeen',
    titleEn: 'e.g. Ramadan VIP Umrah 10 Nights',
    location: 'Makkah & Madinah',
    unitSo: 'qofkiiba',
    unitEn: 'person',
    highlights: 'Direct Flight, Visa Included, Haram Hotel',
    addLabelSo: 'Ku Dar Xirmo Xaj/Cumro',
    addLabelEn: 'Add Hajj/Umrah Package',
  },
  cargo: {
    titleSo: 'Tusaale: Istanbul → Hargeysa Air Cargo',
    titleEn: 'e.g. Dubai → Berbera Express Cargo',
    location: 'Dubai → Berbera Port',
    unitSo: 'kg',
    unitEn: 'kg',
    highlights: 'Door-to-Door, Customs Clearance, Fast Transit',
    addLabelSo: 'Ku Dar Adeeg Xamuul',
    addLabelEn: 'Add Cargo Route',
  },
  'booking-hotel': {
    titleSo: 'Tusaale: Hargeysa Plaza Hotel',
    titleEn: 'e.g. Hargeysa Plaza Hotel',
    location: 'Hargeysa, Somaliland',
    unitSo: 'habeen',
    unitEn: 'night',
    highlights: 'Free WiFi, Breakfast Buffet, Airport Shuttle',
    addLabelSo: 'Ku Dar Huteel Cusub',
    addLabelEn: 'Add New Hotel',
  },
  'real-estate': {
    titleSo: 'Tusaale: Fillo 4 Qol ah — Shacabka',
    titleEn: 'e.g. 4-Bedroom Villa — Jigjiga Yar',
    location: 'Hargeysa, Somaliland',
    unitSo: 'bishii / iib',
    unitEn: 'month / sale',
    highlights: '4 Bedrooms, Parking, Gated Compound',
    addLabelSo: 'Ku Dar Guri / Dhul',
    addLabelEn: 'Add Property Listing',
  },
  'car-sale-rental': {
    titleSo: 'Tusaale: Toyota Land Cruiser V8 2022',
    titleEn: 'e.g. Toyota Land Cruiser Prado TXL',
    location: 'Hargeysa / Berbera',
    unitSo: 'maalin / iib',
    unitEn: 'day / sale',
    highlights: 'AC, Automatic, Optional Driver',
    addLabelSo: 'Ku Dar Baabuur Cusub',
    addLabelEn: 'Add Vehicle Listing',
  },
  'travel-scholarship-health': {
    titleSo: 'Tusaale: Turkey Scholarship / Medical Visa',
    titleEn: 'e.g. Flight + Visa / Scholarship Track',
    location: 'Istanbul, Turkey',
    unitSo: 'qofkiiba',
    unitEn: 'person',
    highlights: 'Fast Processing, Document Assist, 24/7 Care',
    addLabelSo: 'Ku Dar Adeeg Safar',
    addLabelEn: 'Add Travel Service',
  },
  'showroom-marketing': {
    titleSo: 'Tusaale: Carwo Ganacsi — Xirmo Bandhig',
    titleEn: 'e.g. Trade Expo Booth & Digital Campaign',
    location: 'Hargeysa, Somaliland',
    unitSo: 'olole',
    unitEn: 'campaign',
    highlights: 'Social Media Ads, Booth Setup, Video Shoot',
    addLabelSo: 'Ku Dar Carwo / Suuq-gayn',
    addLabelEn: 'Add Showroom Listing',
  },
};

export const AddCatalogItemModal: React.FC<AddCatalogItemModalProps> = ({
  isOpen,
  division,
  lang,
  defaultCity,
  onAdd,
  onClose,
}) => {
  const hint = PLACEHOLDERS_BY_DIVISION[division.id];
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [location, setLocation] = useState('');
  const [city, setCity] = useState('');
  const [priceUsd, setPriceUsd] = useState('');
  const [unitLabel, setUnitLabel] = useState('');
  const [durationDays, setDurationDays] = useState('1');
  const [highlightsRaw, setHighlightsRaw] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTitle('');
    setSubtitle('');
    setLocation(defaultCity && defaultCity !== 'all' ? defaultCity : '');
    setCity(defaultCity && defaultCity !== 'all' ? defaultCity : '');
    setPriceUsd('');
    setUnitLabel(lang === 'so' ? hint.unitSo : hint.unitEn);
    setDurationDays('1');
    setHighlightsRaw('');
    setImageUrl('');
    setError(null);
  }, [isOpen, division.id, defaultCity, lang, hint.unitSo, hint.unitEn]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = {
      title,
      subtitle,
      location,
      city,
      priceUsd: Number(priceUsd),
      unitLabel,
      durationHintDays: Number(durationDays),
      highlightsRaw,
      imageUrl,
    };
    const validationError = validateCustomCatalogItem(input);
    if (validationError) {
      setError(validationError);
      return;
    }
    const created = buildCustomCatalogItem(division.id, input);
    onAdd(division.id, created);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'so' ? hint.addLabelSo : hint.addLabelEn}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between gap-3 px-5 py-4 text-white"
          style={{ backgroundColor: division.accentHex }}
        >
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-white/80">
              {division.numberLabel} · {getDivisionDisplayName(division, lang)}
            </p>
            <h2 className="truncate font-display text-lg font-bold">
              {pickLang(lang, {
                so: hint.addLabelSo,
                en: hint.addLabelEn,
                ar: 'إضافة عنصر جديد',
                tr: 'Yeni Hizmet / Ürün Ekle',
              })}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg bg-white/15 p-1.5 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[78vh] space-y-3.5 overflow-y-auto p-5">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-item-title">
              {lang === 'so' ? 'Magaca Adeegga / Sheyga *' : 'Item Title *'}
            </label>
            <input
              id="custom-item-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={lang === 'so' ? hint.titleSo : hint.titleEn}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-700 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-item-location">
                {lang === 'so' ? 'Goobta / Waddanka *' : 'Location *'}
              </label>
              <input
                id="custom-item-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={hint.location}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-item-city">
                {lang === 'so' ? 'Magaalada (Filter)' : 'City (for filter tab)'}
              </label>
              <input
                id="custom-item-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={lang === 'so' ? 'Tusaale: Hargeysa, Berbera' : 'e.g. Hargeysa, Berbera'}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-item-price">
                {lang === 'so' ? 'Qiimaha (USD) *' : 'Price (USD) *'}
              </label>
              <input
                id="custom-item-price"
                type="number"
                min="1"
                step="any"
                value={priceUsd}
                onChange={(e) => setPriceUsd(e.target.value)}
                placeholder="150"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:border-slate-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-item-unit">
                {lang === 'so' ? 'Nooca Qiimaha' : 'Unit'}
              </label>
              <input
                id="custom-item-unit"
                type="text"
                value={unitLabel}
                onChange={(e) => setUnitLabel(e.target.value)}
                placeholder={lang === 'so' ? hint.unitSo : hint.unitEn}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-item-days">
                {lang === 'so' ? 'Maalmaha' : 'Days'}
              </label>
              <input
                id="custom-item-days"
                type="number"
                min="1"
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:border-slate-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-item-subtitle">
              {lang === 'so' ? 'Faahfaahin Gaaban' : 'Short Description'}
            </label>
            <input
              id="custom-item-subtitle"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder={
                lang === 'so'
                  ? 'Sharaxaad kooban oo ku saabsan adeeggan...'
                  : 'Short description of what is included...'
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-item-highlights">
              {lang === 'so' ? 'Astaamaha / Adeegyada ku jira (hakad ku kala saar)' : 'Highlights (comma separated)'}
            </label>
            <input
              id="custom-item-highlights"
              type="text"
              value={highlightsRaw}
              onChange={(e) => setHighlightsRaw(e.target.value)}
              placeholder={hint.highlights}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700" htmlFor="custom-item-image">
              <ImagePlus className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>{lang === 'so' ? 'Link-ga Sawirka (ikhtiyaari)' : 'Image URL (optional)'}</span>
            </label>
            <input
              id="custom-item-image"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-700 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {lang === 'so' ? 'Jooji' : 'Cancel'}
            </button>
            <button
              type="submit"
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white hover:opacity-90 ${division.accentBgClass}`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'so' ? 'Ku Dar & Kaydi' : 'Add & Save'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
