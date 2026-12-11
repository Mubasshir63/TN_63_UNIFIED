import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { markStorySeen } from '../utils/storySeen';
import { posterFor } from '../utils/fallbackImage';

const SLIDE_MS = 5500;
import type { MinistryStory, Page } from '../types';

interface MinistryStoryViewerModalProps {
  story: MinistryStory | null;
  onClose: () => void;
  onNavigatePage: (page: Page) => void;
  onNavigateService: (serviceId: string) => void;
  onOpenBribeModal: () => void;
  onOpenProfile?: (ministryId: string) => void;
}

export const MinistryStoryViewerModal: React.FC<MinistryStoryViewerModalProps> = ({
  story,
  onClose,
  onNavigatePage,
  onNavigateService,
  onOpenBribeModal,
  onOpenProfile
}) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const idxRef = useRef(0);
  idxRef.current = currentSlideIndex;

  useEffect(() => {
    setCurrentSlideIndex(0);
    setProgress(0);
    if (story) markStorySeen(story.id);
  }, [story]);

  // Auto-play: fills the progress bar, then moves on. Press and hold to pause.
  useEffect(() => {
    if (!story || paused) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last; last = now;
      setProgress(p => {
        const n = p + dt / SLIDE_MS;
        if (n >= 1) {
          if (idxRef.current < story.slides.length - 1) { setCurrentSlideIndex(i => i + 1); return 0; }
          onClose(); return 1;
        }
        return n;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [story, paused]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!story || !story.slides || story.slides.length === 0) return null;

  const currentSlide = story.slides[currentSlideIndex];

  const handleNextSlide = () => {
    setProgress(0);
    if (currentSlideIndex < story.slides.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrevSlide = () => {
    setProgress(0);
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(prev => prev - 1);
    }
  };

  const handleCtaClick = () => {
    onClose();
    if (story.ministryId === 'vigilance-anti-corruption') {
      onOpenBribeModal();
    } else if (currentSlide.ctaPage) {
      onNavigatePage(currentSlide.ctaPage);
    } else if (currentSlide.ctaServiceId) {
      onNavigateService(currentSlide.ctaServiceId);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[1000] bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-fadeIn">
      
      {/* DESKTOP NAV ARROWS */}
      <button
        onClick={handlePrevSlide}
        disabled={currentSlideIndex === 0}
        className="hidden md:flex absolute left-6 z-40 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 disabled:opacity-30 disabled:cursor-not-allowed text-white items-center justify-center text-xl font-bold transition-all shadow-lg border border-white/20"
        aria-label="Previous Slide"
      >
        ←
      </button>

      <button
        onClick={handleNextSlide}
        className="hidden md:flex absolute right-6 z-40 w-12 h-12 rounded-full bg-white/20 hover:bg-white/40 text-white items-center justify-center text-xl font-bold transition-all shadow-lg border border-white/20"
        aria-label="Next Slide"
      >
        →
      </button>

      {/* ADAPTABLE DESKTOP & MOBILE STORY CONTAINER */}
      <div className="relative w-full max-w-md md:max-w-4xl h-[92vh] md:h-[80vh] bg-stone-950 rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-2xl border border-white/15">
        
        {/* Progress Bars */}
        <div className="absolute top-3 inset-x-3 z-30 flex gap-1.5 px-2">
          {story.slides.map((slide, idx) => (
            <div key={slide.id} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-white"
                style={{ width: `${idx < currentSlideIndex ? 100 : idx === currentSlideIndex ? progress * 100 : 0}%` }}
              />
            </div>
          ))}
        </div>

        {/* Media Preview Column */}
        <div className="relative w-full md:w-3/5 h-2/3 md:h-full bg-stone-950 flex items-center justify-center overflow-hidden">
          <img
            key={currentSlide.id}
            src={currentSlide.mediaUrl}
            alt={story.ministryName}
            onError={e => { const el = e.currentTarget; if (!el.dataset.fb) { el.dataset.fb = '1'; el.src = posterFor(story.ministryId, story.ministryName); } }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60 pointer-events-none md:hidden" />

          {/* Mobile Click Overlay */}
          <div className="absolute inset-0 flex z-10 md:hidden select-none"
            onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)} onPointerCancel={() => setPaused(false)}>
            <div className="w-1/3 h-full cursor-pointer" onClick={handlePrevSlide} />
            <div className="w-2/3 h-full cursor-pointer" onClick={handleNextSlide} />
          </div>
        </div>

        {/* Story Details Sidebar (Adapts on Desktop) */}
        <div className="w-full md:w-2/5 h-1/3 md:h-full bg-stone-950 p-5 md:p-8 flex flex-col justify-between text-white border-t md:border-t-0 md:border-l border-white/10 z-20">
          
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 cursor-pointer" role="button" tabIndex={0} aria-label="Open profile" onClick={() => onOpenProfile?.(story.ministryId)}>
              <div className="w-10 h-10 rounded-full overflow-hidden border border-white/40 flex-shrink-0 bg-stone-900 shadow-md">
                {story.avatarImg ? (
                  <img src={story.avatarImg} alt={story.ministryName} className="w-full h-full object-cover" />
                ) : (
                  <div className={`w-full h-full ${story.avatarBg} text-white flex items-center justify-center text-sm font-bold`}>
                    {story.avatarIcon}
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs sm:text-sm font-extrabold text-white leading-tight">{story.ministryName}</p>
                <p className="text-[11px] text-brand-400 font-bold mt-0.5">● {currentSlide.timestamp}</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm font-bold transition-all border border-white/20"
              aria-label="Close Story"
            >
              ✕
            </button>
          </div>

          {/* Caption Content */}
          <div className="my-auto space-y-4 py-3 overflow-y-auto max-h-[40vh] md:max-h-[50vh]">
            <p className="text-sm md:text-base font-semibold text-stone-100 leading-relaxed">
              {currentSlide.caption}
            </p>

            {currentSlide.captionTA && (
              <div className="bg-amber-950/50 p-3 rounded-2xl border border-amber-500/30 text-xs md:text-sm font-medium text-amber-300">
                <span className="font-extrabold text-amber-300 bg-amber-900/60 px-2 py-0.5 rounded text-[10px] uppercase mr-1.5">Tamil Summary</span>
                <span>{currentSlide.captionTA}</span>
              </div>
            )}
          </div>

          {/* Call to Action Button */}
          {currentSlide.ctaText && (
            <button
              onClick={handleCtaClick}
              className="w-full py-3.5 bg-gradient-to-r from-crimson-500 to-teal-500 hover:from-brand-400 hover:to-teal-400 text-stone-950 font-black text-xs md:text-sm rounded-2xl shadow-xl transition-all transform active:scale-95 flex items-center justify-center gap-2"
            >
              <span>{currentSlide.ctaText}</span>
              <span>→</span>
            </button>
          )}

        </div>
      </div>
    </div>,
    document.body
  );
};
