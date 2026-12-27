/**
 * -----------------------------------------------------------------------------
 * CERTIFICATIONS SECTION (DARK LIQUID CHROME)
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

export const Certifications: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      id="certifications"
      ref={sectionRef}
      className="bg-[#0D0D10] relative h-[100dvh] min-h-[580px] w-full flex flex-col justify-center px-6 sm:px-10 lg:px-16 overflow-hidden select-none text-[#DAD8EA]"
    >
      {/* Liquid-chrome background (vertically flipped, center 22%) with desktop cursor sheen & drift */}
      <ChromeBackground
        sectionRef={sectionRef}
        backgroundPosition="center 22%"
        imageTransform="scaleY(-1)"
        overlayOpacity={0.73}
        interactive={true}
        topFadeColor="#08080C"
        topFadeHeight={140}
        bottomFadeColor="#08080C"
        bottomFadeHeight={140}
      />

      <div className="relative z-[1] max-w-5xl mx-auto w-full my-auto py-6 sm:py-8 flex flex-col justify-center">
        {/* Section Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-2 mb-1.5">
            <span 
              className="w-1.5 h-1.5 rounded-full bg-[#BFC3FF]"
              style={{ boxShadow: '0 0 8px #BFC3FF' }}
            />
            <span className="font-dm text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#BFC3FF] font-medium">
              Verified Credentials
            </span>
          </div>
          <h2 className="font-dm text-2xl sm:text-3xl md:text-4xl font-semibold uppercase tracking-[-0.03em] text-white">
            Certifications
          </h2>
        </div>

        {/* Compact, Highly Readable Credentials Grid (card-chrome, radius 18px, no blur) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4 border-t border-white/15 pt-5 sm:pt-6">
          {portfolioData.certifications.map((cert) => (
            <div
              key={cert.id}
              className="card-chrome p-4.5 rounded-[18px] hover:border-[#BFC3FF]/40 transition-all flex items-center justify-between gap-4 group shadow-none"
            >
              <div className="flex flex-col">
                <span className="font-mono text-[10px] text-[#BFC3FF] uppercase tracking-wider font-medium">
                  {cert.issuer}
                </span>
                <h3 className="font-dm text-xs sm:text-sm font-semibold text-white mt-0.5 leading-snug tracking-[-0.01em]">
                  {cert.title}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#BFC3FF] flex-shrink-0 bg-white/[0.08] px-2.5 py-0.5 rounded-full border border-white/20">
                <span>Verified</span>
                <span>✓</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Certifications;
