import React, { useEffect, useRef, useState } from 'react';
import {
  subscribeEffectsLoop,
  requestEffectsFrame,
  prefersReducedMotion,
  isTouchDevice,
} from '../utils/effectsLoop';

interface ChromeBackgroundProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  backgroundPosition: string;
  imageTransform?: string;
  overlayOpacity?: number;
  interactive?: boolean;
  topFadeColor?: string;
  topFadeHeight?: number;
  bottomFadeColor?: string;
  bottomFadeHeight?: number;
}

const NOISE_SVG_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 220' width='220' height='220'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")";

export const ChromeBackground: React.FC<ChromeBackgroundProps> = ({
  sectionRef,
  backgroundPosition,
  imageTransform,
  overlayOpacity = 0.58,
  interactive = true,
  topFadeColor,
  topFadeHeight = 120,
  bottomFadeColor = '#08080C',
  bottomFadeHeight = 140,
}) => {
  const driftRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const [hasNearedViewport, setHasNearedViewport] = useState(false);

  const boundsRef = useRef({ docLeft: 0, docTop: 0, width: 0, height: 0 });
  const stateRef = useRef({
    inView: false,
    active: false,
    targetX: 0,
    targetY: 0,
    curX: 0,
    curY: 0,
    targetDriftX: 0,
    targetDriftY: 0,
    curDriftX: 0,
    curDriftY: 0,
    targetOp: 0,
    curOp: 0,
  });

  // Lazy-load image only when section nears viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasNearedViewport(true);
      return;
    }

    const lazyObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasNearedViewport(true);
          lazyObserver.disconnect();
        }
      },
      { rootMargin: '400px 0px', threshold: 0.01 }
    );

    lazyObserver.observe(el);
    return () => lazyObserver.disconnect();
  }, [sectionRef]);

  // Desktop cursor specular sheen + <=12px counter-drift using shared rAF loop
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const disableMotion = !interactive || prefersReducedMotion() || isTouchDevice();
    if (disableMotion) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      boundsRef.current = {
        docLeft: rect.left + window.scrollX,
        docTop: rect.top + window.scrollY,
        width: rect.width,
        height: rect.height,
      };
    };

    measure();

    let resizeTimer: number;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(el);
    }

    const viewObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]) {
                stateRef.current.inView = entries[0].isIntersecting;
                if (entries[0].isIntersecting && stateRef.current.active) {
                  requestEffectsFrame();
                }
              }
            },
            { threshold: 0.01 }
          )
        : null;

    if (viewObserver) {
      viewObserver.observe(el);
    } else {
      stateRef.current.inView = true;
    }

    const onMouseMove = (e: MouseEvent) => {
      const { docLeft, docTop, width, height } = boundsRef.current;
      if (width <= 0 || height <= 0) return;

      const x = e.clientX + window.scrollX - docLeft;
      const y = e.clientY + window.scrollY - docTop;
      const st = stateRef.current;

      if (!st.active) {
        st.curX = x;
        st.curY = y;
        st.active = true;
      }

      st.targetX = x;
      st.targetY = y;
      st.targetOp = 1;

      // Normalized -1..1 from section center; drift chrome layer against cursor (max 12px)
      const nx = Math.max(-1, Math.min(1, (x / width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, (y / height) * 2 - 1));
      st.targetDriftX = -nx * 12;
      st.targetDriftY = -ny * 12;

      requestEffectsFrame();
    };

    const onMouseLeave = () => {
      const st = stateRef.current;
      st.targetOp = 0;
      st.targetDriftX = 0;
      st.targetDriftY = 0;
      requestEffectsFrame();
    };

    el.addEventListener('mousemove', onMouseMove, { passive: true });
    el.addEventListener('mouseleave', onMouseLeave, { passive: true });

    const unsubscribe = subscribeEffectsLoop(() => {
      const st = stateRef.current;
      if (!st.inView || !st.active) return false;

      const dx = st.targetX - st.curX;
      const dy = st.targetY - st.curY;
      const ddx = st.targetDriftX - st.curDriftX;
      const ddy = st.targetDriftY - st.curDriftY;
      const dop = st.targetOp - st.curOp;

      st.curX += dx * 0.1;
      st.curY += dy * 0.1;
      st.curDriftX += ddx * 0.1;
      st.curDriftY += ddy * 0.1;
      st.curOp += dop * 0.1;

      const settled =
        Math.abs(dx) < 0.01 &&
        Math.abs(dy) < 0.01 &&
        Math.abs(ddx) < 0.01 &&
        Math.abs(ddy) < 0.01 &&
        Math.abs(dop) < 0.002;

      if (settled) {
        st.curX = st.targetX;
        st.curY = st.targetY;
        st.curDriftX = st.targetDriftX;
        st.curDriftY = st.targetDriftY;
        st.curOp = st.targetOp;
      }

      if (driftRef.current) {
        driftRef.current.style.transform = `translate3d(${st.curDriftX.toFixed(2)}px, ${st.curDriftY.toFixed(2)}px, 0)`;
      }

      if (sheenRef.current) {
        sheenRef.current.style.transform = `translate3d(${(st.curX - 210).toFixed(2)}px, ${(st.curY - 210).toFixed(2)}px, 0)`;
        sheenRef.current.style.opacity = st.curOp.toFixed(3);
      }

      return !settled;
    });

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      viewObserver?.disconnect();
      el.removeEventListener('mousemove', onMouseMove);
      el.removeEventListener('mouseleave', onMouseLeave);
      unsubscribe();
    };
  }, [sectionRef, interactive]);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#0D0D10]"
    >
      {/* Drift wrapper (6% larger when interactive so <=12px drift never exposes edges) */}
      <div
        ref={driftRef}
        className={interactive ? 'absolute -left-[3%] -top-[3%] w-[106%] h-[106%]' : 'absolute inset-0'}
        style={interactive ? { willChange: 'transform' } : undefined}
      >
        {/* Liquid-chrome texture layer with per-section crop & orientation */}
        <div
          className="absolute inset-0 bg-[#0D0D10]"
          style={{
            backgroundImage: hasNearedViewport ? "url('/assets/liquid-chrome.webp')" : 'none',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            backgroundPosition,
            transform: imageTransform,
          }}
        />
      </div>

      {/* Cursor-following white metal specular sheen (420px radial, soft-light, desktop only) */}
      {interactive && (
        <div
          ref={sheenRef}
          className="hidden md:block absolute top-0 left-0 w-[420px] h-[420px] pointer-events-none"
          style={{
            opacity: 0,
            mixBlendMode: 'soft-light',
            background:
              'radial-gradient(circle, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.05) 45%, transparent 72%)',
            willChange: 'transform, opacity',
          }}
        />
      )}

      {/* Dark chrome overlay tuned for WCAG AA contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: `rgba(8, 8, 12, ${overlayOpacity})` }}
      />

      {/* Soft edge vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 22%, rgba(0, 0, 0, 0.45) 100%)',
        }}
      />

      {/* Very light film grain to mask desktop upscaling softness (opacity 0.2) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          mixBlendMode: 'overlay',
          opacity: 0.2,
          backgroundImage: NOISE_SVG_DATA_URI,
          backgroundSize: '220px 220px',
          backgroundRepeat: 'repeat',
        }}
      />

      {/* Top seam blend */}
      {topFadeColor && (
        <div
          className="absolute top-0 inset-x-0 pointer-events-none"
          style={{
            height: `${topFadeHeight}px`,
            background: `linear-gradient(to bottom, ${topFadeColor}, transparent)`,
          }}
        />
      )}

      {/* Bottom seam blend */}
      {bottomFadeColor && (
        <div
          className="absolute bottom-0 inset-x-0 pointer-events-none"
          style={{
            height: `${bottomFadeHeight}px`,
            background: `linear-gradient(to top, ${bottomFadeColor}, transparent)`,
          }}
        />
      )}
    </div>
  );
};

export default ChromeBackground;
