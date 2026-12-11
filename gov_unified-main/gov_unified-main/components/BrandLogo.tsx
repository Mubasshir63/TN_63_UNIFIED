import React, { useId } from 'react';
import { HANDS } from './handsData';

/** Unified emblem: two hands shaking, in royal yellow and deep red, on a warm cream tile. */
export const BrandMark: React.FC<{ size?: number; className?: string }> = ({ size = 64, className }) => {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} role="img" aria-label="Unified">
      <defs>
        <linearGradient id={`bg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF8E1" />
          <stop offset="1" stopColor="#FFE9A8" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="28" fill={`url(#bg${id})`} />
      <g transform="translate(18.3,21.4) scale(0.17)">
        <path d={HANDS.k} fill="#1a1a1a" fillRule="evenodd" />
        <path d={HANDS.y} fill="#FFC20E" />
        <path d={HANDS.r} fill="#C8102E" />
      </g>
    </svg>
  );
};

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  /** "dark" = for dark / red backgrounds (gold text). "light" = for light backgrounds (red text). */
  tone?: 'light' | 'dark';
  withTagline?: boolean;
}

const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'lg', tone = 'light', withTagline = false }) => {
  const mark = size === 'lg' ? 84 : size === 'md' ? 56 : 36;
  const text = size === 'lg' ? 'text-4xl' : size === 'md' ? 'text-2xl' : 'text-lg';
  return (
    <div className="flex flex-col items-center">
      <BrandMark size={mark} className="drop-shadow-lg" />
      <div
        className={`mt-3 font-black tracking-[0.18em] ${text} ${
          tone === 'dark'
            ? 'text-transparent bg-clip-text bg-gradient-to-b from-brand-200 to-brand-500'
            : 'text-crimson-700'
        }`}
      >
        UNIFIED
      </div>
      {withTagline && (
        <div className={`mt-1 text-[11px] font-bold uppercase tracking-[0.25em] ${tone === 'dark' ? 'text-brand-200' : 'text-ink-500'}`}>
          Tamil Nadu · தமிழ்நாடு
        </div>
      )}
    </div>
  );
};

export default BrandLogo;
