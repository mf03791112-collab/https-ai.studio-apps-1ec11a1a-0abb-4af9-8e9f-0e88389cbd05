import type { WorldCountry } from '../types/agency';

export interface CountryColorTheme {
  cardBorder: string;
  topAccent: string;
  codeText: string;
  codeBg: string;
  nameText: string;
  hubText: string;
  flightIcon: string;
  flightText: string;
}

export interface ContinentColorTheme {
  labelText: string;
  activeTab: string;
  inactiveTab: string;
}

export const CONTINENT_THEMES: Record<'All' | WorldCountry['continent'], ContinentColorTheme> = {
  All: {
    labelText: 'text-teal-700',
    activeTab: 'bg-teal-700 text-white shadow-xs',
    inactiveTab: 'text-teal-700 hover:bg-teal-50',
  },
  Africa: {
    labelText: 'text-emerald-700',
    activeTab: 'bg-emerald-700 text-white shadow-xs',
    inactiveTab: 'text-emerald-700 hover:bg-emerald-50',
  },
  'Middle East': {
    labelText: 'text-amber-700',
    activeTab: 'bg-amber-600 text-white shadow-xs',
    inactiveTab: 'text-amber-700 hover:bg-amber-50',
  },
  Europe: {
    labelText: 'text-blue-700',
    activeTab: 'bg-blue-700 text-white shadow-xs',
    inactiveTab: 'text-blue-700 hover:bg-blue-50',
  },
  Asia: {
    labelText: 'text-rose-700',
    activeTab: 'bg-rose-700 text-white shadow-xs',
    inactiveTab: 'text-rose-700 hover:bg-rose-50',
  },
  Americas: {
    labelText: 'text-violet-700',
    activeTab: 'bg-violet-700 text-white shadow-xs',
    inactiveTab: 'text-violet-700 hover:bg-violet-50',
  },
  Oceania: {
    labelText: 'text-cyan-700',
    activeTab: 'bg-cyan-700 text-white shadow-xs',
    inactiveTab: 'text-cyan-700 hover:bg-cyan-50',
  },
};

const PALETTE: CountryColorTheme[] = [
  {
    cardBorder: 'border-sky-200 hover:border-sky-400',
    topAccent: 'bg-sky-600',
    codeText: 'text-sky-800',
    codeBg: 'bg-sky-50 ring-sky-200',
    nameText: 'text-sky-900',
    hubText: 'text-teal-700',
    flightIcon: 'text-indigo-600',
    flightText: 'text-indigo-800',
  },
  {
    cardBorder: 'border-emerald-200 hover:border-emerald-400',
    topAccent: 'bg-emerald-600',
    codeText: 'text-emerald-800',
    codeBg: 'bg-emerald-50 ring-emerald-200',
    nameText: 'text-emerald-900',
    hubText: 'text-cyan-700',
    flightIcon: 'text-blue-600',
    flightText: 'text-blue-800',
  },
  {
    cardBorder: 'border-rose-200 hover:border-rose-400',
    topAccent: 'bg-rose-600',
    codeText: 'text-rose-800',
    codeBg: 'bg-rose-50 ring-rose-200',
    nameText: 'text-rose-900',
    hubText: 'text-amber-700',
    flightIcon: 'text-purple-600',
    flightText: 'text-purple-800',
  },
  {
    cardBorder: 'border-indigo-200 hover:border-indigo-400',
    topAccent: 'bg-indigo-600',
    codeText: 'text-indigo-800',
    codeBg: 'bg-indigo-50 ring-indigo-200',
    nameText: 'text-indigo-900',
    hubText: 'text-emerald-700',
    flightIcon: 'text-sky-600',
    flightText: 'text-sky-800',
  },
  {
    cardBorder: 'border-amber-200 hover:border-amber-400',
    topAccent: 'bg-amber-500',
    codeText: 'text-amber-800',
    codeBg: 'bg-amber-50 ring-amber-200',
    nameText: 'text-amber-900',
    hubText: 'text-rose-700',
    flightIcon: 'text-teal-600',
    flightText: 'text-teal-800',
  },
  {
    cardBorder: 'border-violet-200 hover:border-violet-400',
    topAccent: 'bg-violet-600',
    codeText: 'text-violet-800',
    codeBg: 'bg-violet-50 ring-violet-200',
    nameText: 'text-violet-900',
    hubText: 'text-indigo-700',
    flightIcon: 'text-rose-600',
    flightText: 'text-rose-800',
  },
  {
    cardBorder: 'border-teal-200 hover:border-teal-400',
    topAccent: 'bg-teal-600',
    codeText: 'text-teal-800',
    codeBg: 'bg-teal-50 ring-teal-200',
    nameText: 'text-teal-900',
    hubText: 'text-blue-700',
    flightIcon: 'text-amber-600',
    flightText: 'text-amber-800',
  },
  {
    cardBorder: 'border-fuchsia-200 hover:border-fuchsia-400',
    topAccent: 'bg-fuchsia-600',
    codeText: 'text-fuchsia-800',
    codeBg: 'bg-fuchsia-50 ring-fuchsia-200',
    nameText: 'text-fuchsia-900',
    hubText: 'text-violet-700',
    flightIcon: 'text-emerald-600',
    flightText: 'text-emerald-800',
  },
  {
    cardBorder: 'border-cyan-200 hover:border-cyan-400',
    topAccent: 'bg-cyan-600',
    codeText: 'text-cyan-800',
    codeBg: 'bg-cyan-50 ring-cyan-200',
    nameText: 'text-cyan-900',
    hubText: 'text-sky-700',
    flightIcon: 'text-violet-600',
    flightText: 'text-violet-800',
  },
  {
    cardBorder: 'border-orange-200 hover:border-orange-400',
    topAccent: 'bg-orange-600',
    codeText: 'text-orange-800',
    codeBg: 'bg-orange-50 ring-orange-200',
    nameText: 'text-orange-900',
    hubText: 'text-teal-700',
    flightIcon: 'text-blue-600',
    flightText: 'text-blue-800',
  },
];

