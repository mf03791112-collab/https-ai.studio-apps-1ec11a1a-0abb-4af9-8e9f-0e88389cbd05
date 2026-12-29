import React from 'react';

export type CountryFlagSize = 'xs' | 'sm' | 'md' | 'lg';

interface CountryFlagProps {
  code: string;
  countryName?: string;
  size?: CountryFlagSize;
  className?: string;
}

const SIZE_CLASSES: Record<CountryFlagSize, string> = {
  xs: 'h-3.5! w-[19px]! rounded-[2px]',
  sm: 'h-[18px]! w-6! rounded-[3px]',
  md: 'h-7! w-[37px]! rounded-[4px]',
  lg: 'h-10! w-[53px]! rounded-[6px]',
};

/**
 * Renders a crisp 4:3 vector flag from `flag-icons` for any ISO 3166-1 alpha-2 code
 * (including XK, TW, PS, and SO) so flags display identically on Linux, Windows, and mobile.
 */
export const CountryFlag: React.FC<CountryFlagProps> = ({
  code,
  countryName,
  size = 'md',
  className = '',
}) => {
  const normalized = code.trim().toLowerCase();
  const isValid = /^[a-z]{2}$/.test(normalized);

  if (!isValid) {
    return null;
  }

  return (
    <span
      role={countryName ? 'img' : undefined}
      aria-label={countryName ? `${countryName} flag` : undefined}
      aria-hidden={countryName ? undefined : true}
      className={`fi fi-${normalized} shrink-0 bg-cover! leading-none! ring-1 ring-slate-900/12 shadow-2xs ${SIZE_CLASSES[size]} ${className}`}
    />
  );
};
