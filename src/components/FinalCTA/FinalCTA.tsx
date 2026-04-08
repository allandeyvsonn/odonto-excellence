import { useRef, useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { Phone, CheckCircle2 } from 'lucide-react';
import { gsap } from '../../lib/gsap';
import { useScrollTimeline } from '../../hooks/useScrollTimeline';
import Typewriter from '../animations/Typewriter';
import styles from './FinalCTA.module.css';

const WhatsAppIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const trust = ['Avaliação 100% gratuita', 'Sem compromisso', '+2.000 pacientes atendidos'];

export default function FinalCTA() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const trustItemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);
  const [lineOneTrigger, setLineOneTrigger] = useState(false);
  const [lineTwoTrigger, setLineTwoTrigger] = useState(false);
  const [lineThreeTrigger, setLineThreeTrigger] = useState(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const handleFirstLineComplete = useCallback(() => {
    setLineTwoTrigger(true);
  }, []);

  const handleSecondLineComplete = useCallback(() => {
    setLineThreeTrigger(true);
  }, []);

  const handleThirdLineComplete = useCallback(() => {
    timelineRef.current?.resume();
  }, []);

  const sectionRef = useScrollTimeline((tl) => {
    timelineRef.current = tl;

    gsap.set(descRef.current, { y: 10 });
    gsap.set(trustItemRefs.current.filter(Boolean), { scale: 0 });
    gsap.set(cardRef.current, { scale: 0 });

    tl.to(titleRef.current, { opacity: 1, duration: 0.01 });
    tl.call(() => {
      setLineOneTrigger(true);
    });
    tl.addPause();
    tl.to(descRef.current, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, '+=0.15');

    trustItemRefs.current.filter(Boolean).forEach((item) => {
      tl.to(
        item,
        {
          opacity: 1,
          scale: 1,
          duration: 0.3,
          ease: 'back.out(1.7)',
        },
        '+=0.1',
      );
    });

    tl.to(
      cardRef.current,
      {
        opacity: 1,
        scale: 1,
        duration: 0.4,
        ease: 'back.out(1.7)',
      },
      '+=0.1',
    );
  });

  return (
    <section ref={sectionRef} className={styles.section} style={{ scrollSnapAlign: 'start' }}>
      <div className={styles.blob1} />
      <div className={styles.blob2} />

      <div className={styles.container}>
        <div className={styles.left}>
          <h2 ref={titleRef} className={`${styles.title} anim-hidden`}>
            <span className={styles.titleLine}>
              <Typewriter
                text="Pronto pra"
                speed={35}
                trigger={lineOneTrigger}
                onComplete={handleFirstLineComplete}
              />
            </span>
            <span className={styles.titleLine}>
              <Typewriter
                text="transformar"
                speed={35}
                trigger={lineTwoTrigger}
                onComplete={handleSecondLineComplete}
              />
            </span>
            <span className={styles.titleLine}>
              <em>
                <Typewriter
                  text="seu sorriso?"
                  speed={35}
                  trigger={lineThreeTrigger}
                  onComplete={handleThirdLineComplete}
                />
              </em>
            </span>
          </h2>
          <p ref={descRef} className={`${styles.description} anim-hidden`}>
            Agende sua avaliação gratuita e descubra como podemos criar o sorriso que você sempre
            sonhou com tecnologia de ponta e conforto total.
          </p>

          <ul className={styles.trustList}>
            {trust.map((item, i) => (
              <li
                key={item}
                ref={(el) => {
                  trustItemRefs.current[i] = el;
                }}
                className="anim-hidden"
              >
                <CheckCircle2 size={16} />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.right}>
          <div ref={cardRef} className={`${styles.card} anim-hidden`}>
            <p className={styles.cardLabel}>Fale com a gente agora</p>
            <motion.a
              href="https://wa.me/5511999999999"
              className={styles.whatsappBtn}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <WhatsAppIcon />
              Agendar pelo WhatsApp
            </motion.a>

            <div className={styles.divider}>
              <span>ou</span>
            </div>

            <motion.a
              href="tel:+551133334444"
              className={styles.phoneBtn}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Phone size={18} />
              Ligar para a Clínica
            </motion.a>

            <p className={styles.cardNote}>Respondemos em menos de 1 hora</p>
          </div>
        </div>
      </div>
    </section>
  );
}
