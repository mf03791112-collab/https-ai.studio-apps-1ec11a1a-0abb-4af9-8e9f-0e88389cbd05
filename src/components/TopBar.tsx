import React from 'react';
import type { LanguageCode, MainSection } from '../types/agency';

interface TopBarProps {
  activeSection: MainSection;
  onSelectSection: (section: MainSection) => void;
  onPrimaryRequestClick: () => void;
  lang: LanguageCode;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onSelectSection,
  onPrimaryRequestClick,
  lang,
}) => {
  const navItems: Array<{ id: MainSection; labelEn: string; labelSo: string }> = [
    { id: 'divisions', labelEn: '7 Divisions', labelSo: '7-da Qaybood' },
    { id: 'turkey', labelEn: 'Turkey All-Inclusive', labelSo: 'Turkiga All-Inclusive' },
    { id: 'countries', labelEn: 'World Countries', labelSo: 'Waddamada Caalamka' },
    { id: 'accounts', labelEn: 'Agency Accounts', labelSo: 'Xisaabaadka' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onSelectSection('divisions')}
          className="font-display text-left text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          Al Jazeera Travel Agency
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  isActive
                    ? 'text-teal-800 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'so' ? item.labelSo : item.labelEn}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-teal-700"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryRequestClick}
            className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            {lang === 'so' ? 'Codsiga Cusub' : 'New Request'}
          </button>
        </div>
      </div>

      {/* Mobile secondary nav row (compact to stay well under 15% height cap) */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-between gap-2 border-t border-slate-100 px-4 py-1.5 text-[11px] font-medium"
      >
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          const mobileLabel =
            item.id === 'divisions'
              ? lang === 'so' ? '7 Qaybood' : 'Divisions'
              : item.id === 'turkey'
              ? lang === 'so' ? 'Turkiga' : 'Turkey'
              : item.id === 'countries'
              ? lang === 'so' ? 'Caalamka' : 'Countries'
              : lang === 'so' ? 'Xisaabaadka' : 'Accounts';
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`whitespace-nowrap shrink-0 py-1 ${
                isActive ? 'text-teal-800 font-semibold underline underline-offset-4' : 'text-slate-600'
              }`}
            >
              {mobileLabel}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
