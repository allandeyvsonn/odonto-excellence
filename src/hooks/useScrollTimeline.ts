import { useRef } from 'react';
import { gsap } from '../lib/gsap';
import { useAppReady } from '../App';
import { useGsapContext } from './useGsapContext';

type TimelineCallback = (tl: gsap.core.Timeline) => void;

interface ScrollTimelineOptions {
  start?: string;
  markers?: boolean;
}

export function useScrollTimeline(onReady: TimelineCallback, options: ScrollTimelineOptions = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const onReadyRef = useRef(onReady);
  const appReady = useAppReady();

  onReadyRef.current = onReady;

  useGsapContext(
    () => {
      const section = sectionRef.current;
      if (!appReady || !section) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: options.start || 'top 75%',
          once: true,
          markers: options.markers || false,
        },
      });

      onReadyRef.current(tl);

      return () => {
        tl.scrollTrigger?.kill();
        tl.kill();
      };
    },
    {
      scope: sectionRef,
      dependencies: [appReady, options.markers, options.start],
    },
  );

  return sectionRef;
}
