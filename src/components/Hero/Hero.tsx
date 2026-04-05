import { useRef, useState, useCallback } from 'react';
import type { MouseEvent } from 'react';
import { motion } from 'motion/react';
import styles from './Hero.module.css';

const EASE_OUT = [0.25, 0.46, 0.45, 0.94] as const;

const wordVariant = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: EASE_OUT,
      delay: 0.15 + i * 0.1,
    },
  }),
};

const BRAND_PARTNERS = [
  'Implantodontia',
  'Ortodontia',
  'Periodontia',
  'Endodontia',
  'Estética Dental',
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x: x * 4, y: y * 3 });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setParallax({ x: 0, y: 0 });
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.hero}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* ── Image Column ── */}
      <div className={styles.imageColumn}>
        <motion.div
          className={styles.imageEntranceWrapper}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.19, 1, 0.22, 1] }}
        >
          <div
            className={styles.parallaxLayer}
            style={{
              transform: `translate(${parallax.x}px, ${parallax.y}px)`,
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80"
              alt="Paciente sorrindo no consultório OdontoExcellence"
              className={styles.heroImage}
              referrerPolicy="no-referrer"
            />
          </div>
        </motion.div>
        <div className={styles.imageOverlay} />
      </div>

      {/* ── Text Content ── */}
      <div className={styles.content}>
        {/* Badge */}
        <motion.div
          className={styles.badge}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.3 }}
        >
          <span className={styles.badgeDot} />
          <span>+ 2.000 pacientes atendidos</span>
        </motion.div>

        {/* Headline */}
        <h1 className={styles.title}>
          {/* Line 1 — thin */}
          <span className={styles.lineLight}>
            {['Seu', '\u00a0', 'novo'].map((word, i) => (
              <motion.span
                key={i}
                className={styles.word}
                custom={i}
                variants={wordVariant}
                initial="hidden"
                animate="visible"
              >
                {word}
              </motion.span>
            ))}
          </span>

          {/* Line 2 — italic teal display */}
          <motion.span
            className={`${styles.word} ${styles.wordHighlight}`}
            custom={3}
            variants={wordVariant}
            initial="hidden"
            animate="visible"
          >
            sorriso
          </motion.span>

          {/* Line 3 — ultra-bold */}
          <span className={styles.lineBold}>
            {['começa', '\u00a0', 'aqui'].map((word, i) => (
              <motion.span
                key={i}
                className={styles.word}
                custom={4 + i}
                variants={wordVariant}
                initial="hidden"
                animate="visible"
              >
                {word}
              </motion.span>
            ))}
          </span>
        </h1>

        {/* Subtitle */}
        <motion.p
          className={styles.subtitle}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.68 }}
        >
          Especialistas em implantes dentários e lentes de contato com tecnologia de ponta para
          transformar sua autoestima.
        </motion.p>

        {/* Buttons */}
        <motion.div
          className={styles.actions}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.85 }}
        >
          <a href="https://wa.me/5511999999999" className={styles.primaryBtn}>
            Agendar avaliação
          </a>
          <a href="#servicos" className={styles.secondaryBtn}>
            Ver tratamentos
          </a>
        </motion.div>
      </div>

      {/* ── Brand Bar ── */}
      <motion.div
        className={styles.brandBar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: EASE_OUT, delay: 1.1 }}
      >
        <div className={styles.brandScroll}>
          <motion.div
            className={styles.brandTrack}
            animate={{ x: ['0%', '-33.33%'] }}
            transition={{ repeat: Infinity, ease: 'linear', duration: 18 }}
          >
            {[...BRAND_PARTNERS, ...BRAND_PARTNERS, ...BRAND_PARTNERS].map((brand, i) => (
              <div key={i} className={styles.brandItem}>
                {i % BRAND_PARTNERS.length !== 0 && <span className={styles.brandSep} />}
                <span className={styles.brandName}>{brand}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
