import { useState, useEffect, useRef, type TouchEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { gsap } from '../../lib/gsap';
import { useScrollTimeline } from '../../hooks/useScrollTimeline';
import styles from './Testimonials.module.css';

export default function Testimonials() {
  const testimonials = [
    {
      id: 1,
      name: 'Mariana Silva',
      text: 'Fiz minhas lentes de contato e o resultado superou todas as expectativas. A equipe é super atenciosa e o ambiente é maravilhoso.',
      image:
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
      role: 'Paciente verificada',
    },
    {
      id: 2,
      name: 'Carlos Eduardo',
      text: 'O implante foi muito mais tranquilo do que eu imaginava. Zero dor e a recuperação foi super rápida. Recomendo de olhos fechados!',
      image:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
      role: 'Paciente verificado',
    },
    {
      id: 3,
      name: 'Ana Paula',
      text: 'Uso o alinhador invisível há 6 meses e já vejo muita diferença. O melhor é que ninguém percebe que estou usando aparelho.',
      image:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&q=80',
      role: 'Paciente verificada',
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [touchStartX, setTouchStartX] = useState(0);

  // Refs for animated elements
  const headerRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isHovered) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [isHovered, testimonials.length]);

  const handleNext = () => setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  const handlePrev = () =>
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) =>
    setTouchStartX(e.targetTouches[0].clientX);
  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? handleNext() : handlePrev();
  };

  const sectionRef = useScrollTimeline((tl) => {
    // Only set non-opacity properties (opacity handled by .anim-hidden CSS)
    gsap.set(headerRef.current, { scale: 0 });
    gsap.set(carouselRef.current, { y: 16 });

    // Step 1: Header — pop-up
    tl.to(headerRef.current, {
      opacity: 1,
      scale: 1,
      duration: 0.5,
      ease: 'back.out(1.7)',
    });

    // Step 2: Carousel — surgir
    tl.to(
      carouselRef.current,
      {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: 'power2.out',
      },
      '+=0.15',
    );

    // Step 3: Dots
    tl.to(
      dotsRef.current,
      {
        opacity: 1,
        duration: 0.3,
        ease: 'power2.out',
      },
      '+=0.05',
    );
  });

  return (
    <section
      id="depoimentos"
      ref={sectionRef}
      className={styles.testimonials}
      style={{ scrollSnapAlign: 'start' }}
    >
      <div className={styles.container}>
        {/* Header */}
        <div ref={headerRef} className={`${styles.header} anim-hidden`}>
          <div className={styles.badge}>
            <span className={styles.badgeDot} />
            <span>Depoimentos</span>
          </div>
          <h2 className={styles.title}>O que dizem nossos pacientes</h2>
        </div>

        {/* Carousel */}
        <div
          ref={carouselRef}
          className={`${styles.carouselContainer} anim-hidden`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button className={styles.navBtn} onClick={handlePrev} aria-label="Anterior">
            <ChevronLeft size={22} />
          </button>

          <div className={styles.carouselWrapper}>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -32 }}
                transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
                className={styles.testimonialCard}
              >
                <Quote size={32} className={styles.quoteIcon} />
                <p className={styles.text}>{testimonials[currentIndex].text}</p>
                <div className={styles.stars}>★★★★★</div>
                <div className={styles.author}>
                  <img
                    src={testimonials[currentIndex].image}
                    alt={testimonials[currentIndex].name}
                    className={styles.authorImage}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                  <div>
                    <h4 className={styles.authorName}>{testimonials[currentIndex].name}</h4>
                    <p className={styles.authorRole}>{testimonials[currentIndex].role}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <button className={styles.navBtn} onClick={handleNext} aria-label="Próximo">
            <ChevronRight size={22} />
          </button>
        </div>

        {/* Dots */}
        <div ref={dotsRef} className={`${styles.dots} anim-hidden`}>
          {testimonials.map((_, index) => (
            <button
              key={index}
              className={`${styles.dot} ${index === currentIndex ? styles.activeDot : ''}`}
              onClick={() => setCurrentIndex(index)}
              aria-label={`Ir para depoimento ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
