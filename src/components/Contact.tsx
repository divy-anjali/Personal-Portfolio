/**
 * -----------------------------------------------------------------------------
 * CONTACT SECTION & FOOTER (DUSK GRAINY GRADIENT)
 * -----------------------------------------------------------------------------
 * - DUSK radial background with inline SVG film grain ::before overlay
 * - Pill-shaped primary action buttons (980px radius, bg #FFFFFF, text #14141C)
 * - Secondary actions: plain text links with a "›" arrow
 * - Text: headings #FFFFFF, body #DAD8EA, labels and links #BFC3FF
 * - DM Sans typography, weight 600, tracking -0.03em for headings
 * -----------------------------------------------------------------------------
 */

import React, { useEffect, useRef, useState } from 'react';
import { portfolioData } from '../data/portfolioData';
import { CopyEmailButton } from './CopyEmailButton';
import { ChromeBackground } from './ChromeBackground';
import { NotesWall } from './NotesWall';
import { buildEmailLinks, copyTextWithFallback } from '../utils/emailHelpers';
import {
  subscribeEffectsLoop,
  requestEffectsFrame,
  prefersReducedMotion,
  isTouchDevice,
} from '../utils/effectsLoop';

interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  cx: number;
  cy: number;
}

interface TurbineSpec {
  id: string;
  height: number;
  mobileHeight: number;
  color: string;
  duration: string;
  initialAngle: number;
  rightStyle: string;
  showOnMobile: boolean;
}

const TURBINES: TurbineSpec[] = [
  {
    id: 't-large',
    height: 380,
    mobileHeight: 228,
    color: 'rgba(255, 255, 255, 0.26)',
    duration: '22s',
    initialAngle: 22,
    rightStyle: 'right-0',
    showOnMobile: true,
  },
  {
    id: 't-small',
    height: 200,
    mobileHeight: 120,
    color: 'rgba(255, 255, 255, 0.16)',
    duration: '14s',
    initialAngle: 118,
    rightStyle: 'right-[228px]',
    showOnMobile: false,
  },
];

