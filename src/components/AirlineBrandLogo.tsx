import React from 'react';
import type { AirlinePartnerId } from '../data/airlines';

interface AirlineBrandLogoProps {
  airlineId: AirlinePartnerId;
  className?: string;
}

/**
 * Crisp inline vector airline brand lockups matching authentic airline visual identities
 * (zero external image hotlinks, retina sharp on desktop & mobile).
 */
export const AirlineBrandLogo: React.FC<AirlineBrandLogoProps> = ({
  airlineId,
  className = 'h-10 w-auto',
}) => {
  switch (airlineId) {
    case 'qatar-airways':
      return (
        <svg
          viewBox="0 0 185 50"
          className={className}
          role="img"
          aria-label="Qatar Airways"
        >
          <text
            x="4"
            y="29"
            fill="#5C0632"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="26"
            fontWeight="700"
            letterSpacing="1.2"
          >
            QATAR
          </text>
          <text
            x="16"
            y="41"
            fill="#6B7280"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="9"
            fontWeight="600"
            letterSpacing="1.4"
          >
            AIRWAYS
          </text>
          <text
            x="70"
            y="41"
            fill="#5C0632"
            fontFamily="system-ui, sans-serif"
            fontSize="10"
            fontWeight="700"
          >
            القطرية
          </text>
          {/* Stylized Oryx emblem */}
          <path
            d="M119 42c6-9 10-16 14-24 1-2 1-5 0-8 7 3 16 1 25-4-4 6-10 10-16 12 6 0 12-1 17-3-6 5-13 8-20 9 5 2 9 2 13 1-5 4-11 6-16 5 1 4 0 8-2 12-4-2-9-2-15 0z"
            fill="#5C0632"
          />
          <circle cx="129" cy="21" r="1.8" fill="#FFFFFF" />
        </svg>
      );

    case 'egyptair':
      return (
        <svg
          viewBox="0 0 190 50"
          className={className}
          role="img"
          aria-label="EGYPTAIR"
        >
          <text
            x="4"
            y="34"
            fill="#002D72"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="26"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="0.5"
          >
            EGYPTAIR
          </text>
          {/* Horus falcon head/wing silhouette */}
          <path
            d="M153 12c10-2 19 0 27 4-6 1-11 3-14 7 5-1 9-1 13 1-6 2-12 4-16 8 4-1 7 0 10 2-7 1-13 3-17 7-3-8-4-16 0-22-1-3-2-5-3-7z"
            fill="#002D72"
          />
          <path
            d="M156 18c5-2 11-2 16 0-5 2-9 5-12 9 0-3-1-6-4-9z"
            fill="#3B82F6"
            opacity="0.35"
          />
        </svg>
      );

    case 'ethiopian':
      return (
        <svg
          viewBox="0 0 195 52"
          className={className}
          role="img"
          aria-label="Ethiopian Airlines"
        >
          <text
            x="4"
            y="34"
            fill="#DA121A"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="24"
            fontWeight="700"
            letterSpacing="-0.4"
          >
            Ethiopian
          </text>
          <text
            x="56"
            y="47"
            fill="#DA121A"
            fontFamily="system-ui, sans-serif"
            fontSize="11"
            fontWeight="700"
          >
            የኢትዮጵያ
          </text>
          {/* Iconic Green/Yellow/Red tail wing */}
          <path
            d="M122 33c18-1 34-12 44-27-1 10-7 21-20 27-8 4-17 4-24 0z"
            fill="#078930"
          />
          <path
            d="M124 35c16 0 30-8 40-21-2 9-9 18-20 23-7 3-14 2-20-2z"
            fill="#FCDD09"
          />
          <path
            d="M127 37c13 0 24-5 33-14-3 7-10 13-19 16-5 2-10 1-14-2z"
            fill="#DA121A"
          />
        </svg>
      );

    case 'emirates':
      return (
        <svg
          viewBox="0 0 165 54"
          className={className}
          role="img"
          aria-label="Emirates"
        >
          <rect x="4" y="4" width="157" height="46" rx="2" fill="#D71921" />
          <text
            x="82.5"
            y="35"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="27"
            fontWeight="700"
            letterSpacing="0.5"
          >
            Emirates
          </text>
        </svg>
      );

    case 'turkish-airlines':
      return (
        <svg
          viewBox="0 0 232 50"
          className={className}
          role="img"
          aria-label="Turkish Airlines"
        >
          <text
            x="2"
            y="31"
            fill="#1C2A5B"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="17"
            fontWeight="900"
            letterSpacing="0.6"
          >
            TURKISH AIRLINES
          </text>
          <circle cx="204" cy="25" r="18" fill="#C70A0C" />
          {/* Iconic white wing bird inside red circle */}
          <path
            d="M191 28c6-11 13-15 21-15-6 3-10 7-11 12 4-2 9-3 15-1-8 3-13 8-15 16-3-2-5-6-5-10-2 0-4 0-5-2z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'kenya-airways':
      return (
        <svg
          viewBox="0 0 198 50"
          className={className}
          role="img"
          aria-label="Kenya Airways"
        >
          <circle cx="25" cy="25" r="17" fill="none" stroke="#C8102E" strokeWidth="3.2" />
          <text
            x="25"
            y="31"
            textAnchor="middle"
            fill="#C8102E"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="16"
            fontWeight="900"
            fontStyle="italic"
          >
            KQ
          </text>
          <text
            x="50"
            y="32"
            fill="#C8102E"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="21"
            fontWeight="800"
            fontStyle="italic"
            letterSpacing="-0.3"
          >
            Kenya Airways
          </text>
        </svg>
      );

    case 'flydubai':
      return (
        <svg
          viewBox="0 0 148 52"
          className={className}
          role="img"
          aria-label="flydubai"
        >
          <text
            x="6"
            y="36"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="33"
            fontWeight="800"
            letterSpacing="-1"
          >
            <tspan fill="#F15A22">fly</tspan>
            <tspan fill="#0064B0">dubai</tspan>
          </text>
          <circle cx="136" cy="28" r="5" fill="#F15A22" />
        </svg>
      );

    case 'air-arabia':
      return (
        <svg
          viewBox="0 0 180 50"
          className={className}
          role="img"
          aria-label="Air Arabia"
        >
          <text
            x="90"
            y="34"
            textAnchor="middle"
            fill="#E40046"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="31"
            fontWeight="800"
            letterSpacing="-0.8"
          >
            AirArabia
          </text>
        </svg>
      );

    case 'tarco-air':
      return (
        <svg
          viewBox="0 0 198 54"
          className={className}
          role="img"
          aria-label="TARCO AIR"
        >
          {/* Dual red/blue wing mark above divider between TARCO and AIR */}
          <path
            d="M104 28c2-11 7-19 15-24-2 8-4 14-6 21l-9 3z"
            fill="#D71921"
          />
          <path
            d="M111 29c6-10 14-16 23-19-5 8-9 14-13 20l-10-1z"
            fill="#164194"
          />
          <text
            x="6"
            y="43"
            fill="#D71921"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="24"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="0.5"
          >
            TARCO
          </text>
          <text
            x="116"
            y="43"
            fill="#164194"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="24"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="0.5"
          >
            AIR
          </text>
        </svg>
      );

    case 'saudia':
      return (
        <svg
          viewBox="0 0 185 52"
          className={className}
          role="img"
          aria-label="Saudia"
        >
          {/* Classic green palm + crossed swords geometric emblem */}
          <g fill="#006C35" transform="translate(8, 6)">
            <path d="M24 14c0-5 2-9 6-11-2 4-2 7-1 11h-5zm-6 0c0-5-2-9-6-11 2 4 2 7 1 11h5zm3-1c-1-6 0-10 0-12 0 2 1 6 0 12z" />
            <path d="M2 16l19 12-19 10 14-10L2 16zm44 0L27 28l19 10-14-10 14-12z" />
            <path d="M24 15L15 39l9-12 9 12-9-24z" />
          </g>
          <text
            x="66"
            y="34"
            fill="#006C35"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="26"
            fontWeight="800"
            letterSpacing="-0.2"
          >
            Saudia
          </text>
        </svg>
      );

    case 'etihad':
      return (
        <svg viewBox="0 0 180 50" className={className} role="img" aria-label="Etihad Airways">
          <text
            x="90"
            y="29"
            textAnchor="middle"
            fill="#926A18"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="27"
            fontWeight="700"
            letterSpacing="2"
          >
            ETIHAD
          </text>
          <text
            x="90"
            y="42"
            textAnchor="middle"
            fill="#BD8B13"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="9"
            fontWeight="700"
            letterSpacing="3"
          >
            AIRWAYS
          </text>
        </svg>
      );

    case 'oman-air':
      return (
        <svg viewBox="0 0 180 50" className={className} role="img" aria-label="Oman Air">
          <path d="M12 31c10-14 22-20 34-18-10 4-19 11-26 22l-8-4z" fill="#00629B" />
          <path d="M22 33c7-9 15-14 23-14-7 4-13 9-18 17l-5-3z" fill="#C49A45" />
          <text
            x="52"
            y="33"
            fill="#00629B"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="22"
            fontWeight="800"
            letterSpacing="0.5"
          >
            OMAN AIR
          </text>
        </svg>
      );

    case 'kuwait-airways':
      return (
        <svg viewBox="0 0 198 50" className={className} role="img" aria-label="Kuwait Airways">
          <circle cx="24" cy="25" r="15" fill="#003087" />
          <path d="M14 29c5-10 13-13 21-10-6 2-11 6-14 14l-7-4z" fill="#FFFFFF" />
          <text
            x="46"
            y="24"
            fill="#003087"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="16"
            fontWeight="900"
            letterSpacing="0.8"
          >
            KUWAIT
          </text>
          <text
            x="46"
            y="38"
            fill="#0284C7"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="12"
            fontWeight="700"
            letterSpacing="1.6"
          >
            AIRWAYS
          </text>
        </svg>
      );

    case 'jazeera-airways':
      return (
        <svg viewBox="0 0 185 50" className={className} role="img" aria-label="Jazeera Airways">
          <rect x="6" y="13" width="28" height="24" rx="6" fill="#0072CE" />
          <text
            x="20"
            y="30"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="14"
            fontWeight="900"
          >
            J9
          </text>
          <text
            x="42"
            y="32"
            fill="#0072CE"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="23"
            fontWeight="800"
            letterSpacing="-0.5"
          >
            Jazeera
          </text>
        </svg>
      );

    case 'daallo':
      return (
        <svg viewBox="0 0 190 50" className={className} role="img" aria-label="Daallo Airlines">
          <circle cx="24" cy="25" r="15" fill="#0284C7" />
          <path d="M12 29l12-13 12 13-12-5-12 5z" fill="#FFFFFF" />
          <text
            x="46"
            y="26"
            fill="#0369A1"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="20"
            fontWeight="900"
            letterSpacing="0.8"
          >
            DAALLO
          </text>
          <text
            x="47"
            y="38"
            fill="#0EA5E9"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="9"
            fontWeight="700"
            letterSpacing="2.4"
          >
            AIRLINES
          </text>
        </svg>
      );

    case 'jubba':
      return (
        <svg viewBox="0 0 185 50" className={className} role="img" aria-label="Jubba Airways">
          <polygon points="24,8 40,25 24,42 8,25" fill="#0F766E" />
          <text
            x="24"
            y="29"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="12"
            fontWeight="900"
          >
            3J
          </text>
          <text
            x="47"
            y="26"
            fill="#0F766E"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="20"
            fontWeight="900"
            letterSpacing="0.8"
          >
            JUBBA
          </text>
          <text
            x="48"
            y="38"
            fill="#14B8A6"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            fontSize="9"
            fontWeight="700"
            letterSpacing="2.2"
          >
            AIRWAYS
          </text>
        </svg>
      );

    case 'air-djibouti':
      return (
        <svg viewBox="0 0 198 50" className={className} role="img" aria-label="Air Djibouti">
          <path d="M12 34L26 11l14 23H12z" fill="#1D4ED8" />
          <path d="M22 34l4-10 4 10h-8z" fill="#10B981" />
          <text
            x="46"
            y="31"
            fill="#1E3A8A"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="21"
            fontWeight="800"
            letterSpacing="-0.2"
          >
            Air Djibouti
          </text>
        </svg>
      );

    case 'salamair':
      return (
        <svg viewBox="0 0 185 50" className={className} role="img" aria-label="SalamAir">
          <circle cx="24" cy="25" r="15" fill="#009A93" />
          <path d="M15 26c4-6 11-8 17-5-4 4-9 8-17 11v-6z" fill="#A3E635" />
          <text
            x="45"
            y="32"
            fill="#009A93"
            fontFamily="'Outfit', system-ui, sans-serif"
            fontSize="24"
            fontWeight="800"
            letterSpacing="-0.4"
          >
            SalamAir
          </text>
        </svg>
      );
  }
};
