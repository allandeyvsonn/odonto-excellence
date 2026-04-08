import { type DependencyList, type RefObject, useEffect, useLayoutEffect } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface UseGsapContextOptions {
  scope: RefObject<Element | null>;
  dependencies?: DependencyList;
}

export function useGsapContext(
  callback: () => void | (() => void),
  { scope, dependencies = [] }: UseGsapContextOptions,
) {
  useIsomorphicLayoutEffect(() => {
    const element = scope.current;
    if (!element) return;

    let cleanup: void | (() => void);
    let isActive = true;

    const ctx = gsap.context(() => {
      cleanup = callback();
    }, element);

    const refresh = () => ScrollTrigger.refresh();
    const rafId = window.requestAnimationFrame(refresh);
    const timeoutId = window.setTimeout(refresh, 250);
    const handleLoad = () => refresh();

    window.addEventListener('load', handleLoad);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (isActive) refresh();
      });
    }

    return () => {
      isActive = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      window.removeEventListener('load', handleLoad);
      if (cleanup) {
        cleanup();
      }
      ctx.revert();
    };
  }, dependencies);
}
