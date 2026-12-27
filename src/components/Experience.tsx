/**
 * -----------------------------------------------------------------------------
 * WORK EXPERIENCE SECTION — HIGH-PERFORMANCE NATURAL SCROLL TIMELINE
 * -----------------------------------------------------------------------------
 * Performance Optimizations:
 * 1. Zero React setState on scroll: updates DOM directly in a requestAnimationFrame loop.
 * 2. Single rAF loop with passive scroll listener.
 * 3. Zero layout reads during scroll: caches section & dot coordinates on mount,
 *    debounced resize (150ms), and ResizeObserver.
 * 4. GPU-accelerated transforms:
 *    - Teal fill uses transform: scaleY(progress) with transform-origin: top
 *    - Glowing circle uses transform: translate3d(0, y, 0)
 *    - will-change: transform and contain: layout paint
 * 5. Smooth lerp (0.12 factor) with frame-stopping threshold (< 0.0005),
 *    with no CSS transitions to prevent double-easing.
 * 6. Class-toggled dot activation directly on elements without re-renders.
 * 7. Removed backdrop-filter: blur to eliminate raster repaint cost.
 * 8. Respects prefers-reduced-motion.
 * -----------------------------------------------------------------------------
 */

import React, { useEffect, useRef } from 'react';
import { portfolioData } from '../data/portfolioData';
import { ChromeBackground } from './ChromeBackground';

interface CachedMetrics {
  top: number;
  height: number;
  trackHeight: number;
  dotY: number[];
}

