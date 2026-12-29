import React, { useEffect, useState } from 'react';
import { ImagePlus, Plus, X } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/divisions';
import type { BoardBasis, LanguageCode, TurkeyResort } from '../types/agency';
import {
  buildCustomTurkeyResort,
  validateCustomTurkeyResort,
} from '../utils/customItems';
import { pickLang } from '../utils/international';

interface AddTurkeyResortModalProps {
  isOpen: boolean;
  lang: LanguageCode;
  onAdd: (resort: TurkeyResort) => void;
  onClose: () => void;
}

export const AddTurkeyResortModal: React.FC<AddTurkeyResortModalProps> = ({
  isOpen,
  lang,
  onAdd,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [region, setRegion] = useState<TurkeyResort['region']>('Turkish Riviera');
  const [subRegion, setSubRegion] = useState('');
  const [stars, setStars] = useState<3 | 4 | 5>(5);
  const [boardBasis, setBoardBasis] = useState<BoardBasis>('Ultra All Inclusive');
  const [durationNights, setDurationNights] = useState('7');
  const [priceUsd, setPriceUsd] = useState('');
  const [distanceMeters, setDistanceMeters] = useState('0');
  const [departureHub, setDepartureHub] = useState('Hargeisa · Mogadishu · Istanbul');
  const [facilitiesRaw, setFacilitiesRaw] = useState('');
  const [summary, setSummary] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName('');
    setRegion('Turkish Riviera');
    setSubRegion('');
    setStars(5);
    setBoardBasis('Ultra All Inclusive');
    setDurationNights('7');
    setPriceUsd('');
    setDistanceMeters('0');
    setDepartureHub('Hargeisa · Mogadishu · Istanbul');
    setFacilitiesRaw('');
    setSummary('');
    setImageUrl('');
    setError(null);
  }, [isOpen]);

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
      name,
      region,
      subRegion,
      stars,
      boardBasis,
      durationNights: Number(durationNights),
      pricePerPersonUsd: Number(priceUsd),
      distanceToBeachMeters: Number(distanceMeters),
      departureHub,
      facilitiesRaw,
      summary,
      imageUrl,
    };
    const validationError = validateCustomTurkeyResort(input);
    if (validationError) {
      setError(validationError);
      return;
    }
    onAdd(buildCustomTurkeyResort(input, IMAGE_ASSETS.turkeyResort));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'so' ? 'Ku Dar Resort Turkiga ah' : 'Add Turkey Resort'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 bg-sky-800 px-5 py-4 text-white">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-wide text-sky-200">
              Turkey All-Inclusive
            </p>
            <h2 className="truncate font-display text-lg font-bold">
              {pickLang(lang, {
                so: 'Ku Dar Huteel / Resort Cusub',
                en: 'Add New Turkey Resort',
                ar: 'إضافة منتجع جديد في تركيا',
                tr: 'Yeni Türkiye Tesisi Ekle',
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
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="tr-resort-name">
              {lang === 'so' ? 'Magaca Huteelka / Resort-ka *' : 'Resort Name *'}
            </label>
            <input
              id="tr-resort-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Delphin Imperial Lara"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="tr-resort-region">
                {lang === 'so' ? 'Gobolka Turkiga' : 'Region'}
              </label>
              <select
                id="tr-resort-region"
                value={region}
                onChange={(e) => setRegion(e.target.value as TurkeyResort['region'])}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-700 focus:outline-none"
              >
                <option value="Turkish Riviera">Turkish Riviera</option>
                <option value="Aegean Coast">Aegean Coast</option>
                <option value="Istanbul & Cappadocia">Istanbul &amp; Cappadocia</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="tr-resort-subregion">
                {lang === 'so' ? 'Magaalada / Xeebta *' : 'Town / Sub-region *'}
              </label>
              <input
                id="tr-resort-subregion"
                type="text"
                value={subRegion}
                onChange={(e) => setSubRegion(e.target.value)}
                placeholder="e.g. Lara Beach, Antalya"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="tr-resort-stars">
                {lang === 'so' ? 'Xiddigaha' : 'Stars'}
              </label>
              <select
                id="tr-resort-stars"
                value={stars}
                onChange={(e) => setStars(Number(e.target.value) as 3 | 4 | 5)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-700 focus:outline-none"
              >
                <option value={5}>5 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={3}>3 Stars</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="tr-resort-nights">
                {lang === 'so' ? 'Habeeno' : 'Nights'}
              </label>
              <input
                id="tr-resort-nights"
                type="number"
                min="1"
                value={durationNights}
                onChange={(e) => setDurationNights(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-sky-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="tr-resort-price">
                USD / qof *
              </label>
              <input
                id="tr-resort-price"
                type="number"
                min="1"
                value={priceUsd}
                onChange={(e) => setPriceUsd(e.target.value)}
                placeholder="980"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="tr-resort-beach">
                Beach (m)
              </label>
              <input
                id="tr-resort-beach"
                type="number"
                min="0"
                value={distanceMeters}
                onChange={(e) => setDistanceMeters(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 focus:border-sky-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="tr-resort-board">
                {lang === 'so' ? 'Nidaamka Cuntada' : 'Board Basis'}
              </label>
              <select
                id="tr-resort-board"
                value={boardBasis}
                onChange={(e) => setBoardBasis(e.target.value as BoardBasis)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-sky-700 focus:outline-none"
              >
                <option value="Ultra All Inclusive">Ultra All Inclusive</option>
                <option value="All Inclusive">All Inclusive</option>
                <option value="Half Board">Half Board</option>
                <option value="Bed & Breakfast">Bed &amp; Breakfast</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="tr-resort-hub">
                {lang === 'so' ? 'Xarunta Bixitaanka' : 'Departure Hub'}
              </label>
              <input
                id="tr-resort-hub"
                type="text"
                value={departureHub}
                onChange={(e) => setDepartureHub(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-sky-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="tr-resort-facilities">
              {lang === 'so' ? 'Adeegyada (hakad ku kala saar)' : 'Facilities (comma separated)'}
            </label>
            <input
              id="tr-resort-facilities"
              type="text"
              value={facilitiesRaw}
              onChange={(e) => setFacilitiesRaw(e.target.value)}
              placeholder="Halal Buffet, Aquapark, Spa, Private Beach"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="tr-resort-summary">
              {lang === 'so' ? 'Faahfaahin Gaaban' : 'Summary'}
            </label>
            <input
              id="tr-resort-summary"
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Beachfront 5-star family resort with direct transfer."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700" htmlFor="tr-resort-image">
              <ImagePlus className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>{lang === 'so' ? 'Link-ga Sawirka (ikhtiyaari)' : 'Image URL (optional)'}</span>
            </label>
            <input
              id="tr-resort-image"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none"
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'so' ? 'Ku Dar Resort' : 'Add Resort'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
