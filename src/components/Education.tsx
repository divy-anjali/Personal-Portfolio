/**
 * -----------------------------------------------------------------------------
 * EDUCATION SECTION (DARK LIQUID CHROME)
 * -----------------------------------------------------------------------------
 * - Liquid-chrome background with dark overlay, vignette, light grain, and seam fades
 * - Dark chrome cards (card-chrome, radius 18px, no backdrop-filter blur)
 * - Text: headings #FFFFFF, body #DAD8EA, labels and links #BFC3FF
 * - DM Sans typography, weight 600, tracking -0.03em for headings
 * -----------------------------------------------------------------------------
 */

import React, { useRef } from 'react';
import { portfolioData } from '../data/portfolioData';
import { ChromeBackground } from './ChromeBackground';

export const Education: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      id="education"
      ref={sectionRef}
      className="bg-[#0D0D10] relative h-[100dvh] min-h-[580px] w-full flex flex-col justify-center px-6 sm:px-10 lg:px-16 overflow-hidden select-none text-[#DAD8EA]"
    >
      {/* Liquid-chrome background (horizontally flipped, center 18%) with desktop cursor sheen & drift */}
      <ChromeBackground
        sectionRef={sectionRef}
        backgroundPosition="center 18%"
        imageTransform="scaleX(-1)"
        overlayOpacity={0.73}
        interactive={true}
        topFadeColor="#08080C"
        topFadeHeight={140}
        bottomFadeColor="#08080C"
        bottomFadeHeight={140}
      />

      <div className="relative z-[1] max-w-5xl mx-auto w-full my-auto py-6 sm:py-8 flex flex-col justify-center">
        {/* Section Marker */}
        <div className="flex items-center gap-2 mb-3 sm:mb-4">
          <span 
            className="w-1.5 h-1.5 rounded-full bg-[#BFC3FF]"
            style={{ boxShadow: '0 0 8px #BFC3FF' }}
          />
          <span className="font-dm text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#BFC3FF] font-medium">
            Academic Foundation
          </span>
        </div>

        <h2 className="font-dm text-2xl sm:text-3xl md:text-4xl font-semibold uppercase tracking-[-0.03em] text-white mb-6 sm:mb-8">
          Education
        </h2>

        {/* 2 Side-by-Side Education Cards (card-chrome, radius 18px, no blur) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {portfolioData.education.map((item) => (
            <div
              key={item.id}
              className="card-chrome p-5 sm:p-6 rounded-[18px] hover:border-[#BFC3FF]/40 transition-all flex flex-col justify-between shadow-none"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-2.5 font-mono">
                  <span className="uppercase tracking-wider text-[#BFC3FF] text-[10px] font-medium">
                    {item.id === 'vit-msc'
                      ? 'Masters degree'
                      : item.id === 'st-joseph-bsc'
                      ? 'Bachelors degree'
                      : 'Degree'}
                  </span>
                  <span className="text-[#BFC3FF] font-medium text-[11px]">{item.period}</span>
                </div>

                <h3 className="font-dm text-base sm:text-lg font-semibold tracking-[-0.02em] text-white mb-1">
                  {item.degree}
                </h3>

                <div className="font-dm text-xs sm:text-sm text-[#BFC3FF] font-medium tracking-wide mb-3">
                  {item.institution}
                </div>

                {item.details && (
                  <p className="font-dm text-xs text-[#DAD8EA] leading-relaxed mb-4 font-light">
                    {item.details}
                  </p>
                )}
              </div>

              {/* GPA Highlight */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="font-dm text-[11px] uppercase tracking-wider text-[#DAD8EA]/70">
                  Performance
                </span>
                <span className="font-dm text-xs sm:text-[13px] font-semibold text-[#BFC3FF] px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/20">
                  {item.gpa}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Education;
