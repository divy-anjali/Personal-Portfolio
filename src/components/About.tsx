/**
 * -----------------------------------------------------------------------------
 * ABOUT SECTION — DUSK GRAINY GRADIENT WITH REALISTIC HANGING ID BADGE
 * -----------------------------------------------------------------------------
 * - DUSK background with inline SVG film grain ::before overlay
 * - 120px smooth fade into solid #14141C Experience section
 * - Frosted translucent ID Badge (card-dusk, radius 18px)
 * - Text: headings #FFFFFF, body #DAD8EA, labels and links #BFC3FF
 * - Unaltered original portrait photo
 * -----------------------------------------------------------------------------
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { portfolioData } from '../data/portfolioData';
import { CopyEmailButton } from './CopyEmailButton';
import { ChromeBackground } from './ChromeBackground';

export const About: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setIsInView(entries[0].isIntersecting);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Handle subtle cursor tilt (max ~6 degrees)
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const tiltX = ((x - centerX) / centerX) * 6;
    const tiltY = ((y - centerY) / centerY) * -6;

    setTilt({ x: tiltX, y: tiltY });
  }, []);

  const handleMouseEnter = () => {
    setIsHovered(true);
    setIsFlipped(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setIsFlipped(false);
    setTilt({ x: 0, y: 0 });
  };

  const handleToggleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsFlipped((prev) => !prev);
    }
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="bg-[#0D0D10] relative min-h-[100dvh] w-full flex flex-col justify-center px-6 sm:px-10 lg:px-16 select-none py-20 sm:py-24 overflow-hidden text-[#DAD8EA]"
    >
      {/* Liquid-chrome background with desktop cursor sheen & drift */}
      <ChromeBackground
        sectionRef={sectionRef}
        backgroundPosition="center 30%"
        overlayOpacity={0.73}
        interactive={true}
        topFadeColor="#14141C"
        topFadeHeight={120}
        bottomFadeColor="#08080C"
        bottomFadeHeight={140}
      />

      <div className="relative z-[1] max-w-6xl mx-auto w-full my-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* =========================================================================
              LEFT: ABOUT HEADING & NARRATIVE STATEMENT
              ========================================================================= */}
          <div className="md:col-span-7 flex flex-col justify-center">
            {/* Section Marker */}
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <span 
                className="w-1.5 h-1.5 rounded-full bg-[#BFC3FF]"
                style={{ boxShadow: '0 0 8px #BFC3FF' }}
              />
              <span className="font-dm text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#BFC3FF] font-medium">
                Profile Overview
              </span>
            </div>

            {/* Heading: weight 600, letter-spacing -0.03em */}
            <h2 className="font-dm text-2xl sm:text-3xl md:text-4xl font-semibold uppercase tracking-[-0.03em] text-white mb-6 sm:mb-8">
              {portfolioData.about.heading}
            </h2>

            {/* Narrative Statement */}
            <div className="border-l-2 border-[#BFC3FF]/70 pl-5 sm:pl-7 py-2">
              <p className="font-dm text-sm sm:text-base md:text-[17px] text-[#DAD8EA] leading-relaxed font-light">
                {portfolioData.about.text}
              </p>
            </div>
          </div>

          {/* =========================================================================
              RIGHT: HANGING REALISTIC CORPORATE ID BADGE (Frosted Glass Card)
              ========================================================================= */}
          <div className="md:col-span-5 flex flex-col items-center justify-center relative pt-8 md:pt-0">
            
            {/* Hanging Assembly Wrapper (Pendulum sway around top clip) */}
            <div 
              className={`relative flex flex-col items-center animate-badge-sway ${
                isFlipped || isHovered || !isInView ? 'sway-paused' : ''
              }`}
              style={{
                transformOrigin: 'top center',
              }}
            >
              {/* -------------------------------------------------------------------
                  1. FABRIC LANYARD STRAP
                  ------------------------------------------------------------------- */}
              <div className="w-7 sm:w-8 h-20 sm:h-24 bg-[#14141C] border-x border-white/20 shadow-lg relative flex items-center justify-center -mb-1 z-20">
                {/* Woven fabric texture simulation */}
                <div 
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage: 'repeating-linear-gradient(45deg, #000 0, #000 2px, transparent 0, transparent 4px)',
                  }}
                />
                {/* Thin accent stripe down middle */}
                <div 
                  className="w-1 h-full bg-[#BFC3FF] z-10"
                  style={{ boxShadow: '0 0 8px rgba(191, 195, 255, 0.7)' }}
                />
              </div>

              {/* -------------------------------------------------------------------
                  2. METALLIC SWIVEL CLIP & RING
                  ------------------------------------------------------------------- */}
              <div className="relative z-30 flex flex-col items-center -mb-2">
                <div className="w-5 h-5 rounded-t-sm bg-gradient-to-b from-slate-200 via-slate-400 to-slate-600 border border-white/50 shadow-md" />
                <div className="w-3.5 h-4 -mt-1 rounded-full border-2 border-slate-300 bg-transparent shadow-sm" />
              </div>

              {/* -------------------------------------------------------------------
                  3. THE 3D FLIPPABLE ID BADGE CARD (card-dusk, radius 18px)
                  ------------------------------------------------------------------- */}
              <div
                ref={cardRef}
                tabIndex={0}
                role="button"
                aria-label="Interactive corporate ID card of Divy Anjali. Hover or press Enter to flip."
                onClick={handleToggleFlip}
                onKeyDown={handleKeyDown}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleMouseLeave}
                onMouseMove={handleMouseMove}
                className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF] rounded-[18px]"
                style={{
                  perspective: '1200px',
                  width: 'clamp(260px, 24vw, 300px)',
                  height: 'clamp(390px, 35vw, 440px)',
                }}
              >
                {/* Rotating Inner Card Container with 3D Flip */}
                <div
                  className="w-full h-full relative rounded-[18px]"
                  style={{
                    transformStyle: 'preserve-3d',
                    transition: 'transform 0.8s cubic-bezier(0.4, 0.2, 0.2, 1)',
                    transform: isFlipped
                      ? `rotateY(180deg) rotateX(${tilt.y}deg) rotateZ(${tilt.x * 0.5}deg)`
                      : `rotateY(0deg) rotateX(${tilt.y}deg) rotateZ(${tilt.x * 0.5}deg)`,
                  }}
                >
                  {/* =================================================================
                      CARD FRONT: PHOTO & PROFILE IDENTITY
                      ================================================================= */}
                  <div
                    className="absolute inset-0 w-full h-full rounded-[18px] card-dusk flex flex-col overflow-hidden p-2.5 backface-hidden shadow-md"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                  >
                    {/* Top Center Slot Cut-out */}
                    <div className="w-full flex justify-center pt-0.5 pb-1 flex-shrink-0">
                      <div className="w-7 h-2 rounded-full bg-[#14141C] border border-white/20 shadow-inner" />
                    </div>

                    {/* Portrait Photo (Upper ~70% of card, natural colors, uncropped face) */}
                    <div className="relative w-full flex-1 rounded-[14px] overflow-hidden bg-[#14141C] border border-white/10 shadow-inner">
                      <img
                        src="/assets/aistudio/image_7074eda0.png"
                        alt="Divy Anjali"
                        className="w-full h-full object-cover object-[center_18%] pointer-events-none select-none"
                        style={{ opacity: 1, filter: 'none' }}
                      />

                      {/* Subtle corner badge accent */}
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#14141C]/80 backdrop-blur-md border border-white/20 flex items-center gap-1.5 shadow-sm">
                        <span 
                          className="w-1.5 h-1.5 rounded-full bg-[#BFC3FF]"
                          style={{ boxShadow: '0 0 6px #BFC3FF' }}
                        />
                        <span className="font-dm text-[9px] uppercase tracking-wider text-white font-medium">
                          Verified
                        </span>
                      </div>
                    </div>

                    {/* Bottom Panel: Name, Title & Decorative Barcode Line */}
                    <div className="pt-3 pb-1 px-1 flex flex-col justify-between flex-shrink-0">
                      <div>
                        <h3 className="font-dm font-semibold text-base sm:text-lg text-white tracking-[-0.03em] leading-tight">
                          Divy Anjali
                        </h3>
                        <div className="font-dm text-xs sm:text-[13px] font-medium text-[#BFC3FF] tracking-wide mt-0.5">
                          {portfolioData.personal.roleLabel}
                        </div>
                      </div>

                      {/* Decorative Barcode & Badge Security ID */}
                      <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-[2.5px] h-3.5 opacity-60">
                          <span className="w-[1.5px] h-full bg-[#DAD8EA]" />
                          <span className="w-[3px] h-full bg-[#DAD8EA]" />
                          <span className="w-[1px] h-full bg-[#DAD8EA]" />
                          <span className="w-[2px] h-full bg-[#DAD8EA]" />
                          <span className="w-[1px] h-full bg-[#DAD8EA]" />
                          <span className="w-[3.5px] h-full bg-[#DAD8EA]" />
                          <span className="w-[1px] h-full bg-[#DAD8EA]" />
                          <span className="w-[2.5px] h-full bg-[#DAD8EA]" />
                          <span className="w-[1.5px] h-full bg-[#DAD8EA]" />
                          <span className="w-[3px] h-full bg-[#DAD8EA]" />
                        </div>
                        <span className="font-mono text-[9px] text-[#DAD8EA]/60 tracking-wider">
                          ID: DA-2024-819
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* =================================================================
                      CARD BACK: ABOUT DETAILS, SKILLS & LINKS
                      ================================================================= */}
                  <div
                    className="absolute inset-0 w-full h-full rounded-[18px] card-dusk flex flex-col justify-between p-4 text-center backface-hidden shadow-md"
                    style={{
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    {/* Top Center Slot Cut-out */}
                    <div className="w-full flex justify-center pb-2 flex-shrink-0">
                      <div className="w-7 h-2 rounded-full bg-[#14141C] border border-white/20 shadow-inner" />
                    </div>

                    {/* Central Info Stack */}
                    <div className="my-auto flex flex-col items-center">
                      <span className="font-dm text-[11px] font-semibold text-[#BFC3FF] tracking-[0.22em] uppercase mb-2">
                        About Me
                      </span>

                      <p className="font-dm italic text-xs sm:text-[13.5px] text-white/95 leading-relaxed max-w-[240px] mb-4">
                        &ldquo;Turning complex data into business decisions.&rdquo;
                      </p>

                      {/* Skills row of small pill tags */}
                      <div className="flex flex-wrap items-center justify-center gap-1.5 mb-3.5 max-w-[240px]">
                        {['SQL', 'Python', 'Power BI', 'Snowflake'].map((skill) => (
                          <span
                            key={skill}
                            className="font-dm text-[10.5px] font-medium px-2.5 py-0.5 rounded-full bg-white/[0.08] text-[#BFC3FF] border border-white/20"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      <div className="font-dm text-xs text-[#DAD8EA]/80 font-normal">
                        Data Analytics Engineer, Vestas Technology R&amp;D
                      </div>
                    </div>

                    {/* Footer Row: Aligned Email Row + Equal LinkedIn/GitHub Buttons */}
                    <div className="pt-3 border-t border-white/10 flex flex-col items-center gap-2 flex-shrink-0 w-full">
                      {/* Row 1: Full-width email row with centered address & copy button */}
                      <div className="w-full h-9 rounded-[12px] bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.16)] flex items-center">
                        <a
                          href={`mailto:${portfolioData.personal.email}`}
                          className="flex-1 min-w-0 h-full px-2 flex items-center gap-2 font-dm text-[13px] text-[#BFC3FF] hover:text-white transition-colors whitespace-nowrap rounded-l-[12px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF]"
                          title="Send Email"
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                        >
                          <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          <span className="flex-1 text-center whitespace-nowrap">
                            {portfolioData.personal.email}
                          </span>
                        </a>
                        <span className="w-px h-5 bg-white/15 flex-shrink-0" aria-hidden="true" />
                        <div
                          className="flex-shrink-0 h-full flex items-center"
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                        >
                          <CopyEmailButton
                            className="h-full px-2 text-[#BFC3FF] hover:text-white rounded-r-[12px]"
                            iconClassName="w-3.5 h-3.5"
                          />
                        </div>
                      </div>

                      {/* Row 2: Two equal-width LinkedIn and GitHub buttons */}
                      <div className="w-full grid grid-cols-2 gap-2">
                        <a
                          href={portfolioData.personal.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 rounded-[12px] bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.16)] font-dm text-[12px] text-[#BFC3FF] hover:text-white hover:border-[#BFC3FF]/40 transition-colors flex items-center justify-center gap-2 whitespace-nowrap px-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF]"
                          title="LinkedIn Profile"
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                        >
                          <svg className="w-3.5 h-3.5 fill-current flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                          </svg>
                          <span>LinkedIn</span>
                        </a>

                        <a
                          href={portfolioData.personal.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 rounded-[12px] bg-[rgba(255,255,255,0.06)] border-[0.5px] border-[rgba(255,255,255,0.16)] font-dm text-[12px] text-[#BFC3FF] hover:text-white hover:border-[#BFC3FF]/40 transition-colors flex items-center justify-center gap-2 whitespace-nowrap px-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF]"
                          title="GitHub Profile"
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => e.stopPropagation()}
                        >
                          <svg className="w-3.5 h-3.5 fill-current flex-shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                          </svg>
                          <span>GitHub</span>
                        </a>
                      </div>

                      <span className="font-dm text-[9.5px] text-[#DAD8EA]/50">
                        {isFlipped ? 'Click or tap to view photo' : 'Hover or tap to flip'}
                      </span>
                    </div>
                  </div>

                </div>
              </div>

            </div>

            {/* Soft elliptical shadow on the dot grid beneath the hanging ID card */}
            <div
              className={`mt-6 w-48 sm:w-56 h-5 rounded-full pointer-events-none z-0 animate-badge-shadow-sway ${
                isFlipped || isHovered || !isInView ? 'sway-paused' : ''
              }`}
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.55) 0%, rgba(20, 20, 28, 0.28) 52%, transparent 74%)',
                willChange: 'transform',
              }}
            />
          </div>

        </div>
      </div>
    </section>
  );
};

export default About;
