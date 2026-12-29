import React, { useEffect, useState } from 'react';
import { Globe, Plus, X } from 'lucide-react';
import { CONTINENTS } from '../data/worldCountries';
import type { LanguageCode, WorldCountry } from '../types/agency';
import { buildCustomCountry, validateCustomCountry } from '../utils/customItems';
import { pickLang } from '../utils/international';
import { CountryFlag } from './CountryFlag';

interface AddCountryModalProps {
  isOpen: boolean;
  lang: LanguageCode;
  existingCountries: WorldCountry[];
  onAdd: (country: WorldCountry) => void;
  onClose: () => void;
}

const VALID_CONTINENTS = CONTINENTS.filter(
  (c): c is WorldCountry['continent'] => c !== 'All'
);

export const AddCountryModal: React.FC<AddCountryModalProps> = ({
  isOpen,
  lang,
  existingCountries,
  onAdd,
  onClose,
}) => {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [continent, setContinent] = useState<WorldCountry['continent']>('Africa');
  const [featuredHub, setFeaturedHub] = useState('');
  const [visaSummary, setVisaSummary] = useState('');
  const [flightTimeFromHga, setFlightTimeFromHga] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCode('');
    setName('');
    setContinent('Africa');
    setFeaturedHub('');
    setVisaSummary('');
    setFlightTimeFromHga('');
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

  const trimmedCode = code.trim().toUpperCase();
  const hasPreviewFlag = /^[A-Z]{2}$/.test(trimmedCode);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = {
      code,
      name,
      continent,
      featuredHub,
      visaSummary,
      flightTimeFromHga,
    };
    const validationError = validateCustomCountry(input, existingCountries);
    if (validationError) {
      setError(validationError);
      return;
    }
    onAdd(buildCustomCountry(input));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'so' ? 'Ku Dar Waddan Cusub' : 'Add New Country'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 bg-teal-800 px-5 py-4 text-white">
          <div className="flex items-center gap-3 min-w-0">
            {hasPreviewFlag ? (
              <CountryFlag code={trimmedCode} countryName={name || trimmedCode} size="md" />
            ) : (
              <span className="inline-flex h-7 w-[37px] shrink-0 items-center justify-center rounded-[4px] bg-white/15">
                <Globe className="h-4 w-4 text-white" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wide text-teal-200">
                Waddamada Caalamka
              </p>
              <h2 className="truncate font-display text-lg font-bold">
                {pickLang(lang, {
                  so: 'Ku Dar Waddan Cusub',
                  en: 'Add New Country',
                  ar: 'إضافة دولة جديدة',
                  tr: 'Yeni Ülke Ekle',
                })}
              </h2>
            </div>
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

        <form onSubmit={handleSubmit} className="space-y-3.5 p-5">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-country-code">
                ISO Code *
              </label>
              <input
                id="custom-country-code"
                type="text"
                maxLength={2}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="HK"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs font-semibold uppercase text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
              />
            </div>

            <div className="col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-country-name">
                {lang === 'so' ? 'Magaca Waddanka *' : 'Country Name *'}
              </label>
              <input
                id="custom-country-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === 'so' ? 'Tusaale: Hong Kong' : 'e.g. Hong Kong'}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-country-continent">
                {lang === 'so' ? 'Qaaradda *' : 'Continent *'}
              </label>
              <select
                id="custom-country-continent"
                value={continent}
                onChange={(e) => setContinent(e.target.value as WorldCountry['continent'])}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
              >
                {VALID_CONTINENTS.map((cont) => (
                  <option key={cont} value={cont}>
                    {cont}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-country-flight">
                {lang === 'so' ? 'Duulimaadka HGA *' : 'Flight from HGA *'}
              </label>
              <input
                id="custom-country-flight"
                type="text"
                value={flightTimeFromHga}
                onChange={(e) => setFlightTimeFromHga(e.target.value)}
                placeholder="11h 30m"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-country-hub">
              {lang === 'so' ? 'Magaalooyinka Muhiimka ah (ikhtiyaari)' : 'Featured Hubs / Cities'}
            </label>
            <input
              id="custom-country-hub"
              type="text"
              value={featuredHub}
              onChange={(e) => setFeaturedHub(e.target.value)}
              placeholder={lang === 'so' ? 'Tusaale: Kowloon · Central' : 'e.g. Kowloon · Central'}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700" htmlFor="custom-country-visa">
              {lang === 'so' ? 'Macluumaadka Fiisaha *' : 'Visa Summary *'}
            </label>
            <input
              id="custom-country-visa"
              type="text"
              value={visaSummary}
              onChange={(e) => setVisaSummary(e.target.value)}
              placeholder={lang === 'so' ? 'e-Visa Available' : 'e-Visa Available'}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
            />
          </div>

          <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            {lang === 'so'
              ? 'Geli koodhka ISO oo 2 xaraf ah (sida HK, MO, PR, GL) si calankiisu si toos ah ugu soo muuqdo.'
              : 'Enter a 2-letter ISO code (like HK, MO, PR, GL) to automatically show its vector flag.'}
          </p>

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
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'so' ? 'Ku Dar Waddan' : 'Add Country'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
