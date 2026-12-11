import React, { Suspense, lazy, useMemo } from 'react';
import { BrandMark } from '../BrandLogo';
import { motionLevel } from './perf';

const Scene = lazy(() => import('./HeroScene3D'));

/** 3D emblem on capable phones; floating CSS-3D emblem otherwise. */
const Hero3D: React.FC<{ className?: string; size?: number; compact?: boolean }> = ({ className = '', size = 220, compact }) => {
  const level = useMemo(motionLevel, []);
  const fallback = (
    <div className="flex items-center justify-center w-full h-full" style={{ perspective: 700 }}>
      <div className="fx-float"><BrandMark size={size * 0.6} className="drop-shadow-2xl" /></div>
    </div>
  );
  return (
    <div className={className} style={{ width: size, height: size }}>
      {level === 'full'
        ? <Suspense fallback={fallback}><Scene className="w-full h-full" compact={compact} /></Suspense>
        : fallback}
    </div>
  );
};
export default Hero3D;
