/**
 * -----------------------------------------------------------------------------
 * GLASS SLIDE-IN NAVIGATION MENU (LEFT SIDE)
 * -----------------------------------------------------------------------------
 * - Nav links: About, Experience, Skills & Tools, Certifications, Education, Projects, Contact
 * - Dusk theme styling (fixed, no theme toggle)
 * -----------------------------------------------------------------------------
 */

import React, { useEffect } from 'react';
import { portfolioData } from '../data/portfolioData';
import { CopyEmailButton } from './CopyEmailButton';

interface FullscreenMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FullscreenMenu: React.FC<FullscreenMenuProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const navLinks = [
    { label: "About", href: "#about" },
    { label: "Experience", href: "#experience" },
    { label: "Skills & Tools", href: "#skills" },
    { label: "Certifications", href: "#certifications" },
    { label: "Education", href: "#education" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onClose();
    const target = document.querySelector(href);
    if (target) {
      setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth' });
      }, 200);
    }
  };

  return (
    <>
      {/* Dimmed backdrop overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Glass Slide-in Panel from LEFT */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Navigation Drawer"
        className={`fixed top-0 left-0 bottom-0 z-50 w-full sm:w-[360px] md:w-[320px] lg:w-[25vw] min-w-[280px] max-w-[420px] bg-[#14141C]/95 backdrop-blur-2xl border-r border-white/15 shadow-[25px_0_60px_rgba(0,0,0,0.5)] flex flex-col justify-between p-6 sm:p-7 transition-transform duration-400 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Panel Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <span className="font-dm text-[10px] uppercase tracking-[0.22em] text-[#BFC3FF]">
            Menu
          </span>

          <button
            onClick={onClose}
            aria-label="Close Navigation Menu"
            className="w-7 h-7 rounded-full border border-white/20 bg-white/[0.04] hover:bg-white/[0.12] hover:border-[#BFC3FF] text-[#DAD8EA] hover:text-white transition-all flex items-center justify-center text-xs focus:outline-none focus-visible:ring-1 focus-visible:ring-[#BFC3FF]"
          >
            ✕
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="my-auto py-4 flex flex-col gap-1">
          {navLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
              className="group flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-white/[0.06] transition-all duration-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#BFC3FF]"
            >
              <span className="font-dm text-base sm:text-lg font-semibold tracking-[-0.02em] text-[#DAD8EA] group-hover:text-white transition-colors">
                {item.label}
              </span>
              <span className="opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-1 group-hover:translate-x-0 text-sm text-[#BFC3FF]">
                ›
              </span>
            </a>
          ))}
        </nav>

        {/* Panel Footer */}
        <div className="border-t border-white/10 pt-4 space-y-3">
          <div className="text-[11px] text-[#DAD8EA]/70 font-dm">
            <span className="text-white font-medium block">{portfolioData.personal.name}</span>
            <span className="block">{portfolioData.personal.roleLabel}</span>
            <span className="block">Data &amp; AI</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-dm uppercase tracking-wider text-[#BFC3FF]">
            <a
              href={portfolioData.personal.linkedin}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors flex items-center gap-1"
            >
              <span>LinkedIn</span>
              <span>›</span>
            </a>
            <span className="text-white/20">·</span>
            <div className="flex items-center gap-1">
              <a
                href={`mailto:${portfolioData.personal.email}`}
                className="hover:text-white transition-colors flex items-center gap-1"
              >
                <span>Email</span>
                <span>›</span>
              </a>
              <CopyEmailButton className="p-0.5 text-[#BFC3FF] hover:text-white" />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default FullscreenMenu;
