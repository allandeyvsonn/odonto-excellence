import { useState, useRef, useEffect, type MouseEvent, type TouchEvent } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, ChevronsLeftRight } from 'lucide-react';
import styles from './BeforeAfter.module.css';

export default function BeforeAfter() {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  return (
    <section id="resultados" className={styles.beforeAfter}>
      <div className={styles.container}>
        {/* Header */}
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className={styles.badge}>
            <span className={styles.badgeDot} />
            <span>Resultados reais dos nossos pacientes</span>
          </div>
        </motion.div>

        {/* Slider */}
        <motion.div
          className={styles.sliderContainer}
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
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
        </motion.div>

        {/* Instruction */}
        <motion.div
          className={styles.instruction}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <ChevronsLeftRight size={14} className={styles.instructionIcon} />
          <span>Arraste para comparar antes e depois</span>
        </motion.div>
      </div>
    </section>
  );
}