export const Contact: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const emailPillRef = useRef<HTMLDivElement>(null);
  const sendBtnRef = useRef<HTMLButtonElement>(null);

  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [nameError, setNameError] = useState('');
  const [messageError, setMessageError] = useState('');
  const [sentLinks, setSentLinks] = useState<{
    gmailUrl: string;
    plainText: string;
  } | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const helperTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Cached layout geometry & lerped magnetic button state (no layout reads in mousemove)
  const geoRef = useRef<{
    emailBox: RectBox | null;
    sendBox: RectBox | null;
  }>({
    emailBox: null,
    sendBox: null,
  });

  const motionRef = useRef({
    inView: true,
    emailTargetX: 0,
    emailTargetY: 0,
    emailCurX: 0,
    emailCurY: 0,
    sendTargetX: 0,
    sendTargetY: 0,
    sendCurX: 0,
    sendCurY: 0,
  });

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const staticMode = prefersReducedMotion() || isTouchDevice();

    const toBox = (el: HTMLElement | null): RectBox | null => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const left = r.left + window.scrollX;
      const top = r.top + window.scrollY;
      return {
        left,
        top,
        right: left + r.width,
        bottom: top + r.height,
        cx: left + r.width / 2,
        cy: top + r.height / 2,
      };
    };

    const measure = () => {
      geoRef.current = {
        emailBox: toBox(emailPillRef.current),
        sendBox: toBox(sendBtnRef.current),
      };
    };

    measure();

    let resizeTimer: number;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(sectionEl);
    }

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]) {
                const visible = entries[0].isIntersecting;
                motionRef.current.inView = visible;
                setIsInView(visible);
                if (visible) {
                  measure();
                  requestEffectsFrame();
                }
              }
            },
            { threshold: 0.01 }
          )
        : null;

    if (observer) observer.observe(sectionEl);

    if (staticMode) {
      return () => {
        clearTimeout(resizeTimer);
        window.removeEventListener('resize', onResize);
        resizeObserver?.disconnect();
        observer?.disconnect();
      };
    }

    const calcMagnetic = (docX: number, docY: number, box: RectBox | null) => {
      if (!box) return { x: 0, y: 0 };
      const dxEdge = Math.max(box.left - docX, 0, docX - box.right);
      const dyEdge = Math.max(box.top - docY, 0, docY - box.bottom);
      const edgeDist = Math.hypot(dxEdge, dyEdge);
      if (edgeDist > 80) return { x: 0, y: 0 };

      const dxCenter = docX - box.cx;
      const dyCenter = docY - box.cy;
      const centerDist = Math.hypot(dxCenter, dyCenter) || 1;
      const pull = (1 - edgeDist / 80) * 6;
      return {
        x: (dxCenter / centerDist) * pull,
        y: (dyCenter / centerDist) * pull,
      };
    };

    const onMouseMove = (e: MouseEvent) => {
      const docX = e.clientX + window.scrollX;
      const docY = e.clientY + window.scrollY;
      const { emailBox, sendBox } = geoRef.current;

      const m = motionRef.current;
      const magEmail = calcMagnetic(docX, docY, emailBox);
      m.emailTargetX = magEmail.x;
      m.emailTargetY = magEmail.y;

      const magSend = calcMagnetic(docX, docY, sendBox);
      m.sendTargetX = magSend.x;
      m.sendTargetY = magSend.y;

      requestEffectsFrame();
    };

    const onMouseLeave = () => {
      const m = motionRef.current;
      m.emailTargetX = 0;
      m.emailTargetY = 0;
      m.sendTargetX = 0;
      m.sendTargetY = 0;
      requestEffectsFrame();
    };

    sectionEl.addEventListener('mousemove', onMouseMove, { passive: true });
    sectionEl.addEventListener('mouseleave', onMouseLeave, { passive: true });

    const unsubscribe = subscribeEffectsLoop(() => {
      const m = motionRef.current;
      if (!m.inView) return false;

      const exDiff = m.emailTargetX - m.emailCurX;
      const eyDiff = m.emailTargetY - m.emailCurY;

      const sxDiff = m.sendTargetX - m.sendCurX;
      const syDiff = m.sendTargetY - m.sendCurY;

      m.emailCurX += exDiff * 0.16;
      m.emailCurY += eyDiff * 0.16;

      m.sendCurX += sxDiff * 0.16;
      m.sendCurY += syDiff * 0.16;

      const settled =
        Math.abs(exDiff) < 0.01 &&
        Math.abs(eyDiff) < 0.01 &&
        Math.abs(sxDiff) < 0.01 &&
        Math.abs(syDiff) < 0.01;

      if (settled) {
        m.emailCurX = m.emailTargetX;
        m.emailCurY = m.emailTargetY;
        m.sendCurX = m.sendTargetX;
        m.sendCurY = m.sendTargetY;
      }

      if (emailPillRef.current) {
        if (Math.abs(m.emailCurX) < 0.01 && Math.abs(m.emailCurY) < 0.01) {
          emailPillRef.current.style.transform = '';
        } else {
          emailPillRef.current.style.transform = `translate3d(${m.emailCurX.toFixed(2)}px, ${m.emailCurY.toFixed(2)}px, 0)`;
        }
      }

      if (sendBtnRef.current) {
        if (Math.abs(m.sendCurX) < 0.01 && Math.abs(m.sendCurY) < 0.01) {
          sendBtnRef.current.style.transform = '';
        } else {
          sendBtnRef.current.style.transform = `translate3d(${m.sendCurX.toFixed(2)}px, ${m.sendCurY.toFixed(2)}px, 0)`;
        }
      }

      return !settled;
    });

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      observer?.disconnect();
      sectionEl.removeEventListener('mousemove', onMouseMove);
      sectionEl.removeEventListener('mouseleave', onMouseLeave);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (helperTimerRef.current !== null) {
        window.clearTimeout(helperTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    let hasError = false;
    if (!trimmedName) {
      setNameError('Please enter your name.');
      hasError = true;
    } else {
      setNameError('');
    }

    if (!trimmedMessage) {
      setMessageError('Please enter a message.');
      hasError = true;
    } else if (trimmedMessage.length > 1000) {
      setMessageError('Please keep your message under 1000 characters.');
      hasError = true;
    } else {
      setMessageError('');
    }

    if (hasError) return;

    const subject = `Portfolio message from ${trimmedName}`;
    const body = `${trimmedMessage}\r\n\r\n— ${trimmedName}`;
    const { mailtoUrl, gmailUrl, plainText } = buildEmailLinks({
      to: portfolioData.personal.email,
      subject,
      body,
    });

    window.location.href = mailtoUrl;
    setSentLinks({ gmailUrl, plainText });
    setCopiedMsg(false);

    if (helperTimerRef.current !== null) {
      window.clearTimeout(helperTimerRef.current);
    }
    helperTimerRef.current = window.setTimeout(() => {
      setSentLinks(null);
      helperTimerRef.current = null;
    }, 8000);
  };

  const handleCopyMessage = async () => {
    if (!sentLinks) return;
    const ok = await copyTextWithFallback(sentLinks.plainText);
    if (ok) {
      setCopiedMsg(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedMsg(false);
        copyTimerRef.current = null;
      }, 1500);
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="bg-[#0D0D10] relative min-h-[100dvh] w-full flex flex-col justify-between px-6 sm:px-10 lg:px-16 overflow-x-clip select-none py-16 sm:py-20 text-[#DAD8EA]"
    >
      {/* Vertically-flipped liquid-chrome background with desktop cursor sheen & drift */}
      <ChromeBackground
        sectionRef={sectionRef}
        backgroundPosition="center 50%"
        imageTransform="scaleY(-1)"
        overlayOpacity={0.73}
        interactive={true}
        topFadeColor="#08080C"
        topFadeHeight={120}
        bottomFadeColor="#08080C"
        bottomFadeHeight={120}
      />

      {/* 2 inline-SVG wind turbine silhouettes in the lower right area (z-0) */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-0 w-full md:w-[700px] h-[340px] md:h-[540px] pointer-events-none z-0 overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to top, #000 0%, #000 30%, rgba(0,0,0,0.45) 60%, transparent 96%)',
          WebkitMaskImage:
            'linear-gradient(to top, #000 0%, #000 30%, rgba(0,0,0,0.45) 60%, transparent 96%)',
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            maskImage:
              'linear-gradient(to left, #000 0%, #000 80%, rgba(0,0,0,0.4) 93%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to left, #000 0%, #000 80%, rgba(0,0,0,0.4) 93%, transparent 100%)',
          }}
        >
        {TURBINES.map((t) => {
          const renderTurbine = (towerHeight: number, visibilityClass: string) => {
            // Blade length ~38% of tower height (blade extends 48 units in a 50-unit radius viewBox)
            const rotorSize = Math.round((towerHeight * 0.38 * 2) / 0.96);
            const hubTop = Math.round(towerHeight * 0.02);
            const towerBaseWidth = Math.max(10, Math.round(towerHeight * 0.048));
            const nacelleW = Math.max(8, Math.round(towerHeight * 0.045));
            const nacelleH = Math.max(4, Math.round(towerHeight * 0.021));

            return (
              <div
                key={`${t.id}-${visibilityClass}`}
                className={`${visibilityClass} absolute bottom-0 ${t.rightStyle} flex flex-col items-center pointer-events-none`}
                style={{
                  width: `${rotorSize}px`,
                  height: `${towerHeight}px`,
                  color: t.color,
                }}
              >
                {/* Static angle offset wrapper + CSS-animated 3-blade rotor */}
                <div
                  className="pointer-events-none"
                  style={{
                    position: 'absolute',
                    top: `${hubTop - rotorSize / 2}px`,
                    left: 0,
                    width: `${rotorSize}px`,
                    height: `${rotorSize}px`,
                    transform: `rotate(${t.initialAngle}deg)`,
                  }}
                >
                  <svg
                    viewBox="-50 -50 100 100"
                    className="w-full h-full animate-turbine-spin pointer-events-none"
                    style={{
                      animationDuration: t.duration,
                      animationPlayState: isInView ? 'running' : 'paused',
                      willChange: 'transform',
                    }}
                  >
                    <circle cx="0" cy="0" r="3.2" fill="currentColor" />
                    <path d="M -2.1 0 L -1.35 -18 L -0.45 -48 L 0.45 -48 L 1.25 -18 L 2.1 0 Z" fill="currentColor" />
                    <path
                      d="M -2.1 0 L -1.35 -18 L -0.45 -48 L 0.45 -48 L 1.25 -18 L 2.1 0 Z"
                      fill="currentColor"
                      transform="rotate(120)"
                    />
                    <path
                      d="M -2.1 0 L -1.35 -18 L -0.45 -48 L 0.45 -48 L 1.25 -18 L 2.1 0 Z"
                      fill="currentColor"
                      transform="rotate(240)"
                    />
                  </svg>
                </div>

                {/* Nacelle housing */}
                <svg
                  viewBox="0 0 24 12"
                  className="pointer-events-none"
                  style={{
                    position: 'absolute',
                    top: `${hubTop - nacelleH / 2}px`,
                    width: `${nacelleW}px`,
                    height: `${nacelleH}px`,
                  }}
                >
                  <rect x="0" y="1" width="24" height="10" rx="5" fill="currentColor" />
                </svg>

                {/* Tapered tower mast */}
                <svg
                  viewBox="0 0 20 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none"
                  style={{
                    position: 'absolute',
                    top: `${hubTop}px`,
                    bottom: 0,
                    width: `${towerBaseWidth}px`,
                    height: `${towerHeight - hubTop}px`,
                  }}
                >
                  <polygon points="8,0 12,0 18.5,100 1.5,100" fill="currentColor" />
                </svg>
              </div>
            );
          };

          return (
            <React.Fragment key={t.id}>
              {renderTurbine(t.height, 'hidden md:flex')}
              {t.showOnMobile && renderTurbine(t.mobileHeight, 'flex md:hidden')}
            </React.Fragment>
          );
        })}
        </div>
      </div>

      <div className="relative z-[1] max-w-7xl mx-auto w-full my-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start lg:items-center">
        <div className="lg:col-span-5 flex flex-col justify-center">
        {/* Section Marker */}
        <div className="flex items-center gap-2 mb-2 sm:mb-3">
          <span 
            className="w-1.5 h-1.5 rounded-full bg-[#BFC3FF]"
            style={{ boxShadow: '0 0 8px #BFC3FF' }}
          />
          <span className="font-dm text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#BFC3FF] font-medium">
            Initiate Contact
          </span>
        </div>

        {/* Heading: "Let's talk." with accent line */}
        <div className="mb-5 sm:mb-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <h2 className="font-dm text-2xl sm:text-3xl md:text-4xl font-semibold uppercase tracking-[-0.03em] text-white leading-none">
              {portfolioData.contact.heading}
            </h2>
            <div className="h-[2px] w-10 sm:w-16 bg-[#BFC3FF] mt-1 hidden sm:block" />
          </div>

          <p className="mt-2.5 max-w-lg font-dm text-xs sm:text-[13px] text-[#DAD8EA] leading-relaxed font-light">
            {portfolioData.contact.subline}
          </p>
        </div>

        {/* Action Buttons Row: Primary pill button & plain text secondary links with "›" */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 mb-5 pb-5 border-b border-white/10">
          <div
            ref={emailPillRef}
            className="btn-pill-primary font-dm text-xs sm:text-[13px] font-semibold inline-flex items-center shadow-md"
            style={{ willChange: 'transform' }}
          >
            <a
              href={`mailto:${portfolioData.personal.email}?subject=Collaboration%20Inquiry%20%E2%80%94%20Divy%20Anjali`}
              className="pl-5 pr-3 py-2.5 flex items-center gap-2 rounded-l-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF]"
            >
              <span>{portfolioData.personal.email}</span>
              <span>→</span>
            </a>
            <span className="w-px h-4 bg-[#14141C]/20" aria-hidden="true" />
            <CopyEmailButton className="pl-2.5 pr-4 py-2.5 text-[#14141C] hover:text-[#14141C]/70 rounded-r-full" />
          </div>

          <a
            href={portfolioData.personal.linkedin}
            target="_blank"
            rel="noreferrer"
            className="link-secondary font-dm text-xs sm:text-[13px] font-medium py-1.5"
          >
            <span>LinkedIn Profile</span>
            <span className="text-base font-semibold">›</span>
          </a>
        </div>

        {/* Direct Contact Form */}
        <div className="max-w-xl">
          <form onSubmit={handleFormSubmit} noValidate className="space-y-1">
            <div>
              <label htmlFor="contact-name" className="block font-dm text-[10px] uppercase tracking-wider text-[#BFC3FF] mb-1 font-medium">
                Your Name *
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError && e.target.value.trim()) setNameError('');
                }}
                placeholder="e.g. Alex Morgan"
                className="w-full px-3.5 py-2 bg-[rgba(10,10,14,0.38)] border-[0.5px] border-[rgba(255,255,255,0.18)] rounded-[12px] text-xs text-white placeholder:text-[#DAD8EA]/40 focus:outline-none focus:border-[#BFC3FF] transition-colors font-dm"
              />
              <div className="min-h-[14px] pt-0.5">
                {nameError && (
                  <p role="alert" className="font-dm text-[10px] text-rose-300 leading-tight">
                    {nameError}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="block font-dm text-[10px] uppercase tracking-wider text-[#BFC3FF] mb-1 font-medium">
                Message *
              </label>
              <textarea
                id="contact-message"
                required
                rows={2}
                maxLength={1000}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value.slice(0, 1000));
                  if (messageError && e.target.value.trim()) setMessageError('');
                }}
                placeholder="Describe your analytics project or collaboration idea..."
                className="w-full px-3.5 py-2 bg-[rgba(10,10,14,0.38)] border-[0.5px] border-[rgba(255,255,255,0.18)] rounded-[12px] text-xs text-white placeholder:text-[#DAD8EA]/40 focus:outline-none focus:border-[#BFC3FF] transition-colors resize-none font-dm"
              />
              <div className="min-h-[14px] pt-0.5">
                {messageError && (
                  <p role="alert" className="font-dm text-[10px] text-rose-300 leading-tight">
                    {messageError}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-0.5">
              <button
                ref={sendBtnRef}
                type="submit"
                className="btn-pill-primary px-6 py-2.5 font-dm text-xs sm:text-[13px] font-semibold tracking-wide flex items-center gap-2 shadow-md"
                style={{ willChange: 'transform' }}
              >
                <span>Send Message</span>
                <span>→</span>
              </button>

              <div className="mt-2 min-h-[20px] font-dm text-[11px] leading-snug text-[#DAD8EA]/80">
                {sentLinks && (
                  <p role="status">
                    Your email app should open with the message ready. If nothing happened:{' '}
                    <a
                      href={sentLinks.gmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#BFC3FF] hover:text-white underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF] rounded"
                    >
                      Open in Gmail
                    </a>
                    <span className="mx-1.5 text-white/30">·</span>
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="text-[#BFC3FF] hover:text-white underline underline-offset-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BFC3FF] rounded"
                    >
                      {copiedMsg ? 'Copied ✓' : 'Copy message'}
                    </button>
                  </p>
                )}
              </div>
            </div>
          </form>
        </div>
        </div>

        {/* Right Column: Public Anonymous Wall of notes */}
        <div className="lg:col-span-7 w-full">
          <NotesWall />
        </div>
      </div>

      {/* Minimal Footer Row */}
      <div className="relative z-[1] max-w-7xl mx-auto w-full flex items-center text-[11px] font-dm text-[#DAD8EA]/60 pt-5 mt-10 border-t border-white/10">
        <div>
          <span>© {new Date().getFullYear()} {portfolioData.personal.name}</span>
          <span className="mx-1.5">·</span>
          <span>{portfolioData.personal.roleLabel}</span>
          <span className="mx-1.5">·</span>
          <span>{portfolioData.personal.location}</span>
        </div>
      </div>
    </section>
  );
};

export default Contact;
