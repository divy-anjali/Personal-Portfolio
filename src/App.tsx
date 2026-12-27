/**
 * -----------------------------------------------------------------------------
 * MAIN APPLICATION ENTRY (App.tsx)
 * Portfolio for Divy Anjali — Data Analytics Engineer
 * -----------------------------------------------------------------------------
 * Full-Viewport Slide Architecture:
 * - 8 distinct sections
 * - Grainy gradient backgrounds (DUSK on gradient sections, solid #14141C on Experience)
 * - Single fixed theme per section (no theme toggle)
 * - Floating page dot indicator on the LEFT edge
 * - Menu drawer on the LEFT edge
 * -----------------------------------------------------------------------------
 */

import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';

// Portfolio Section Components
import { Navbar } from './components/Navbar';
import { FullscreenMenu } from './components/FullscreenMenu';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Experience } from './components/Experience';
import { Skills } from './components/Skills';
import { Certifications } from './components/Certifications';
import { Education } from './components/Education';
import { Projects } from './components/Projects';
import { Contact } from './components/Contact';
import { FloatingQuickNote } from './components/FloatingQuickNote';
import { BackToTopButton } from './components/BackToTopButton';

const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    const raf = (time: number) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };

    const animId = requestAnimationFrame(raf);

    const handleScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight / 2;
      for (const section of SECTIONS) {
        const el = document.getElementById(section.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('scroll', handleScroll);
      lenis.destroy();
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#14141C] text-[#DAD8EA] selection:bg-[#BFC3FF] selection:text-[#14141C] overflow-x-hidden font-body">
      {/* Persistent Editorial Top Navigation (Menu on LEFT, Name in center) */}
      <Navbar 
        onOpenMenu={() => setIsMenuOpen(true)} 
        isMenuOpen={isMenuOpen} 
      />

      {/* 1/4th Glass Slide-in Navigation Drawer (Slides from LEFT) */}
      <FullscreenMenu 
        isOpen={isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
      />

      {/* Floating Page Dot Indicator on the LEFT Edge */}
      <nav
        aria-label="Page Slide Indicator"
        className="fixed left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col items-center gap-2.5 bg-white/[0.08] backdrop-blur-md py-3 px-1.5 rounded-full border border-white/20 shadow-md"
      >
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            onClick={() => scrollToSection(section.id)}
            aria-label={`Go to ${section.label} page`}
            className="group relative flex items-center justify-center p-1 focus:outline-none"
          >
            {/* Tooltip Label on hover */}
            <span className="absolute left-6 px-2 py-0.5 rounded text-[10px] font-dm uppercase tracking-wider text-white bg-[#14141C]/90 border border-white/20 opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg">
              {section.label}
            </span>

            {/* Glowing Dot */}
            <span
              className={`block rounded-full transition-all duration-300 ${
                activeSection === section.id
                  ? 'w-1.5 h-3.5 bg-[#BFC3FF] shadow-[0_0_8px_#BFC3FF]'
                  : 'w-1.5 h-1.5 bg-[#DAD8EA]/40 group-hover:bg-white/80'
              }`}
            />
          </button>
        ))}
      </nav>

      {/* Main Single-Page Sections */}
      <main className="relative z-10 flex flex-col">
        {/* Page 1: Hero */}
        <Hero />

        {/* Page 2: About (DUSK Grainy Gradient) */}
        <About />

        {/* Page 3: Experience (Plain Solid #14141C) */}
        <Experience />

        {/* Page 4: Skills & Tools (DUSK Grainy Gradient) */}
        <Skills />

        {/* Page 5: Certifications (DUSK Grainy Gradient) */}
        <Certifications />

        {/* Page 6: Education (DUSK Grainy Gradient) */}
        <Education />

        {/* Page 7: Projects (DUSK Grainy Gradient) */}
        <Projects />

        {/* Page 8: Contact (DUSK Grainy Gradient) */}
        <Contact />
      </main>

      {/* Floating Quick-Note Widget (z-30, hidden on Hero) */}
      <FloatingQuickNote />

      {/* Floating Back-to-Top Arrow Button (z-30, hidden on Hero) */}
      <BackToTopButton />
    </div>
  );
}
