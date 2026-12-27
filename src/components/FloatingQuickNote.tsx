import React, { useEffect, useState } from 'react';

export const FloatingQuickNote: React.FC = () => {
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  // Show only after the hero section leaves the viewport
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

  const handleJumpToWall = () => {
    const wallEl = document.getElementById('notes-wall') ?? document.getElementById('contact');
    if (wallEl) {
      wallEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const focusTextarea = () => {
      const textarea = document.getElementById('wall-note-textarea') as HTMLTextAreaElement | null;
      if (textarea) {
        textarea.focus({ preventScroll: true });
      }
    };

    window.setTimeout(focusTextarea, 500);
  };

  return (
    <div
      className={`fixed right-6 bottom-[88px] z-30 font-dm transition-all duration-200 ease-out ${
        isHeroVisible
          ? 'opacity-0 translate-y-2 pointer-events-none'
          : 'opacity-100 translate-y-0 pointer-events-auto'
      }`}
    >
      <button
        type="button"
        onClick={handleJumpToWall}
        aria-label="Leave a note"
        tabIndex={isHeroVisible ? -1 : 0}
        className="inline-flex items-center gap-2 h-10 px-3 md:px-4 rounded-full bg-[rgba(12,12,14,0.82)] border-[0.5px] border-[rgba(255,255,255,0.18)] text-[#DAD8EA] hover:text-white hover:border-[#BFC3FF]/50 shadow-lg transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF]"
      >
        <svg
          className="w-4 h-4 text-[#BFC3FF] flex-shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9l7-7V5a2 2 0 0 0-2-2z" />
          <path d="M14 21v-7h7" />
        </svg>
        <span className="hidden md:inline font-dm text-xs font-medium whitespace-nowrap">
          Leave a note
        </span>
      </button>
    </div>
  );
};

export default FloatingQuickNote;
