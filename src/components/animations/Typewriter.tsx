import { useState, useEffect, useCallback } from 'react';

interface TypewriterProps {
  text: string;
  speed?: number;
  trigger: boolean;
  onComplete?: () => void;
  className?: string;
}

/**
 * Typewriter component that reveals text character by character.
 * - `trigger` controls when the animation starts
 * - `speed` in ms per character (default 45ms)
 * - `onComplete` fires when all chars are revealed
 * - Respects prefers-reduced-motion (shows full text immediately)
 */
export default function Typewriter({
  text,
  speed = 45,
  trigger,
  onComplete,
  className,
}: TypewriterProps) {
  const [displayedCount, setDisplayedCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  const isReducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handleComplete = useCallback(() => {
    if (!completed) {
      setCompleted(true);
      onComplete?.();
    }
  }, [completed, onComplete]);

  useEffect(() => {
    if (!trigger) return;

    if (isReducedMotion) {
      setDisplayedCount(text.length);
      handleComplete();
      return;
    }

    if (displayedCount >= text.length) {
      handleComplete();
      return;
    }

    const timer = setTimeout(() => {
      setDisplayedCount((prev) => prev + 1);
    }, speed);

    return () => clearTimeout(timer);
  }, [trigger, displayedCount, text.length, speed, isReducedMotion, handleComplete]);

  if (!trigger && !isReducedMotion) {
    return <span className={className} />;
  }

  return (
    <span className={className}>
      {text.slice(0, isReducedMotion ? text.length : displayedCount)}
      {!completed && trigger && !isReducedMotion && (
        <span
          style={{
            display: 'inline-block',
            width: '2px',
            height: '0.9em',
            backgroundColor: 'currentColor',
            marginLeft: '2px',
            verticalAlign: 'text-bottom',
            animation: 'blink 0.7s step-end infinite',
          }}
        />
      )}
    </span>
  );
}
