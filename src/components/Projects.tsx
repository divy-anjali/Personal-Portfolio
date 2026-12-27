/**
 * -----------------------------------------------------------------------------
 * SELECTED PROJECTS COMPONENT (DARK LIQUID CHROME)
 * -----------------------------------------------------------------------------
 * - Liquid-chrome background with dark overlay, vignette, light grain, and seam fades
 * - Dark chrome cards (card-chrome, radius 18px, no backdrop-filter blur)
 * - Secondary action: plain text link with a "›" arrow
 * - Text: headings #FFFFFF, body #DAD8EA, labels and links #BFC3FF
 * - DM Sans typography, weight 600, tracking -0.03em for headings
 * -----------------------------------------------------------------------------
 */

import React, { useRef } from 'react';
import { portfolioData } from '../data/portfolioData';
import { ChromeBackground } from './ChromeBackground';

export const Projects: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="bg-[#0D0D10] relative h-[100dvh] min-h-[580px] w-full flex flex-col justify-center px-6 sm:px-10 lg:px-16 overflow-hidden select-none text-[#DAD8EA]"
    >
      {/* Liquid-chrome background (normal orientation, center 78%) with desktop cursor sheen & drift */}
      <ChromeBackground
        sectionRef={sectionRef}
        backgroundPosition="center 78%"
        overlayOpacity={0.73}
        interactive={true}
        topFadeColor="#08080C"
        topFadeHeight={140}
        bottomFadeColor="#08080C"
        bottomFadeHeight={140}
      />

      <div className="relative z-[1] max-w-6xl mx-auto w-full my-auto py-6 sm:py-8 flex flex-col justify-center">
        {/* Section Header */}
        <div className="mb-5 sm:mb-6">
          <div className="flex items-center gap-2 mb-1.5">
            <span 
              className="w-1.5 h-1.5 rounded-full bg-[#BFC3FF]"
              style={{ boxShadow: '0 0 8px #BFC3FF' }}
            />
            <span className="font-dm text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#BFC3FF] font-medium">
              Key Initiatives
            </span>
          </div>
          <h2 className="font-dm text-2xl sm:text-3xl md:text-4xl font-semibold uppercase tracking-[-0.03em] text-white">
            Projects
          </h2>
        </div>

        {/* 2 Side-by-Side Project Cards (card-chrome, radius 18px, no blur) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {portfolioData.projects.map((project) => (
            <article
              key={project.id}
              className="card-chrome group p-5 sm:p-6 rounded-[18px] hover:border-[#BFC3FF]/40 transition-all flex flex-col justify-between shadow-none"
              style={{ maxHeight: 'calc(100dvh - 230px)' }}
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#DAD8EA]/70 mb-2 font-dm">
                  <span className="uppercase tracking-wider text-[#BFC3FF] text-[11px] font-semibold">
                    {project.category}
                  </span>
                  <span className="font-mono text-[10px] text-[#DAD8EA]/50">{project.period}</span>
                </div>

                <h3 className="font-dm text-base sm:text-lg font-semibold tracking-[-0.02em] text-white group-hover:text-[#BFC3FF] transition-colors leading-snug">
                  {project.title}
                </h3>

                <p className="mt-2.5 font-dm text-xs sm:text-[13px] text-[#DAD8EA] leading-relaxed line-clamp-3 font-light">
                  {project.description}
                </p>

                {project.metrics && (
                  <div className="mt-3 p-2.5 rounded-r-[12px] bg-white/[0.04] border-l-2 border-[#BFC3FF]">
                    <span className="font-dm text-[9px] uppercase tracking-wider text-[#BFC3FF] block font-semibold">
                      Analytical Finding
                    </span>
                    <p className="text-[11px] sm:text-xs text-white/95 font-medium mt-0.5 font-dm">
                      {project.metrics}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-white/10">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] sm:text-[11px] text-[#DAD8EA]/60 font-dm">
                  {project.tags.slice(0, 4).map((tag, tIdx) => (
                    <React.Fragment key={tag}>
                      <span className="hover:text-white transition-colors">{tag}</span>
                      {tIdx < 3 && <span className="text-white/20">/</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
