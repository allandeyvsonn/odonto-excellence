import { useRef, useState, useCallback, useEffect } from 'react';
import type { MouseEvent } from 'react';
import { motion } from 'motion/react';
import { gsap } from '../../lib/gsap';
import { useAppReady } from '../../App';
import Typewriter from '../animations/Typewriter';
import styles from './Hero.module.css';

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
  const appReady = useAppReady();

  // Refs for GSAP-animated elements
  const line1Ref = useRef<HTMLSpanElement>(null);
  const sorrisoRef = useRef<HTMLSpanElement>(null);
  const line3Ref = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  // Typewriter control
  const [typewriterTrigger, setTypewriterTrigger] = useState(false);
  const [typewriterDone, setTypewriterDone] = useState(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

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

  const handleTypewriterComplete = useCallback(() => {
    setTypewriterDone(true);
    if (timelineRef.current) {
      timelineRef.current.resume();
    }
  }, []);

  useEffect(() => {
    if (!appReady) return;
    const section = sectionRef.current;
    const els = [
      line1Ref.current,
      sorrisoRef.current,
      line3Ref.current,
      subtitleRef.current,
      actionsRef.current,
    ];
    if (!section || els.some((el) => !el)) return;

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) {
      setTypewriterTrigger(true);
      setTypewriterDone(true);
      return;
    }

    const ctx = gsap.context(() => {
      // Elements start hidden via CSS .anim-hidden (opacity:0).
      // We only need gsap.set for non-opacity properties (y offset).
      gsap.set([line1Ref.current, sorrisoRef.current], { y: 30 });
      gsap.set([subtitleRef.current, actionsRef.current], { y: 12 });

      const tl = gsap.timeline({ delay: 0.3 });
      timelineRef.current = tl;

      // Step 1: "Seu novo"
      tl.to(line1Ref.current, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' });

      // Step 2: "sorriso"
      tl.to(sorrisoRef.current, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, '+=0.2');

      // Step 3: "começa aqui" — show then typewriter
      tl.to(line3Ref.current, { opacity: 1, duration: 0.01 }, '+=0.15');
      tl.call(() => setTypewriterTrigger(true));
      tl.addPause();

      // Step 4: Subtitle
      tl.to(subtitleRef.current, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '+=0.2');

      // Step 5: Buttons
      tl.to(actionsRef.current, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '+=0.15');
    }, section);

    return () => {
      timelineRef.current = null;
      setTypewriterTrigger(false);
      setTypewriterDone(false);
      ctx.revert();
    };
  }, [appReady]);

  return (
    <section
      ref={sectionRef}
      className={styles.hero}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ scrollSnapAlign: 'start' }}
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
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.3 }}
        >
          <span className={styles.badgeDot} />
          <span>+ 2.000 pacientes atendidos</span>
        </motion.div>

        {/* Headline */}
        <h1 className={styles.title}>
          <span ref={line1Ref} className={`${styles.lineLight} anim-hidden`}>
            Seu{'\u00a0'}novo
          </span>

          <span ref={sorrisoRef} className={`${styles.word} ${styles.wordHighlight} anim-hidden`}>
            sorriso
          </span>

          <span ref={line3Ref} className={`${styles.lineBold} anim-hidden`}>
            <Typewriter
              text="começa aqui"
              speed={45}
              trigger={typewriterTrigger}
              onComplete={handleTypewriterComplete}
            />
          </span>
        </h1>

        {/* Subtitle */}
        <p ref={subtitleRef} className={`${styles.subtitle} anim-hidden`}>
          Especialistas em implantes dentários e lentes de contato com tecnologia de ponta para
          transformar sua autoestima.
        </p>

        {/* Buttons */}
        <div ref={actionsRef} className={`${styles.actions} anim-hidden`}>
          <a href="https://wa.me/5511999999999" className={styles.primaryBtn}>
            Agendar avaliação
          </a>
          <a href="#servicos" className={styles.secondaryBtn}>
            Ver tratamentos
          </a>
        </div>
      </div>

      {/* ── Brand Bar ── */}
      <motion.div
        className={styles.brandBar}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94], delay: 1.1 }}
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
