/**
 * -----------------------------------------------------------------------------
 * SKILLS & TOOLS SECTION (DUSK GRAINY GRADIENT)
 * -----------------------------------------------------------------------------
 * - DUSK radial background with inline SVG film grain ::before overlay
 * - 120px smooth transition fade at the bottom
 * - Text: headings #FFFFFF, body #DAD8EA, labels and links #BFC3FF
 * - DM Sans typography, weight 600, tracking -0.03em for headings
 * -----------------------------------------------------------------------------
 */

import React, { useRef } from 'react';
import { portfolioData } from '../data/portfolioData';
import { ChromeBackground } from './ChromeBackground';

export const Skills: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="bg-[#0D0D10] relative h-[100dvh] min-h-[580px] w-full flex flex-col justify-center px-6 sm:px-10 lg:px-16 overflow-hidden select-none text-[#DAD8EA]"
    >
      {/* Rotated 180deg liquid-chrome background with desktop cursor sheen & drift */}
      <ChromeBackground
        sectionRef={sectionRef}
        backgroundPosition="center 40%"
        imageTransform="rotate(180deg)"
        overlayOpacity={0.68}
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
              Technical Capabilities
            </span>
          </div>
          <h2 className="font-dm text-2xl sm:text-3xl md:text-4xl font-semibold uppercase tracking-[-0.03em] text-white">
            Skills &amp; Tools
          </h2>
        </div>

        {/* Clean Typographic Spec Sheet */}
        <div className="flex flex-col gap-2 border-t border-white/15 pt-3">
          {portfolioData.skills.map((row) => (
            <div
              key={row.category}
              className="py-3 sm:py-3.5 px-4 rounded-lg border-[0.5px] border-[rgba(255,255,255,0.18)] bg-[rgba(10,10,14,0.38)] grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-8 items-baseline group transition-colors duration-200 hover:bg-white/[0.05]"
            >
              {/* Domain Name */}
              <div className="md:col-span-4">
                <span className="font-dm text-xs sm:text-[13px] font-semibold uppercase tracking-[0.12em] text-[#BFC3FF] transition-colors duration-200 group-hover:text-[#ECEEFF]">
                  {row.category}
                </span>
              </div>

              {/* Skill Items Flow */}
              <div className="md:col-span-8 flex flex-wrap items-center gap-x-2.5 sm:gap-x-3 gap-y-1 font-dm text-xs sm:text-sm text-[#DAD8EA] font-light">
                {row.skills.map((skill, sIdx) => (
                  <React.Fragment key={skill}>
                    <span className="hover:text-white transition-colors duration-200">
                      {skill}
                    </span>
                    {sIdx < row.skills.length - 1 && (
                      <span className="text-[#BFC3FF]/40 font-serif-italic text-xs sm:text-sm select-none">
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
