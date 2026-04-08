import { useEffect, useState, useRef, useCallback, type ReactNode } from 'react';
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
  }, [duration, end, startCounting]);

  return (
    <span>
      {count}
      {suffix}
    </span>
  );
};

const RatingValue = ({ end, startCounting }: { end: number; startCounting?: boolean }) => (
  <span className={styles.ratingValue}>
    <Counter end={end} suffix=".9" startCounting={startCounting} />
    <img src="/star.svg" alt="" className={styles.ratingStar} aria-hidden="true" />
  </span>
);

export default function About() {
  const titleLightRef = useRef<HTMLSpanElement>(null);
  const titleHighlightRef = useRef<HTMLSpanElement>(null);
  const titleBoldRef = useRef<HTMLSpanElement>(null);
  const textContentRef = useRef<HTMLDivElement>(null);
  const statsListRef = useRef<HTMLDivElement>(null);
  const [typewriterTrigger, setTypewriterTrigger] = useState(false);
  const [startCounting, setStartCounting] = useState(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const stats: Array<{
    value: number;
    suffix?: string;
    valueContent?: ReactNode;
    label: ReactNode;
    mobileBreak?: boolean;
  }> = [
    { value: 15, suffix: '+', label: 'Anos de experiência' },
    { value: 2000, suffix: '+', label: 'Pacientes atendidos' },
    {
      value: 5000,
      suffix: '+',
      label: (
        <>
          <span className={styles.mobileLabelLine}>Procedimentos</span>{' '}
          <span className={styles.mobileLabelLine}>realizados</span>
        </>
      ),
      mobileBreak: true,
    },
    {
      value: 4,
      valueContent: <RatingValue end={4} startCounting={startCounting} />,
      label: 'Avaliação no Google',
    },
  ];

  const handleTypewriterComplete = useCallback(() => {
    timelineRef.current?.resume();
  }, []);

  const sectionRef = useScrollTimeline((tl) => {
    timelineRef.current = tl;

    gsap.set(titleLightRef.current, { y: 20 });
    gsap.set(titleBoldRef.current, { clipPath: 'inset(0 100% 0 0)' });
    gsap.set(textContentRef.current, { y: 10 });
    gsap.set(statsListRef.current, { x: 20 });

    tl.to(titleLightRef.current, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
    tl.to(titleHighlightRef.current, { opacity: 1, duration: 0.01 }, '+=0.2');
    tl.call(() => setTypewriterTrigger(true));
    tl.addPause();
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
    tl.to(
      textContentRef.current,
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' },
      '+=0.15',
    );
    tl.to(statsListRef.current, { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' }, '+=0.1');
    tl.call(() => setStartCounting(true));
  });

  return (
    <section
      id="sobre"
      ref={sectionRef}
      className={styles.about}
      style={{ scrollSnapAlign: 'start' }}
    >
      <div className={styles.container}>
        <div className={styles.content}>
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

          <div ref={statsListRef} className={`${styles.statsList} anim-hidden`}>
            {stats.map((stat, index) => (
              <div key={index} className={styles.statItem}>
                <h3 className={styles.statValue}>
                  {stat.valueContent ?? (
                    <Counter end={stat.value} suffix={stat.suffix} startCounting={startCounting} />
                  )}
                </h3>
                <p
                  className={`${styles.statLabel} ${stat.mobileBreak ? styles.statLabelMobileBreak : ''}`}
                >
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
