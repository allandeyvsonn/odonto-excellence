import { useState, useRef, useEffect, type MouseEvent, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeftRight } from 'lucide-react';
import { gsap } from '../../lib/gsap';
import { useScrollTimeline } from '../../hooks/useScrollTimeline';
import styles from './BeforeAfter.module.css';

export default function BeforeAfter() {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Refs for animated elements
  const badgeRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const instructionRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min((x / rect.width) * 100, 100));
    setSliderPosition(percent);
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  useEffect(() => {
    const handleMouseUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchend', handleMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, []);

  const sectionRef = useScrollTimeline((tl) => {
    // Only set non-opacity properties (opacity handled by .anim-hidden CSS)
    gsap.set(badgeRef.current, { scale: 0 });
    gsap.set(sliderRef.current, { scale: 0.95 });

    // Step 1: Badge — pop-up like WhatsApp float
    tl.to(badgeRef.current, {
      opacity: 1,
      scale: 1,
      duration: 0.5,
      ease: 'back.out(1.7)',
    });

    // Step 2: Slider card — "surgir"
    tl.to(
      sliderRef.current,
      {
        opacity: 1,
        scale: 1,
        duration: 0.5,
        ease: 'power2.out',
      },
      '+=0.15',
    );

    // Step 3: Instruction text
    tl.to(
      instructionRef.current,
      {
        opacity: 1,
        duration: 0.35,
        ease: 'power2.out',
      },
      '+=0.1',
    );
  });

  return (
    <section
      id="resultados"
      ref={sectionRef}
      className={styles.beforeAfter}
      style={{ scrollSnapAlign: 'start' }}
    >
      <div className={styles.container}>
        {/* Header */}
        <div ref={badgeRef} className={`${styles.header} anim-hidden`}>
          <div className={styles.badge}>
            <span className={styles.badgeDot} />
            <span>Resultados reais dos nossos pacientes</span>
          </div>
        </div>

        {/* Slider */}
        <div
          ref={(el) => {
            sliderRef.current = el;
            containerRef.current = el;
          }}
          className={`${styles.sliderContainer} anim-hidden`}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
        >
          {/* After Image (Background) */}
          <div className={styles.imageWrapper}>
            <img
              src="/depois.png"
              alt="Depois do tratamento"
              className={styles.image}
              loading="lazy"
            />
            <div className={styles.labelAfter}>Depois</div>
          </div>

          {/* Before Image (Foreground, clipped) */}
          <div
            className={styles.imageWrapperBefore}
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
            <img
              src="/antes.png"
              alt="Antes do tratamento"
              className={styles.image}
              loading="lazy"
            />
            <div className={styles.labelBefore}>Antes</div>
          </div>

          {/* Slider Handle */}
          <div
            className={styles.sliderHandle}
            style={{ left: `${sliderPosition}%` }}
            onMouseDown={() => setIsDragging(true)}
            onTouchStart={() => setIsDragging(true)}
          >
            <div className={styles.sliderButton}>
              <ChevronLeft size={16} />
              <ChevronRight size={16} />
            </div>
          </div>
        </div>

        {/* Instruction */}
        <div ref={instructionRef} className={`${styles.instruction} anim-hidden`}>
          <ChevronsLeftRight size={14} className={styles.instructionIcon} />
          <span>Arraste para comparar antes e depois</span>
        </div>
      </div>
    </section>
  );
}
