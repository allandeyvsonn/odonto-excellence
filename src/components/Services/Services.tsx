import { useRef, useState, useCallback } from 'react';
import { Sparkles, Smile, ShieldCheck, Stethoscope } from 'lucide-react';
import { gsap } from '../../lib/gsap';
import { useScrollTimeline } from '../../hooks/useScrollTimeline';
import Typewriter from '../animations/Typewriter';
import styles from './Services.module.css';

export default function Services() {
  const services = [
    {
      id: 1,
      title: 'Implantes DentÃ¡rios',
      description:
        'Recupere sua funÃ§Ã£o mastigatÃ³ria e estÃ©tica com implantes de titÃ¢nio de alta precisÃ£o e durabilidade.',
      icon: <ShieldCheck size={24} />,
    },
    {
      id: 2,
      title: 'Lentes de Contato',
      description:
        'Facetas ultrafinas de porcelana para corrigir cor, formato e alinhamento em poucas sessÃµes.',
      icon: <Sparkles size={24} />,
    },
    {
      id: 3,
      title: 'Clareamento a Laser',
      description:
        'Dentes mais brancos e brilhantes com tecnologia segura que nÃ£o causa sensibilidade.',
      icon: <Smile size={24} />,
    },
    {
      id: 4,
      title: 'Ortodontia InvisÃ­vel',
      description:
        'Alinhadores transparentes sob medida para um tratamento discreto, rÃ¡pido e confortÃ¡vel.',
      icon: <Stethoscope size={24} />,
    },
  ];

  const titleLightRef = useRef<HTMLSpanElement>(null);
  const titleHighlightRef = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [typewriterTrigger, setTypewriterTrigger] = useState(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const handleTypewriterComplete = useCallback(() => {
    timelineRef.current?.resume();
  }, []);

  const sectionRef = useScrollTimeline((tl) => {
    timelineRef.current = tl;

    gsap.set(titleLightRef.current, { y: 30 });
    gsap.set(subtitleRef.current, { y: 10 });
    gsap.set(cardRefs.current.filter(Boolean), { x: -20 });

    tl.to(titleLightRef.current, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    tl.to(titleHighlightRef.current, { opacity: 1, duration: 0.01 }, '+=0.2');
    tl.call(() => setTypewriterTrigger(true));
    tl.addPause();
    tl.to(subtitleRef.current, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, '+=0.15');

    cardRefs.current.filter(Boolean).forEach((card, i) => {
      tl.to(
        card,
        { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out' },
        i === 0 ? '+=0.15' : '-=0.2',
      );
    });
  });

  return (
    <section
      id="servicos"
      ref={sectionRef}
      className={styles.services}
      style={{ scrollSnapAlign: 'start' }}
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.titleWrapper}>
            <span ref={titleLightRef} className={`${styles.titleLight} anim-hidden`}>
              Tratamentos de
            </span>
            <span ref={titleHighlightRef} className={`${styles.titleHighlight} anim-hidden`}>
              <Typewriter
                text="ExcelÃªncia"
                speed={45}
                trigger={typewriterTrigger}
                onComplete={handleTypewriterComplete}
              />
            </span>
          </h2>

          <p ref={subtitleRef} className={`${styles.subtitle} anim-hidden`}>
            Oferecemos as soluÃ§Ãµes mais modernas da odontologia estÃ©tica e reabilitadora para
            transformar o seu sorriso.
          </p>
        </div>

        <div className={styles.grid}>
          {services.map((service, index) => (
            <div
              key={service.id}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              className={`${styles.card} anim-hidden`}
            >
              <div className={styles.iconWrapper}>{service.icon}</div>
              <h3 className={styles.cardTitle}>{service.title}</h3>
              <p className={styles.cardDescription}>{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
