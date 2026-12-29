import React, { useMemo, useState } from 'react';
import { Globe, MapPin, Plane, Plus, Search, Trash2 } from 'lucide-react';
import { CONTINENTS, SOMALIA_SOMALILAND_HUBS, WORLD_COUNTRIES } from '../data/worldCountries';
import type { DivisionId, LanguageCode, WorldCountry } from '../types/agency';
import { filterWorldCountries } from '../utils/agencyLogic';
import {
  CONTINENT_THEMES,
  HUB_CHIP_COLORS,
  getCountryColorTheme,
  getVisaBadgeStyle,
} from '../utils/countryTheme';
import { AddCountryModal } from './AddCountryModal';
import { CountryFlag } from './CountryFlag';

interface WorldCountriesViewProps {
  lang: LanguageCode;
  countries?: WorldCountry[];
  onSelectDestinationForDivision: (country: WorldCountry, divisionId: DivisionId) => void;
  onAddCountry?: (country: WorldCountry) => void;
  onDeleteCountry?: (code: string) => void;
}

export const WorldCountriesView: React.FC<WorldCountriesViewProps> = ({
  lang,
  countries = WORLD_COUNTRIES,
  onSelectDestinationForDivision,
  onAddCountry,
  onDeleteCountry,
}) => {
  const [query, setQuery] = useState('');
  const [continent, setContinent] = useState<string>('All');
  const [addOpen, setAddOpen] = useState(false);

  const filteredCountries = useMemo(
    () => filterWorldCountries(countries, query, continent),
    [countries, query, continent]
  );

  return (
    <section aria-label="Worldwide Destinations" className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Featured Primary Country: Somalia & Somaliland */}
      <div className="mb-8 rounded-2xl border border-sky-200 bg-white p-6 sm:p-8 shadow-2xs">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <CountryFlag code="SO" countryName="Somalia" size="lg" />
              <div>
                <p className="text-xs font-bold text-sky-700">
                  {lang === 'so'
                    ? 'Waddanka Xarunta Dhexe ee Shirkadda · Somalia & Somaliland'
                    : 'Primary Agency Home Country · Somalia & Somaliland'}
                </p>
                <p className="mt-0.5 text-[11px] font-mono font-bold text-amber-700">
                  ISO: SO · 195+ {lang === 'so' ? 'Waddan oo leh Calamadooda' : 'Countries with Flags'}
                </p>
              </div>
            </div>
            <h1 className="mt-3 bg-gradient-to-r from-sky-800 via-teal-700 to-indigo-800 bg-clip-text font-display text-2xl font-extrabold tracking-tight text-transparent sm:text-3xl">
              {lang === 'so'
                ? 'Somalia & Somaliland ilaa Dhammaan Waddamada Caalamka'
                : 'Somalia (Somaliland Hubs) to Every Country Worldwide'}
            </h1>
            <p className="mt-2 text-sm font-medium leading-relaxed text-slate-700">
              {lang === 'so'
                ? 'Xarumaha tooska ah ee Al Jazeera Travel Agency waxay ka hawl-galaan Hargeysa, Berbera, Burco, Boorama, Muqdisho, Boosaaso, Garoowe iyo Kismaayo — iyagoo kugu xidhaya dhammaan waddamada adduunka.'
                : 'Al Jazeera Travel Agency operates primary dispatch hubs across Hargeisa, Berbera, Burco, Borama, Mogadishu, Bosaso, Garowe, and Kismayo, connecting travelers and cargo to every sovereign destination worldwide.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:w-[440px]">
            {SOMALIA_SOMALILAND_HUBS.slice(0, 6).map((hub, idx) => (
              <div
                key={hub}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${HUB_CHIP_COLORS[idx % HUB_CHIP_COLORS.length]}`}
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                <span className="truncate">{hub}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar for All World Countries */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1">
          {CONTINENTS.map((cont) => {
            const cTheme = CONTINENT_THEMES[cont];
            return (
              <button
                key={cont}
                type="button"
                onClick={() => setContinent(cont)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  continent === cont ? cTheme.activeTab : cTheme.inactiveTab
                }`}
              >
                {cont}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'so' ? 'Raadi waddan (tusaale: Turkey, UK)...' : 'Search country or code...'}
              aria-label="Search world countries"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
            />
          </div>
          {onAddCountry && (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'so' ? 'Ku Dar Waddan' : 'Add Country'}</span>
            </button>
          )}
        </div>
      </div>

      <p className="mb-4 text-xs font-medium text-indigo-800">
        {lang === 'so' ? (
          <>
            Waxaa muuqda{' '}
            <span className="font-mono font-bold text-teal-700">{filteredCountries.length}</span>{' '}
            waddan oo ka mid ah{' '}
            <span className="font-mono font-bold text-sky-700">{countries.length}</span> waddan oo
            caalamka ah.
          </>
        ) : (
          <>
            Showing{' '}
            <span className="font-mono font-bold text-teal-700">{filteredCountries.length}</span> of{' '}
            <span className="font-mono font-bold text-sky-700">{countries.length}</span> worldwide
            countries &amp; territories.
          </>
        )}
      </p>

      {/* Countries Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredCountries.map((country) => {
          const theme = getCountryColorTheme(country.code);
          const contTheme = CONTINENT_THEMES[country.continent] ?? CONTINENT_THEMES.All;
          const visaStyle = getVisaBadgeStyle(country.visaSummary);

          return (
            <div
              key={country.code}
              className={`relative overflow-hidden flex flex-col justify-between rounded-xl border bg-white p-4 pt-5 transition-colors shadow-2xs ${theme.cardBorder}`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 ${theme.topAccent}`}
              />
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CountryFlag code={country.code} countryName={country.name} size="md" />
                    <div className="min-w-0">
                      <span
                        className={`inline-block rounded px-1.5 py-0.5 font-mono text-[11px] font-bold leading-none ring-1 ${theme.codeBg} ${theme.codeText}`}
                      >
                        {country.code}
                      </span>
                      <span
                        className={`mt-1 block text-[11px] font-semibold leading-none ${contTheme.labelText}`}
                      >
                        {country.continent}
                      </span>
                    </div>
                  </div>
                  {country.isPrimary && (
                    <span className="shrink-0 rounded-md bg-teal-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                      {lang === 'so' ? 'Xarun' : 'Home'}
                    </span>
                  )}
                  {country.code === 'TR' && (
                    <span className="shrink-0 rounded-md bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                      VIP
                    </span>
                  )}
                  {country.isCustom && (
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {lang === 'so' ? 'Cusub' : 'New'}
                      </span>
                      {onDeleteCountry && (
                        <button
                          type="button"
                          onClick={() => onDeleteCountry(country.code)}
                          aria-label={`Delete ${country.name}`}
                          title={lang === 'so' ? 'Tirtir' : 'Delete'}
                          className="rounded-md border border-rose-200 bg-rose-50 p-1 text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <h2 className={`mt-2.5 font-display text-base font-extrabold tracking-tight ${theme.nameText}`}>
                  {country.name}
                </h2>
                {country.featuredHub && (
                  <p className={`mt-1 text-xs font-semibold ${theme.hubText}`}>
                    {country.featuredHub}
                  </p>
                )}
                <div className="mt-2 flex items-center gap-2 text-[11px]">
                  <Globe className={`h-3.5 w-3.5 shrink-0 ${visaStyle.icon}`} aria-hidden="true" />
                  <span className={visaStyle.text}>{country.visaSummary}</span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-[11px]">
                  <Plane className={`h-3.5 w-3.5 shrink-0 ${theme.flightIcon}`} aria-hidden="true" />
                  <span className={`tabular-nums font-semibold ${theme.flightText}`}>
                    From HGA: {country.flightTimeFromHga}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => onSelectDestinationForDivision(country, 'travel-scholarship-health')}
                  className="flex-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 hover:border-emerald-300 whitespace-nowrap transition-colors"
                >
                  {lang === 'so' ? 'Dalxiis & Caafimaad' : 'Tourism'}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectDestinationForDivision(country, 'travel-scholarship-health')}
                  className="flex-1 rounded-md border border-sky-200 bg-sky-50 px-2 py-1.5 text-[11px] font-semibold text-sky-800 hover:bg-sky-100 hover:border-sky-300 whitespace-nowrap transition-colors"
                >
                  {lang === 'so' ? 'Tigidh & Fiiso' : 'Ticket/Visa'}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectDestinationForDivision(country, 'cargo')}
                  className="flex-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-1.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 hover:border-amber-300 whitespace-nowrap transition-colors"
                >
                  Cargo
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {onAddCountry && (
        <AddCountryModal
          isOpen={addOpen}
          lang={lang}
          existingCountries={countries}
          onAdd={onAddCountry}
          onClose={() => setAddOpen(false)}
        />
      )}
    </section>
  );
};
