/**
 * -----------------------------------------------------------------------------
 * SHADER GRADIENT BACKGROUND COMPONENT
 * -----------------------------------------------------------------------------
 * Dynamic 3D fluid gradient glow inspired by shadergradient (https://github.com/ruucm/shadergradient)
 * with dedicated, dark-themed color palettes for each section:
 * - Hero: Electric Cyan (#38efd8) & Cobalt Blue (#2563eb)
 * - About: Cosmic Indigo (#6366f1) & Sapphire Azure (#3b82f6)
 * - Experience: Aurora Emerald (#10b981) & Electric Cyan (#06b6d4)
 * - Skills: Celestial Turquoise (#00f2fe) & Deep Royal Blue (#1d4ed8)
 * - Certifications: Royal Amethyst (#8b5cf6) & Electric Blue (#3b82f6)
 * - Education: Horizon Azure (#0284c7) & Mineral Teal (#0d9488)
 * - Projects: Radiant Teal (#14b8a6) & Cosmic Indigo (#4f46e5)
 * - Contact: Rose Ember (#ec4899) & Electric Cyan (#38efd8)
 * -----------------------------------------------------------------------------
 */

import React, { Suspense, useEffect, useState, Component } from 'react';
import { ShaderGradientCanvas, ShaderGradient } from '@shadergradient/react';

interface SectionTheme {
  color1: string;
  color2: string;
  color3: string;
  radialAmbient: string;
}

export const SECTION_THEMES: Record<string, SectionTheme> = {
  hero: {
    color1: "#B79CFF", // Accent
    color2: "#FFB48A", // Accent-soft
    color3: "#0D0B12", // Dark theme base
    radialAmbient:
      "radial-gradient(ellipse at 50% 50%, rgba(183, 156, 255, 0.22) 0%, rgba(255, 180, 138, 0.2) 42%, #0D0B12 82%)",
  },
  about: {
    color1: "#B79CFF",
    color2: "#8B5CF6",
    color3: "#0D0B12",
    radialAmbient:
      "radial-gradient(ellipse at 55% 45%, rgba(183, 156, 255, 0.22) 0%, rgba(139, 92, 246, 0.2) 45%, #0D0B12 82%)",
  },
  experience: {
    color1: "#B79CFF",
    color2: "#FFB48A",
    color3: "#0D0B12",
    radialAmbient:
      "radial-gradient(ellipse at 40% 50%, rgba(183, 156, 255, 0.2) 0%, rgba(255, 180, 138, 0.18) 45%, #0D0B12 80%)",
  },
  skills: {
    color1: "#B79CFF",
    color2: "#7C3AED",
    color3: "#0D0B12",
    radialAmbient:
      "radial-gradient(ellipse at 50% 45%, rgba(183, 156, 255, 0.22) 0%, rgba(124, 58, 237, 0.2) 48%, #0D0B12 82%)",
  },
  certifications: {
    color1: "#B79CFF",
    color2: "#FFB48A",
    color3: "#0D0B12",
    radialAmbient:
      "radial-gradient(ellipse at 50% 50%, rgba(183, 156, 255, 0.22) 0%, rgba(255, 180, 138, 0.18) 45%, #0D0B12 82%)",
  },
  education: {
    color1: "#B79CFF",
    color2: "#9333EA",
    color3: "#0D0B12",
    radialAmbient:
      "radial-gradient(ellipse at 45% 50%, rgba(183, 156, 255, 0.2) 0%, rgba(147, 51, 234, 0.18) 45%, #0D0B12 82%)",
  },
  projects: {
    color1: "#FFB48A",
    color2: "#B79CFF",
    color3: "#0D0B12",
    radialAmbient:
      "radial-gradient(ellipse at 60% 45%, rgba(255, 180, 138, 0.2) 0%, rgba(183, 156, 255, 0.22) 48%, #0D0B12 82%)",
  },
  contact: {
    color1: "#B79CFF",
    color2: "#FFB48A",
    color3: "#0D0B12",
    radialAmbient:
      "radial-gradient(ellipse at 50% 55%, rgba(183, 156, 255, 0.2) 0%, rgba(255, 180, 138, 0.2) 45%, #0D0B12 82%)",
  },
};

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn("WebGL ShaderGradient issue detected, falling back to CSS glow:", error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface GradientBackgroundProps {
  activeSection?: string;
}

export function GradientBackground({ activeSection = 'hero' }: GradientBackgroundProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Active theme based on current section
  const currentTheme = SECTION_THEMES[activeSection] || SECTION_THEMES.hero;

  useEffect(() => {
    try {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mediaQuery.matches);

      const handleChange = (e: MediaQueryListEvent) => {
        setPrefersReducedMotion(e.matches);
      };
      mediaQuery.addEventListener('change', handleChange);

      // Verify WebGL availability
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebGLSupported(false);
      }

      // Smooth scroll progress to subtly modulate shader wave
      const handleScroll = () => {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (totalHeight > 0) {
          const current = window.scrollY / totalHeight;
          setScrollProgress(Math.min(Math.max(current, 0), 1));
        }
      };

      window.addEventListener('scroll', handleScroll, { passive: true });

      return () => {
        mediaQuery.removeEventListener('change', handleChange);
        window.removeEventListener('scroll', handleScroll);
      };
    } catch {
      // Graceful fallback
    }
  }, []);

  const dynamicPolarAngle = 90 + scrollProgress * 12;
  const dynamicFrequency = 5.2 + scrollProgress * 0.6;

  return (
    <div
      className="fixed inset-0 pointer-events-none -z-10 select-none overflow-hidden transition-colors duration-1000"
      style={{ backgroundColor: currentTheme.color3 }}
    >
      {/* High-res reference artwork layer blended organically for hero depth */}
      <img
        src="/assets/aistudio/image_5164a5cc.png"
        alt=""
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[130vw] max-w-none h-[115vh] object-cover mix-blend-screen pointer-events-none filter blur-[8px] sm:blur-[4px] contrast-125 transition-opacity duration-1000 ${
          activeSection === 'hero' ? 'opacity-70' : 'opacity-25'
        }`}
      />

      {/* Dynamic Radial Ambient Gradient layer for each section */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-1000 ease-out"
        style={{
          background: currentTheme.radialAmbient,
        }}
      />

      {/* 3D Animated Shader Canvas with section-specific dark colors */}
      {webGLSupported && (
        <div className="absolute inset-0 opacity-70 mix-blend-screen pointer-events-none transition-opacity duration-1000">
          <WebGLErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <ShaderGradientCanvas
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  pointerEvents: 'none',
                  zIndex: -1,
                }}
                pixelDensity={1.5}
                fov={45}
                pointerEvents="none"
              >
                <ShaderGradient
                  control="props"
                  type="plane"
                  animate={prefersReducedMotion ? "off" : "on"}
                  uSpeed={0.16}
                  uStrength={3.6}
                  uDensity={1.3}
                  uFrequency={dynamicFrequency}
                  color1={currentTheme.color1}
                  color2={currentTheme.color2}
                  color3={currentTheme.color3}
                  lightType="3d"
                  brightness={1.15}
                  grain="on"
                  cDistance={3.4}
                  cPolarAngle={dynamicPolarAngle}
                  reflection={0.15}
                />
              </ShaderGradientCanvas>
            </Suspense>
          </WebGLErrorBoundary>
        </div>
      )}

      {/* Subtle vignette edge framing */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70 pointer-events-none" />
    </div>
  );
}

export default GradientBackground;
