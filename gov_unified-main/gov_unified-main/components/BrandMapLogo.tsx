import React from 'react';
import { HANDS } from './handsData';
import { TN_PATH } from './tnMapData';

/** The same logo as the splash screen, at rest: joined hands over a golden Tamil Nadu outline. */
const BrandMapLogo: React.FC<{ size?: number; className?: string }> = ({ size = 120, className = '' }) => (
  <div className={`relative fx-float ${className}`} style={{ width: size, height: size }}>
    <style>{`
      .bml-map path { fill:#F5B800; fill-opacity:.16; stroke:#E0A100; stroke-width:1.3; stroke-linejoin:round; stroke-dasharray:520; stroke-dashoffset:520; animation: bmlDraw 1.4s ease-out .2s forwards; filter: drop-shadow(0 0 3px rgba(245,184,0,.55)); }
      @keyframes bmlDraw { to { stroke-dashoffset:0; } }
      @media (prefers-reduced-motion: reduce) { .bml-map path { animation-duration:.01s; animation-delay:0s; } }
    `}</style>
    <svg className="bml-map absolute" style={{ left: '50%', top: '50%', height: '104%', width: 'auto', transform: 'translate(-50%,-50%)', overflow: 'visible' }} viewBox="167 550 88 118" aria-hidden="true"><path d={TN_PATH} /></svg>
    <svg className="absolute inset-0" style={{ overflow: 'visible' }} viewBox="0 0 120 120" role="img" aria-label="Unified: two hands joined">
      <svg x="18.3" y="21.4" width="83.5" height="77.2" viewBox="-20 -20 531 494" overflow="visible">
        <path d={HANDS.y} fill="#FFC20E" stroke="#1a1a1a" strokeWidth="26" strokeLinejoin="round" paintOrder="stroke" />
        <path d={HANDS.r} fill="#C8102E" stroke="#1a1a1a" strokeWidth="26" strokeLinejoin="round" paintOrder="stroke" />
      </svg>
    </svg>
  </div>
);

export default BrandMapLogo;