const FEATURED_THEMES: Record<string, CountryColorTheme> = {
  SO: {
    cardBorder: 'border-sky-400 ring-1 ring-sky-400/25',
    topAccent: 'bg-sky-500',
    codeText: 'text-sky-800',
    codeBg: 'bg-sky-50 ring-sky-300',
    nameText: 'text-sky-900',
    hubText: 'text-emerald-700',
    flightIcon: 'text-teal-600',
    flightText: 'text-teal-800',
  },
  TR: {
    cardBorder: 'border-red-300 ring-1 ring-red-300/30',
    topAccent: 'bg-red-600',
    codeText: 'text-red-800',
    codeBg: 'bg-red-50 ring-red-200',
    nameText: 'text-red-900',
    hubText: 'text-sky-700',
    flightIcon: 'text-indigo-600',
    flightText: 'text-indigo-800',
  },
  SA: {
    cardBorder: 'border-emerald-300 ring-1 ring-emerald-300/25',
    topAccent: 'bg-emerald-700',
    codeText: 'text-emerald-800',
    codeBg: 'bg-emerald-50 ring-emerald-300',
    nameText: 'text-emerald-900',
    hubText: 'text-amber-700',
    flightIcon: 'text-teal-600',
    flightText: 'text-teal-800',
  },
  AE: {
    cardBorder: 'border-indigo-300 ring-1 ring-indigo-300/25',
    topAccent: 'bg-indigo-600',
    codeText: 'text-indigo-800',
    codeBg: 'bg-indigo-50 ring-indigo-200',
    nameText: 'text-indigo-900',
    hubText: 'text-rose-700',
    flightIcon: 'text-sky-600',
    flightText: 'text-sky-800',
  },
};

export function getCountryColorTheme(code: string): CountryColorTheme {
  const upper = code.trim().toUpperCase();
  if (FEATURED_THEMES[upper]) {
    return FEATURED_THEMES[upper];
  }
  let hash = 0;
  for (let i = 0; i < upper.length; i += 1) {
    hash = (hash * 31 + upper.charCodeAt(i)) % 997;
  }
  return PALETTE[hash % PALETTE.length];
}

export function getVisaBadgeStyle(visaSummary: string): { icon: string; text: string } {
  const lower = visaSummary.toLowerCase();
  if (lower.includes('home base') || lower.includes('dispatch')) {
    return { icon: 'text-teal-600', text: 'text-teal-800 font-semibold' };
  }
  if (lower.includes('hajj') || lower.includes('umrah') || lower.includes('all-inclusive')) {
    return { icon: 'text-violet-600', text: 'text-violet-800 font-semibold' };
  }
  if (lower.includes('e-visa') || lower.includes('eta') || lower.includes('arrival') || lower.includes('digital')) {
    return { icon: 'text-emerald-600', text: 'text-emerald-800 font-medium' };
  }
  if (lower.includes('schengen')) {
    return { icon: 'text-blue-600', text: 'text-blue-800 font-medium' };
  }
  if (lower.includes('embassy') || lower.includes('permit') || lower.includes('sponsor')) {
    return { icon: 'text-amber-600', text: 'text-amber-800 font-medium' };
  }
  return { icon: 'text-indigo-600', text: 'text-indigo-800 font-medium' };
}

export const HUB_CHIP_COLORS = [
  'border-sky-200 bg-sky-50 text-sky-900',
  'border-emerald-200 bg-emerald-50 text-emerald-900',
  'border-amber-200 bg-amber-50 text-amber-900',
  'border-indigo-200 bg-indigo-50 text-indigo-900',
  'border-rose-200 bg-rose-50 text-rose-900',
  'border-teal-200 bg-teal-50 text-teal-900',
];
