import { useEffect, useState, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { gsap } from '../../lib/gsap';
import { useScrollTimeline } from '../../hooks/useScrollTimeline';
import Typewriter from '../animations/Typewriter';
import styles from './About.module.css';

const Counter = ({
  end,
  suffix = '',
  duration = 2,
  startCounting = false,
}: {
  end: number;
  suffix?: string;
  duration?: number;
  startCounting?: boolean;
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!startCounting) return;

    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / (duration * 1000), 1);

      const easeOutQuart = 1 - Math.pow(1 - percentage, 4);
      setCount(Math.floor(end * easeOutQuart));

      if (percentage < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [startCounting, end, duration]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
};

export default function About() {
  const stats = [
    { value: 15, suffix: '+', label: 'Anos de experiência' },
    { value: 2000, suffix: '+', label: 'Pacientes atendidos' },
    { value: 5000, suffix: '+', label: 'Procedimentos realizados' },
    { value: 4, suffix: '.9 ⭐', label: 'Avaliação no Google' },
  ];

  // Refs for animated elements
  const titleLightRef = useRef<HTMLSpanElement>(null);
  const titleHighlightRef = useRef<HTMLSpanElement>(null);
  const titleBoldRef = useRef<HTMLSpanElement>(null);
  const textContentRef = useRef<HTMLDivElement>(null);
  const statsListRef = useRef<HTMLDivElement>(null);

  // Animation state
  const [typewriterTrigger, setTypewriterTrigger] = useState(false);
  const [typewriterDone, setTypewriterDone] = useState(false);
  const [startCounting, setStartCounting] = useState(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const handleTypewriterComplete = useCallback(() => {
    setTypewriterDone(true);
    timelineRef.current?.resume();
  }, []);

  const sectionRef = useScrollTimeline(
    (tl) => {
      timelineRef.current = tl;

      // Only set non-opacity properties (opacity handled by .anim-hidden CSS)
      gsap.set(titleLightRef.current, { y: 20 });
      gsap.set(titleBoldRef.current, { clipPath: 'inset(0 100% 0 0)' });
      gsap.set(textContentRef.current, { y: 10 });
      gsap.set(statsListRef.current, { x: 20 });

      // Step 1: "Excelência em cada" — surgindo
      tl.to(titleLightRef.current, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });

      // Step 2: "detalhe" — typewriter
      tl.to(titleHighlightRef.current, { opacity: 1, duration: 0.01 }, '+=0.2');
      tl.call(() => setTypewriterTrigger(true));
      tl.addPause();

      // Step 3: "do seu sorriso" — reveal left to right
      tl.to(
        titleBoldRef.current,
        {
          opacity: 1,
          clipPath: 'inset(0 0% 0 0)',
          duration: 0.5,
          ease: 'power2.inOut',
        },
        '+=0.2',
      );

      // Step 4: Description text + button
      tl.to(
        textContentRef.current,
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' },
        '+=0.15',
      );

      // Step 5: Stats — fade in + start counters
      tl.to(statsListRef.current, { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' }, '+=0.1');
      tl.call(() => setStartCounting(true));
    },
    () => {
      // Reduced motion
      setTypewriterTrigger(true);
      setTypewriterDone(true);
      setStartCounting(true);
    },
  );

  return (
    <section
      id="sobre"
      ref={sectionRef}
      className={styles.about}
      style={{ scrollSnapAlign: 'start' }}
    >
      <div className={styles.container}>
        <div className={styles.content}>
          {/* Text Column */}
          <div>
            <h2 className={styles.titleWrapper}>
              <span ref={titleLightRef} className={`${styles.titleLight} anim-hidden`}>
                Excelência em cada
              </span>
              <span ref={titleHighlightRef} className={`${styles.titleHighlight} anim-hidden`}>
                <Typewriter
                  text="detalhe"
                  speed={45}
                  trigger={typewriterTrigger}
                  onComplete={handleTypewriterComplete}
                />
              </span>
              <span ref={titleBoldRef} className={`${styles.titleBold} anim-hidden`}>
                do seu sorriso
              </span>
            </h2>

            <div ref={textContentRef} className="anim-hidden">
              <p className={styles.description}>
                A Odonto Excellence nasceu com o propósito de transformar vidas através do sorriso.
                Nossa clínica une tecnologia de ponta, ambiente acolhedor e uma equipe de
                especialistas altamente qualificados.
              </p>
              <p className={styles.description}>
                Acreditamos que cada paciente é único, por isso oferecemos um atendimento
                personalizado desde a primeira consulta até o acompanhamento pós-tratamento.
              </p>

              <motion.a
                href="https://wa.me/5511999999999"
                className={styles.btn}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                Agendar Avaliação
              </motion.a>
            </div>
          </div>

          {/* Stats Column */}
          <div ref={statsListRef} className={`${styles.statsList} anim-hidden`}>
            {stats.map((stat, index) => (
              <div key={index} className={styles.statItem}>
                <h3 className={styles.statValue}>
                  <Counter end={stat.value} suffix={stat.suffix} startCounting={startCounting} />
                </h3>
                <p className={styles.statLabel}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
