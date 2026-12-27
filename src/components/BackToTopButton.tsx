import React, { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../utils/effectsLoop';

export const BackToTopButton: React.FC = () => {
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  useEffect(() => {
    const heroEl = document.getElementById('hero');
    if (!heroEl || typeof IntersectionObserver === 'undefined') {
      const onScroll = () => setIsHeroVisible(window.scrollY < window.innerHeight * 0.85);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setIsHeroVisible(entries[0].isIntersecting);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      className={`fixed left-1/2 -translate-x-1/2 bottom-6 z-30 transition-all duration-200 ease-out motion-reduce:transition-none ${
        isHeroVisible
          ? 'opacity-0 translate-y-2 pointer-events-none'
          : 'opacity-100 translate-y-0 pointer-events-auto'
      }`}
    >
      <button
        type="button"
        onClick={handleScrollToTop}
        aria-label="Back to top"
        tabIndex={isHeroVisible ? -1 : 0}
        className="w-12 h-12 rounded-full bg-[rgba(14,14,18,0.82)] border-[0.5px] border-[rgba(255,255,255,0.22)] text-[#BFC3FF] shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex items-center justify-center transition-[transform,border-color] duration-[150ms] ease-out hover:-translate-y-[3px] hover:border-[rgba(255,255,255,0.48)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14141C]"
      >
        <svg
          className="w-5 h-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 19V5" />
          <path d="M5 12l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
};

export default BackToTopButton;
