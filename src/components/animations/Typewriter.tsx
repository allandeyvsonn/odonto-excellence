import { useState, useEffect, useCallback } from 'react';

interface TypewriterProps {
  text: string;
  speed?: number;
  trigger: boolean;
  onComplete?: () => void;
  className?: string;
}

export default function Typewriter({
  text,
  speed = 45,
  trigger,
  onComplete,
  className,
}: TypewriterProps) {
  const [displayedCount, setDisplayedCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleComplete = useCallback(() => {
    if (completed) return;
    setCompleted(true);
    onComplete?.();
  }, [completed, onComplete]);

  useEffect(() => {
    if (!trigger) {
      setDisplayedCount(0);
      setCompleted(false);
      return;
    }

    setDisplayedCount(0);
    setCompleted(false);
  }, [text, trigger]);

  useEffect(() => {
    if (!trigger) return;

    if (displayedCount >= text.length) {
      handleComplete();
      return;
    }

    const timer = window.setTimeout(() => {
      setDisplayedCount((prev) => prev + 1);
    }, speed);

    return () => window.clearTimeout(timer);
  }, [displayedCount, handleComplete, speed, text.length, trigger]);

  if (!trigger) {
    return <span className={className} />;
  }

  return (
    <span className={className}>
      {text.slice(0, displayedCount)}
      {!completed && (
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
