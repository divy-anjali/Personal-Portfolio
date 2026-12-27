/**
 * Shared single-rAF animation loop and environment capability helpers.
 * - Ensures at most ONE requestAnimationFrame loop runs for cursor/scroll decorative effects.
 * - Automatically sleeps when no subscribers need frame updates (e.g. off-screen or settled).
 * - Respects prefers-reduced-motion and touch-only (hover: none) devices.
 */

export type FrameSubscriber = (now: number) => boolean;

const subscribers = new Set<FrameSubscriber>();
let rafId: number | null = null;

function runLoop(now: number) {
  rafId = null;
  let keepRunning = false;

  subscribers.forEach((cb) => {
    try {
      if (cb(now)) {
        keepRunning = true;
      }
    } catch {
      // Prevent one callback from breaking others
    }
  });

  if (keepRunning && subscribers.size > 0) {
    rafId = window.requestAnimationFrame(runLoop);
  }
}

export function subscribeEffectsLoop(cb: FrameSubscriber): () => void {
  subscribers.add(cb);
  requestEffectsFrame();
  return () => {
    subscribers.delete(cb);
    if (subscribers.size === 0 && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };
}

export function requestEffectsFrame(): void {
  if (rafId === null && subscribers.size > 0 && typeof window !== 'undefined') {
    rafId = window.requestAnimationFrame(runLoop);
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isTouchDevice(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(hover: none)').matches;
}
