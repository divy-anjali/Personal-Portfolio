/**
 * -----------------------------------------------------------------------------
 * HERO SECTION — CINEMATIC FULL-SCREEN SCROLL-LOCKED VIDEO
 * -----------------------------------------------------------------------------
 * Pristine Media Rendering:
 * - Direct video rendering with opacity: 1 and NO filters/brightness/contrast/scale.
 * - Warm orange/peach tones, deep blue upper background, and skin tones match
 *   the original file exactly.
 * - NO full-screen dark overlay, NO vignette, NO left-to-right dark gradient.
 * - Minimal subtle top gradient (top 120px, max 25% black) and bottom gradient
 *   (bottom 160px, max 25% black) only.
 * - Soft text-shadow (0 2px 12px rgba(0,0,0,0.45)) on white text.
 * - Scroll lock, RAF lerp scrubbing, and overlay transitions preserved.
 * -----------------------------------------------------------------------------
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { portfolioData } from '../data/portfolioData';
import { prefersReducedMotion } from '../utils/effectsLoop';

export const Hero: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const nameParallaxRef = useRef<HTMLDivElement>(null);
  const descParallaxRef = useRef<HTMLDivElement>(null);
  const heroVisibleRef = useRef<boolean>(true);
  
  // Progress references for RAF lerping
  const targetProgressRef = useRef<number>(0);
  const currentProgressRef = useRef<number>(0);
  const isLockedRef = useRef<boolean>(true);
  const touchStartYRef = useRef<number>(0);

  // Component state for UI renders
  const [progress, setProgress] = useState<number>(0);
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [, setIsVideoReady] = useState<boolean>(false);
  const [videoDuration, setVideoDuration] = useState<number>(0);

  // Initialize video metadata and first frame
  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (video) {
      const dur = video.duration || 3.5;
      setVideoDuration(dur);
      setIsVideoReady(true);
      video.pause();
      video.currentTime = 0.001; // Render first frame immediately
    }
  };

  // Lock / Unlock html and body scroll
  const setScrollLock = useCallback((locked: boolean) => {
    isLockedRef.current = locked;
    setIsLocked(locked);
    if (locked) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
  }, []);

  // Set initial scroll lock on mount and clean up on unmount
  useEffect(() => {
    // Only lock if at top of page on mount
    if (window.scrollY <= 10) {
      setScrollLock(true);
      targetProgressRef.current = 0;
      currentProgressRef.current = 0;
    } else {
      setScrollLock(false);
      targetProgressRef.current = 1;
      currentProgressRef.current = 1;
      setProgress(1);
    }

    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [setScrollLock]);

  // Pause decorative parallax work when Hero is off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          heroVisibleRef.current = entries[0].isIntersecting;
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Main RAF Lerp loop for silky-smooth video scrubbing
  useEffect(() => {
    let rafId: number;
    const reduceMotion = prefersReducedMotion();

    const tick = () => {
      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      
      // Lerp factor (0.12 gives silky-smooth fluid deceleration)
      const diff = target - current;
      let next = current + diff * 0.12;

      // Snap if very close
      if (Math.abs(diff) < 0.001) {
        next = target;
      }

      currentProgressRef.current = next;
      setProgress(next);

      // Update vertical Y parallax directly on DOM nodes (0 to 24px in opposite directions)
      if (heroVisibleRef.current) {
        const yOffset = reduceMotion ? 0 : next * 24;
        if (nameParallaxRef.current) {
          nameParallaxRef.current.style.transform = `translate3d(0, ${(-yOffset).toFixed(2)}px, 0)`;
        }
        if (descParallaxRef.current) {
          descParallaxRef.current.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0)`;
        }
      }

      // Scrub the video
      const video = videoRef.current;
      if (video && video.duration && !isNaN(video.duration)) {
        if (!video.paused) {
          video.pause();
        }
        const targetTime = Math.max(0, Math.min(video.duration, next * video.duration));
        if (!video.seeking && Math.abs(video.currentTime - targetTime) > 0.015) {
          video.currentTime = targetTime;
        }
      }

      // Check if animation finished to release scroll lock
      if (isLockedRef.current && target >= 0.999 && next >= 0.985) {
        setScrollLock(false);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [videoDuration, setScrollLock]);

  // Capture wheel, touch, and keyboard events for scroll control
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (isLockedRef.current) {
        e.preventDefault();
        e.stopPropagation();

        // Normalize delta across mice and trackpads
        const delta = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
        const sensitivity = 0.0013;
        const next = Math.max(0, Math.min(1, targetProgressRef.current + delta * sensitivity));
        targetProgressRef.current = next;
      } else {
        // If at the very top of the page and scrolling upward, re-lock and scrub backward
        if (window.scrollY <= 3 && e.deltaY < -12) {
          e.preventDefault();
          e.stopPropagation();
          setScrollLock(true);
          targetProgressRef.current = Math.max(0, 1 + e.deltaY * 0.0013);
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const currentY = e.touches[0].clientY;
      const deltaY = touchStartYRef.current - currentY;
      touchStartYRef.current = currentY;

      if (isLockedRef.current) {
        e.preventDefault();
        const sensitivity = 0.0035;
        const next = Math.max(0, Math.min(1, targetProgressRef.current + deltaY * sensitivity));
        targetProgressRef.current = next;
      } else {
        // If user swiped downward at the top of the page, re-lock and scrub backward
        if (window.scrollY <= 3 && deltaY < -15) {
          e.preventDefault();
          setScrollLock(true);
          targetProgressRef.current = Math.max(0, 1 + deltaY * 0.0035);
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isLockedRef.current) return;
      
      const forwardKeys = ['ArrowDown', 'PageDown', ' '];
      const backwardKeys = ['ArrowUp', 'PageUp'];

      if (forwardKeys.includes(e.key)) {
        e.preventDefault();
        targetProgressRef.current = Math.min(1, targetProgressRef.current + 0.14);
      } else if (backwardKeys.includes(e.key)) {
        e.preventDefault();
        targetProgressRef.current = Math.max(0, targetProgressRef.current - 0.14);
      }
    };

    // Attach with non-passive capture to guarantee complete scroll interception
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false, capture: true });
    window.addEventListener('keydown', onKeyDown, { capture: true });

    return () => {
      window.removeEventListener('wheel', onWheel, { capture: true });
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove, { capture: true });
      window.removeEventListener('keydown', onKeyDown, { capture: true });
    };
  }, [setScrollLock]);

  // Instant navigation button handler (releases lock & scrolls smoothly)
  const handleNavigate = (targetId: string) => {
    targetProgressRef.current = 1;
    currentProgressRef.current = 1;
    setProgress(1);
    setScrollLock(false);

    setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  // Responsive state for mobile layout (< 768px)
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Progressive reveal calculations tied strictly to scroll progress:
  // 1. Right Side: Name + Title (appear TOGETHER between 20% and 35% progress)
  const nameProgress = Math.min(1, Math.max(0, (progress - 0.20) / 0.15));

  // 2. Left Side: Description (appears as NEXT step between 45% and 60% progress)
  const descProgress = Math.min(1, Math.max(0, (progress - 0.45) / 0.15));

  // 3. Bottom Center: Buttons (appear last between 90% and 100% progress)
  const buttonsProgress = Math.min(1, Math.max(0, (progress - 0.90) / 0.10));

  // Initial scroll prompt fades out before 20% progress (never overlaps any text or buttons)
  const promptOpacity = Math.max(0, 1 - progress * 5.0);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="hero-section relative w-full h-[100dvh] min-h-screen overflow-hidden text-[#DAD8EA] select-none"
    >
      {/* =========================================================================
          1. FULL-SCREEN VIDEO BACKGROUND (PRISTINE ORIGINAL COLORS, NO FILTERS)
          ========================================================================= */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <video
          ref={videoRef}
          src="/assets/aistudio/Person_looking_upward_portrait_20261023132918_924ed2fd.mp4"
          playsInline
          muted
          preload="auto"
          onLoadedMetadata={handleLoadedMetadata}
          className="hero-video w-full h-full object-cover object-center pointer-events-none select-none"
          style={{
            opacity: 1,
            filter: 'none',
          }}
        />

        {/* LAYER 1: charcoal recolor (masked off center face) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(180deg, #17171A 0%, #1E1D1F 55%, #24211F 100%)',
            mixBlendMode: 'color',
            opacity: 0.95,
            maskImage:
              'radial-gradient(ellipse 30% 62% at 50% 46%, transparent 0%, transparent 62%, #000 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 30% 62% at 50% 46%, transparent 0%, transparent 62%, #000 100%)',
          }}
        />

        {/* LAYER 2: depth (masked off center face) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: '#17171A',
            mixBlendMode: 'multiply',
            opacity: 0.35,
            maskImage:
              'radial-gradient(ellipse 30% 62% at 50% 46%, transparent 0%, transparent 62%, #000 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 30% 62% at 50% 46%, transparent 0%, transparent 62%, #000 100%)',
          }}
        />

        {/* LAYER 3: champagne rim light (masked off center face) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 28% 55% at 76% 48%, rgba(216,185,138,0.34) 0%, rgba(216,185,138,0) 70%)',
            mixBlendMode: 'screen',
            opacity: 0.6,
            maskImage:
              'radial-gradient(ellipse 30% 62% at 50% 46%, transparent 0%, transparent 62%, #000 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 30% 62% at 50% 46%, transparent 0%, transparent 62%, #000 100%)',
          }}
        />

        {/* Subtle static film-grain overlay above video (mix-blend-mode: overlay, opacity 0.12) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            mixBlendMode: 'overlay',
            opacity: 0.12,
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 220' width='220' height='220'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
            backgroundSize: '220px 220px',
            backgroundRepeat: 'repeat',
          }}
        />

        {/* Localized soft periwinkle glows behind left & right text blocks (never tinting center face) */}
        <div
          className="hidden md:block absolute top-1/2 -translate-y-1/2 right-0 w-[38vw] max-w-[520px] h-[340px] pointer-events-none"
          style={{
            opacity: nameProgress,
            background:
              'radial-gradient(ellipse at 70% 50%, rgba(74, 80, 194, 0.18) 0%, rgba(74, 80, 194, 0.06) 46%, transparent 72%)',
          }}
        />
        <div
          className="hidden md:block absolute top-1/2 -translate-y-1/2 left-0 w-[34vw] max-w-[460px] h-[300px] pointer-events-none"
          style={{
            opacity: descProgress,
            background:
              'radial-gradient(ellipse at 30% 50%, rgba(74, 80, 194, 0.18) 0%, rgba(74, 80, 194, 0.06) 46%, transparent 72%)',
          }}
        />

        {/* 
          Targeted subtle gradients ONLY for top bar and bottom hint:
          - Top bar: 120px, max 25% black fading to transparent
          - Bottom hint: 160px, max 25% black fading to transparent
        */}
        <div 
          className="hero-desktop-top-grad absolute top-0 inset-x-0 h-[120px] pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0) 100%)',
          }}
        />

        <div 
          className="hero-desktop-bottom-grad absolute bottom-0 inset-x-0 h-[160px] pointer-events-none"
          style={{
            background: 'linear-gradient(to top, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0) 100%)',
          }}
        />

        {/* Mobile-portrait-only edge gradients (hidden on desktop & landscape) */}
        <div className="hero-mobile-top-grad" aria-hidden="true" />
        <div className="hero-mobile-bottom-grad" aria-hidden="true" />

        {/* 120px smooth transition fade into About section (#14141C) */}
        <div className="section-fade-bottom" />

        {/* 160px bottom fade from transparent to #0D0D10 */}
        <div
          className="absolute bottom-0 inset-x-0 h-[160px] pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, transparent 0%, #0D0D10 100%)',
          }}
        />
      </div>

      {/* =========================================================================
          2. INITIAL SCROLL PROMPT (Visible on load, fades out before 20% progress)
          ========================================================================= */}
      {promptOpacity > 0.01 && (
        <div
          className="hero-scroll-prompt absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2.5 pointer-events-none transition-opacity duration-150"
          style={{ opacity: promptOpacity }}
        >
          <span 
            className="font-dm text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#DAD8EA] font-medium"
            style={{ textShadow: '0 2px 12px rgba(0,0,0,0.45)' }}
          >
            Scroll down to animate
          </span>
          <div className="w-5 h-8 sm:w-6 sm:h-9 rounded-full border border-white/40 flex items-start justify-center p-1.5 shadow-[0_2px_12px_rgba(0,0,0,0.45)] backdrop-blur-xs">
            <div 
              className="w-1.5 h-2 bg-[#BFC3FF] rounded-full animate-bounce"
              style={{ boxShadow: '0 0 8px rgba(191, 195, 255, 0.6)' }}
            />
          </div>
        </div>
      )}

      {/* =========================================================================
          3. RIGHT SIDE: NAME + TITLE (Revealed between 20% and 35% progress)
             - Right-aligned, ~5vw padding from right edge, middle 40% kept clear
             - DM Sans weight 600, tracking -0.03em, clamp(32px, 4vw, 64px)
             - Title: DM Sans weight 500, #BFC3FF, clamp(16px, 1.6vw, 24px)
          ========================================================================= */}
      <div
        className="hero-name-zone absolute z-10 transition-opacity duration-150 pointer-events-none
          top-20 inset-x-4 text-center
          md:top-1/2 md:inset-x-auto md:right-[5vw] md:text-right md:max-w-[40vw] lg:max-w-[34vw]"
        style={{
          opacity: nameProgress,
          transform: isMobile
            ? `translateY(${-(1 - nameProgress) * 16}px)`
            : `translateY(-55%) translateX(${(1 - nameProgress) * 36}px)`,
          pointerEvents: nameProgress > 0.4 ? 'auto' : 'none',
        }}
      >
        <div ref={nameParallaxRef} style={{ willChange: 'transform' }}>
          <h1 
            className="hero-name-title font-dm font-semibold uppercase text-white tracking-[-0.03em] leading-[1.0] text-[clamp(32px,4vw,64px)]"
            style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.45)' }}
          >
            Divy Anjali
          </h1>

          <div 
            className="hero-name-subtitle mt-2 sm:mt-2.5 font-dm font-medium text-[#BFC3FF] text-[clamp(16px,1.6vw,24px)] tracking-[0.01em]"
            style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.45)' }}
          >
            {portfolioData.personal.roleLabel}
          </div>

          <div
            className="hero-name-secondary mt-[4px] font-dm font-medium text-[#BFC3FF] text-[clamp(13.6px,1.36vw,20.4px)] tracking-[0.01em]"
            style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.45)' }}
          >
            Data &amp; AI
          </div>
        </div>
      </div>

      {/* =========================================================================
          4. LEFT SIDE: DESCRIPTION (Revealed between 45% and 60% progress)
             - Left-aligned, ~5vw padding from left edge, max-width 320px
             - DM Sans italic, weight 400, line-height 1.6, text 14-15px
          ========================================================================= */}
      <div
        className="hero-desc-zone absolute z-10 transition-opacity duration-150 pointer-events-none
          top-[160px] sm:top-[170px] inset-x-6 text-center max-w-[300px] sm:max-w-[320px] mx-auto
          md:top-1/2 md:inset-x-auto md:left-[5vw] md:text-left md:max-w-[320px] md:mx-0"
        style={{
          opacity: descProgress,
          transform: isMobile
            ? `translateY(${-(1 - descProgress) * 14}px)`
            : `translateY(-50%) translateX(${-(1 - descProgress) * 36}px)`,
          pointerEvents: descProgress > 0.4 ? 'auto' : 'none',
        }}
      >
        <div ref={descParallaxRef} style={{ willChange: 'transform' }}>
          <p 
            className="hero-desc-text font-dm italic font-normal text-[14px] sm:text-[15px] text-[#DAD8EA] leading-[1.6]"
            style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.45)' }}
          >
            {portfolioData.personal.subtext}
          </p>
        </div>
      </div>

      {/* =========================================================================
          5. BOTTOM CENTER: BUTTONS (Revealed between 90% and 100% progress)
             - Primary button: pill-shaped (980px radius), bg #FFFFFF, text #14141C
             - Secondary action: plain text link with a "›" arrow
          ========================================================================= */}
      <div
        className="hero-buttons-zone absolute bottom-[6vh] left-1/2 z-10 transition-opacity duration-150 flex flex-wrap items-center justify-center gap-4 sm:gap-6 whitespace-nowrap pointer-events-none"
        style={{
          opacity: buttonsProgress,
          transform: `translateX(-50%) translateY(${(1 - buttonsProgress) * 20}px)`,
          pointerEvents: buttonsProgress > 0.4 ? 'auto' : 'none',
        }}
      >
        <button
          onClick={() => handleNavigate('experience')}
          className="hero-btn-primary btn-pill-primary px-7 py-3 font-dm text-xs sm:text-[13px] font-semibold tracking-wide shadow-lg shadow-black/35 flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span>View experience</span>
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </button>

        <button
          onClick={() => handleNavigate('contact')}
          className="hero-btn-secondary link-secondary font-dm text-xs sm:text-[13px] font-medium tracking-wide py-2 focus:outline-none focus-visible:ring-1 focus-visible:ring-white"
          style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.5)' }}
        >
          <span>Get in touch</span>
          <span className="text-base font-semibold transition-transform group-hover:translate-x-1">›</span>
        </button>
      </div>
    </section>
  );
};

export default Hero;
