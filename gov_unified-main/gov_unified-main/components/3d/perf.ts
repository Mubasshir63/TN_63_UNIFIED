/** Decides how rich the motion should be. */
export const reducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const lowEnd = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const n = navigator as any;
  return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 4) <= 2;
};

/** 'full' = WebGL scene, 'lite' = CSS-only motion. */
export const motionLevel = (): 'full' | 'lite' => {
  if (reducedMotion() || lowEnd()) return 'lite';
  try {
    const c = document.createElement('canvas');
    if (!(c.getContext('webgl2') || c.getContext('webgl'))) return 'lite';
  } catch { return 'lite'; }
  return 'full';
};
