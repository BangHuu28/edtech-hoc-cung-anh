import React from 'react';

export const NUMBER_WORDS_VI = [
  'Một',
  'Hai',
  'Ba',
  'Bốn',
  'Năm',
  'Sáu',
  'Bảy',
  'Tám',
  'Chín',
  'Mười',
];

export const MATH_ITEM_META = {
  apple: { label: 'Quả táo', countUnit: 'quả' },
  star: { label: 'Ngôi sao', countUnit: 'sao' },
  candy: { label: 'Cái kẹo', countUnit: 'kẹo' },
  car: { label: 'Ô tô', countUnit: 'xe' },
};

/**
 * Todo Math inspired 1–10 unit rod palette (fill + darker 3D lip border).
 */
export const NUMBER_BAR_COLORS = {
  1: { bg: '#F43F5E', border: '#BE123C', text: '#FFFFFF', divider: 'rgba(255,255,255,0.35)' },
  2: { bg: '#F97316', border: '#C2410C', text: '#FFFFFF', divider: 'rgba(255,255,255,0.35)' },
  3: { bg: '#00A8FF', border: '#0077CC', text: '#FFFFFF', divider: 'rgba(255,255,255,0.35)' },
  4: { bg: '#22C55E', border: '#15803D', text: '#FFFFFF', divider: 'rgba(255,255,255,0.35)' },
  5: { bg: '#FACC15', border: '#CA8A04', text: '#1E293B', divider: 'rgba(15,23,42,0.2)' },
  6: { bg: '#8B5CF6', border: '#6D28D9', text: '#FFFFFF', divider: 'rgba(255,255,255,0.35)' },
  7: { bg: '#EC4899', border: '#BE185D', text: '#FFFFFF', divider: 'rgba(255,255,255,0.35)' },
  8: { bg: '#14B8A6', border: '#0F766E', text: '#FFFFFF', divider: 'rgba(255,255,255,0.35)' },
  9: { bg: '#3B82F6', border: '#1D4ED8', text: '#FFFFFF', divider: 'rgba(255,255,255,0.35)' },
  10: { bg: '#EF4444', border: '#B91C1C', text: '#FFFFFF', divider: 'rgba(255,255,255,0.35)' },
};

/**
 * Crisp geometric SVG illustrations for math objects (apple, star, candy, car).
 */
export default function MathItemIcon({ type = 'apple', size = 54, className = '' }) {
  if (type === 'star') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M32 6L39.6 21.4L56.6 23.9L44.3 35.9L47.2 52.8L32 44.8L16.8 52.8L19.7 35.9L7.4 23.9L24.4 21.4L32 6Z"
          fill="#FACC15"
          stroke="#CA8A04"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M32 13L36.5 22.5L47 24L39.5 31.3"
          stroke="#FEF9C3"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === 'candy') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {/* Left & Right wrapper wings */}
        <path
          d="M17 32L6 22V42L17 32Z"
          fill="#FB7185"
          stroke="#BE123C"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M47 32L58 22V42L47 32Z"
          fill="#FB7185"
          stroke="#BE123C"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Candy body */}
        <circle cx="32" cy="32" r="16" fill="#F43F5E" stroke="#BE123C" strokeWidth="3.5" />
        {/* Candy stripes */}
        <path
          d="M23 20C28 24 30 38 25 45"
          stroke="#FEF08A"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M35 18C40 24 41 38 36 46"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === 'car') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {/* Car Roof */}
        <path
          d="M18 28L23 16H41L46 28H18Z"
          fill="#38BDF8"
          stroke="#0369A1"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Windshield */}
        <path
          d="M23 26L26 19H38L41 26H23Z"
          fill="#E0F2FE"
        />
        {/* Car Body */}
        <rect
          x="8"
          y="27"
          width="48"
          height="18"
          rx="8"
          fill="#00A8FF"
          stroke="#0369A1"
          strokeWidth="3.5"
        />
        {/* Headlights */}
        <circle cx="14" cy="35" r="2.8" fill="#FACC15" />
        <circle cx="50" cy="35" r="2.8" fill="#FACC15" />
        {/* Wheels */}
        <circle cx="20" cy="46" r="7" fill="#334155" stroke="#0F172A" strokeWidth="3" />
        <circle cx="20" cy="46" r="2.6" fill="#CBD5E1" />
        <circle cx="44" cy="46" r="7" fill="#334155" stroke="#0F172A" strokeWidth="3" />
        <circle cx="44" cy="46" r="2.6" fill="#CBD5E1" />
      </svg>
    );
  }

  // Default: Apple
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Stem */}
      <path
        d="M32 18C32 12 35 8 39 7"
        stroke="#78350F"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Leaf */}
      <path
        d="M33 15C38 9 46 10 48 15C43 19 37 19 33 15Z"
        fill="#22C55E"
        stroke="#15803D"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Apple Body */}
      <path
        d="M32 20C25 16 12 20 12 34C12 46 21 55 28 55C30.5 55 31.5 53.5 32 53.5C32.5 53.5 33.5 55 36 55C43 55 52 46 52 34C52 20 39 16 32 20Z"
        fill="#F43F5E"
        stroke="#BE123C"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Glossy Highlight */}
      <path
        d="M19 28C18 32 18 37 21 41"
        stroke="#FDA4AF"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