export const Experience: React.FC = () => {
  const experiences = portfolioData.experience;

  // DOM Refs
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const lineTrackRef = useRef<HTMLDivElement>(null);
  const fillLineRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Performance cache & rAF loop state (NO React re-renders on scroll)
  const metricsRef = useRef<CachedMetrics>({
    top: 0,
    height: 0,
    trackHeight: 0,
    dotY: [],
  });
  const targetProgressRef = useRef<number>(0);
  const currentProgressRef = useRef<number>(0);
  const isTickingRef = useRef<boolean>(false);
  const isInViewRef = useRef<boolean>(true);
  const dotActiveStatesRef = useRef<boolean[]>([]);

  // 1. Measure and cache layout metrics (runs only on mount, debounced resize, and ResizeObserver)
  useEffect(() => {
    const measure = () => {
      if (!timelineRef.current || !lineTrackRef.current) return;

      const timelineRect = timelineRef.current.getBoundingClientRect();
      const trackRect = lineTrackRef.current.getBoundingClientRect();
      const scrollY = window.scrollY;

      const top = timelineRect.top + scrollY;
      const height = timelineRect.height;
      const trackHeight = trackRect.height;

      const dotY: number[] = [];
      dotRefs.current.forEach((dot) => {
        if (dot) {
          dotY.push(dot.offsetTop);
        } else {
          dotY.push(0);
        }
      });

      metricsRef.current = {
        top,
        height,
        trackHeight,
        dotY,
      };
    };

    // Initial measure after DOM paint
    const initTimer = setTimeout(measure, 50);

    // Debounced window resize listener (~150ms)
    let resizeTimer: number;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 150);
    };

    window.addEventListener('resize', onResize, { passive: true });

    // ResizeObserver on the timeline container
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && timelineRef.current) {
      resizeObserver = new ResizeObserver(() => {
        measure();
      });
      resizeObserver.observe(timelineRef.current);
    }

    return () => {
      clearTimeout(initTimer);
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [experiences.length]);

  // 2. High-performance scroll loop (passive listener + rAF lerp + direct DOM transforms)
  useEffect(() => {
    let animId: number;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = () => {
      const target = targetProgressRef.current;
      let current = currentProgressRef.current;

      if (prefersReducedMotion) {
        current = target;
      } else {
        current += (target - current) * 0.12;
      }

      const diff = Math.abs(target - current);
      if (diff < 0.0005) {
        current = target;
      }

      currentProgressRef.current = current;

      // GPU Transform 1: scaleY on teal fill line
      if (fillLineRef.current) {
        fillLineRef.current.style.transform = `scaleY(${current})`;
      }

      // GPU Transform 2: translate3d on glowing circle
      const trackHeight = metricsRef.current.trackHeight;
      const circleY = current * trackHeight;
      if (circleRef.current) {
        circleRef.current.style.transform = `translate3d(0, ${circleY}px, 0)`;
      }

      // Dot activation: toggle .dot-active directly on DOM elements without re-rendering
      const dotY = metricsRef.current.dotY;
      for (let i = 0; i < dotY.length; i++) {
        // Circle reaches dot threshold
        const isReached = circleY >= dotY[i] - 6;
        if (dotActiveStatesRef.current[i] !== isReached) {
          dotActiveStatesRef.current[i] = isReached;
          const dotEl = dotRefs.current[i];
          if (dotEl) {
            if (isReached) {
              dotEl.classList.add('dot-active');
            } else {
              dotEl.classList.remove('dot-active');
            }
          }
        }
      }

      // Continue loop if still interpolating and visible, otherwise sleep until next scroll
      if (diff >= 0.0005 && isInViewRef.current) {
        animId = requestAnimationFrame(tick);
      } else {
        isTickingRef.current = false;
      }
    };

    const onScroll = () => {
      // Fast path: use ONLY window.scrollY and cached metrics (NO getBoundingClientRect/offsetTop)
      const scrollY = window.scrollY;
      const { top, height } = metricsRef.current;
      if (height <= 0) return;

      const viewportMiddle = scrollY + window.innerHeight * 0.5;
      const raw = (viewportMiddle - top) / height;
      targetProgressRef.current = Math.min(1, Math.max(0, raw));

      if (!isTickingRef.current && isInViewRef.current) {
        isTickingRef.current = true;
        animId = requestAnimationFrame(tick);
      }
    };

    const sectionObserver =
      typeof IntersectionObserver !== 'undefined' && sectionRef.current
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]) {
                const visible = entries[0].isIntersecting;
                isInViewRef.current = visible;
                if (visible) {
                  onScroll();
                } else if (isTickingRef.current) {
                  cancelAnimationFrame(animId);
                  isTickingRef.current = false;
                }
              }
            },
            { threshold: 0.01 }
          )
        : null;

    if (sectionObserver && sectionRef.current) {
      sectionObserver.observe(sectionRef.current);
    }

    window.addEventListener('scroll', onScroll, { passive: true });

    // Initial positioning check
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      sectionObserver?.disconnect();
      cancelAnimationFrame(animId);
    };
  }, []);

  // 3. One-time lightweight entrance reveal using IntersectionObserver (unobserves on enter)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100', 'translate-y-0');
            entry.target.classList.remove('opacity-0', 'translate-y-6');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    const cards = document.querySelectorAll('.experience-entry');
    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, [experiences.length]);

  // Format date range nicely (e.g. "Sep 2024 to Present" -> "SEP 2024 – PRESENT")
  const formatDate = (period: string) => {
    return period.replace(/\bto\b/i, '–').toUpperCase();
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative w-full py-28 sm:py-32 px-6 sm:px-10 lg:px-16 bg-[#0D0D10] select-none overflow-hidden text-[#DAD8EA]"
    >
      {/* Static horizontally-flipped liquid-chrome background (no sheen/drift for smooth timeline scroll) */}
      <ChromeBackground
        sectionRef={sectionRef}
        backgroundPosition="center 70%"
        imageTransform="scaleX(-1)"
        overlayOpacity={0.63}
        interactive={false}
        topFadeColor="#08080C"
        topFadeHeight={140}
        bottomFadeColor="#08080C"
        bottomFadeHeight={140}
      />

      {/* =========================================================================
          1. SECTION HEADING (Normal document flow, no overlap)
          ========================================================================= */}
      <div className="relative z-[1] flex flex-col items-center text-center mb-20 sm:mb-24">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span 
            className="w-1.5 h-1.5 rounded-full bg-[#BFC3FF]"
            style={{ boxShadow: '0 0 8px #BFC3FF' }}
          />
          <span className="font-dm text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#BFC3FF] font-medium">
            Career Timeline
          </span>
        </div>
        <h2 className="font-dm text-2xl sm:text-3xl md:text-4xl font-semibold uppercase tracking-[-0.03em] text-white">
          Experience
        </h2>
      </div>

      {/* =========================================================================
          2. TIMELINE & ENTRIES CONTAINER
          - contain: layout paint to isolate paint & reflow costs
          ========================================================================= */}
      <div
        ref={timelineRef}
        className="relative z-[1] max-w-5xl mx-auto flex flex-col gap-16 sm:gap-20 md:gap-24"
        style={{ contain: 'layout paint' }}
      >
        {/* ---------------------------------------------------------------------
            VERTICAL TIMELINE LINE
            - Desktop: Center (left-1/2 -translate-x-1/2)
            - Mobile: Left edge (left-6 sm:left-8)
            --------------------------------------------------------------------- */}
        <div
          ref={lineTrackRef}
          className="absolute top-6 bottom-6 w-[2px] bg-white/15 rounded-full pointer-events-none
            left-6 sm:left-8 md:left-1/2 md:-translate-x-1/2"
        >
          {/* Filled Accent Line: GPU scaleY transform with top origin (NO height transition) */}
          <div
            ref={fillLineRef}
            className="absolute inset-x-0 top-0 h-full w-full bg-[#BFC3FF] rounded-full"
            style={{
              transformOrigin: 'top',
              transform: 'scaleY(0)',
              willChange: 'transform',
              boxShadow: '0 0 10px rgba(191, 195, 255, 0.6)',
            }}
          />

          {/* Glowing Accent Circle (16px): GPU translate3d (NO top transition) */}
          <div
            ref={circleRef}
            className="absolute -left-[7px] top-0 w-4 h-4 rounded-full bg-[#BFC3FF] ring-4 ring-[#BFC3FF]/30 pointer-events-none"
            style={{
              boxShadow: '0 0 16px #BFC3FF, 0 0 4px #BFC3FF',
              transform: 'translate3d(0, 0px, 0)',
              willChange: 'transform',
            }}
          />
        </div>

        {/* ---------------------------------------------------------------------
            ENTRIES LIST
            --------------------------------------------------------------------- */}
        {experiences.map((exp, idx) => {
          const isEven = idx % 2 === 0;

          return (
            <div
              key={exp.id}
              className={`experience-entry opacity-0 translate-y-6 relative w-full flex items-start transition-all duration-700 ease-out
                ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'}`}
            >
              {/* Dot on the vertical line at this entry's height */}
              <div
                className="absolute z-10 top-8
                  left-6 sm:left-8 -translate-x-1/2
                  md:left-1/2 md:-translate-x-1/2 pointer-events-none"
              >
                <div
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  className="w-3 h-3 rounded-full bg-[#14141C] border-2 border-white/20 transition-all duration-300"
                />
              </div>

              {/* Card Container (alternating left/right on desktop, single column on mobile) */}
              <div
                className={`w-full md:w-[calc(50%-40px)]
                  pl-14 sm:pl-16 md:pl-0
                  ${isEven ? 'md:pr-2 md:mr-auto' : 'md:pl-2 md:ml-auto'}`}
              >
                {/* Dark Chrome Card (0.5px border, radius 18px, no backdrop-filter blur) */}
                <div className="card-chrome p-6 sm:p-7 shadow-none transition-colors duration-200 hover:border-[#BFC3FF]/40">
                  
                  {/* a) DATE RANGE (Dusk accent #BFC3FF above title) */}
                  <div className="font-dm text-xs uppercase tracking-[0.16em] font-medium text-[#BFC3FF] mb-1.5 flex items-center gap-2">
                    <span 
                      className="w-1.5 h-1.5 rounded-full bg-[#BFC3FF]"
                      style={{ boxShadow: '0 0 6px #BFC3FF' }}
                    />
                    <span>{formatDate(exp.period)}</span>
                  </div>

                  {/* b) JOB TITLE (weight 600, tracking -0.03em) */}
                  <h3 className="font-dm font-semibold text-lg sm:text-xl text-white tracking-[-0.03em]">
                    {exp.role}
                  </h3>

                  {/* c) COMPANY NAME */}
                  <div className="font-dm text-xs sm:text-sm font-medium text-[#BFC3FF] mt-1 mb-3.5 tracking-wide">
                    {exp.company}{exp.location ? ` · ${exp.location}` : ''}
                  </div>

                  {/* Executive Summary */}
                  {exp.summary && (
                    <p className="font-dm text-xs sm:text-[13.5px] text-[#DAD8EA] leading-relaxed font-light mb-4 border-b border-white/10 pb-3.5">
                      {exp.summary}
                    </p>
                  )}

                  {/* d) BULLETS (Fully shown, no max-height, no inner scrollbars) */}
                  {exp.bullets && exp.bullets.length > 0 && (
                    <ul className="space-y-2.5">
                      {exp.bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2.5 font-dm text-xs sm:text-[13px] text-[#DAD8EA] leading-relaxed font-light"
                        >
                          <span className="text-[#BFC3FF] mt-0.5 select-none flex-shrink-0 font-medium">
                            —
                          </span>
                          <span className="hover:text-white transition-colors">
                            {bullet}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Experience;
