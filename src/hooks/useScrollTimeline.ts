import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useAppReady } from '../App';

type TimelineCallback = (tl: gsap.core.Timeline) => void;
type SetupCallback = () => void;

interface ScrollTimelineOptions {
  start?: string;
  markers?: boolean;
}

/**
 * Creates a GSAP timeline with ScrollTrigger bound to a section ref.
 * Waits for appReady (loading screen gone) before initializing.
 * Uses gsap.context() for proper React 18 StrictMode cleanup.
 */
export function useScrollTimeline(
  onReady: TimelineCallback,
  onReducedMotion?: () => void,
  options: ScrollTimelineOptions = {},
) {
  const sectionRef = useRef<HTMLElement>(null);
  const appReady = useAppReady();

  useEffect(() => {
    if (!appReady) return;
    const section = sectionRef.current;
    if (!section) return;

    // Respect prefers-reduced-motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onReducedMotion?.();
      return;
    }

    // gsap.context() scoped to section — revert() will undo ALL
    // gsap.set() and timeline animations, restoring elements to original state
    // This is critical for StrictMode: mount→unmount→mount works correctly
    // because revert() undoes the gsap.set(opacity:0) and the new mount starts fresh
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: options.start || 'top 75%',
          once: true,
          markers: options.markers || false,
        },
      });

      onReady(tl);
    }, section);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appReady]);

  return sectionRef;
}
