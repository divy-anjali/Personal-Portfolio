/**
 * -----------------------------------------------------------------------------
 * TOP NAVIGATION BAR
 * -----------------------------------------------------------------------------
 * - Menu button on the LEFT (pill-shaped glass button)
 * - Name ("DIVY ANJALI") in the center with refined font scale
 * - Right balance spacer
 * -----------------------------------------------------------------------------
 */

import React, { useState, useEffect } from 'react';
import { portfolioData } from '../data/portfolioData';

interface NavbarProps {
  onOpenMenu: () => void;
  isMenuOpen: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenMenu,
  isMenuOpen,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToHero = (e: React.MouseEvent) => {
    e.preventDefault();
    const hero = document.getElementById('hero');
    if (hero) {
      hero.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ease-out ${
        scrolled
          ? 'py-3.5 bg-[#14141C]/85 backdrop-blur-md border-b border-white/10 shadow-lg shadow-black/25'
          : 'py-5 md:py-6 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 flex items-center justify-between">
        {/* Left: Menu Trigger Button (Glass Pill) */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenMenu}
            aria-label="Open Navigation Menu"
            aria-expanded={isMenuOpen}
            className="navbar-menu-btn group px-3.5 py-1.5 rounded-full border border-white/20 bg-white/[0.08] hover:bg-white/[0.14] hover:border-[#BFC3FF] backdrop-blur-md transition-all duration-200 flex items-center gap-2 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#BFC3FF]"
          >
            <div className="flex flex-col justify-center items-center w-3.5 h-2.5 gap-[2.5px] relative">
              <span
                className={`h-[1.5px] bg-[#DAD8EA] transition-all duration-300 ${
                  isMenuOpen ? 'w-3.5 rotate-45 translate-y-[4px] bg-white' : 'w-3.5 group-hover:w-2.5 group-hover:bg-white'
                }`}
              />
              <span
                className={`h-[1.5px] bg-[#DAD8EA] transition-all duration-300 ${
                  isMenuOpen ? 'opacity-0' : 'w-2 group-hover:w-3.5 group-hover:bg-white'
                }`}
              />
              <span
                className={`h-[1.5px] bg-[#DAD8EA] transition-all duration-300 ${
                  isMenuOpen ? 'w-3.5 -rotate-45 -translate-y-[4px] bg-white' : 'w-3 group-hover:w-2 group-hover:bg-white'
                }`}
              />
            </div>
            <span className="font-dm text-[10px] uppercase tracking-[0.16em] text-[#DAD8EA] group-hover:text-white font-medium select-none">
              Menu
            </span>
          </button>
        </div>

        {/* Center: Refined Wordmark */}
        <div className="navbar-wordmark-mobile-hide flex-1 flex justify-center">
          <a
            href="#hero"
            onClick={scrollToHero}
            className="group flex items-center text-center focus:outline-none focus-visible:ring-1 focus-visible:ring-[#BFC3FF] py-1"
            aria-label="Divy Anjali Home"
          >
            <span className="font-dm text-xs sm:text-[13px] font-semibold tracking-[0.24em] text-white transition-colors group-hover:text-[#BFC3FF]">
              {portfolioData.personal.name}
            </span>
          </a>
        </div>

        {/* Right balance spacer */}
        <div className="w-20 sm:w-24 flex items-center justify-end" aria-hidden="true" />
      </div>
    </header>
  );
};

export default Navbar;
