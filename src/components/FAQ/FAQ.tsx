import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';
import { gsap } from '../../lib/gsap';
import { useScrollTimeline } from '../../hooks/useScrollTimeline';
import Typewriter from '../animations/Typewriter';
import styles from './FAQ.module.css';

export default function FAQ() {
  const faqs = [
    {
      question: 'Dói colocar implante dentário?',
      answer:
        'Não. O procedimento é realizado com anestesia local e, se necessário, sedação consciente. O pós-operatório costuma ser muito tranquilo, com prescrição de medicamentos para garantir seu conforto.',
    },
    {
      question: 'Quanto tempo dura o tratamento com lentes de contato?',
      answer:
        'O tratamento completo geralmente leva de 2 a 3 sessões. Na primeira, fazemos o planejamento e moldagem. Nas seguintes, a prova e a cimentação definitiva das lentes.',
    },
    {
      question: 'Qualquer pessoa pode colocar implante?',
      answer:
        'A maioria das pessoas pode receber implantes, desde que tenham saúde gengival e óssea adequadas. Em casos de perda óssea, podemos realizar enxertos antes do implante.',
    },
    {
      question: 'As lentes de contato mancham com café ou vinho?',
      answer:
        'Não. As lentes de contato em porcelana são altamente resistentes a manchas e não sofrem alteração de cor com alimentos pigmentados, mantendo o brilho por muitos anos.',
    },
    {
      question: 'Quais as formas de pagamento aceitas?',
      answer:
        'Aceitamos cartões de crédito (parcelamento em até 12x), PIX, boleto bancário e oferecemos condições especiais para pagamentos à vista.',
    },
  ];

  const [openIndex, setOpenIndex] = useState<number | null>(0);

  // Refs for animated elements
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLSpanElement>(null);
  const faqItemRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Typewriter control
  const [typewriterTrigger, setTypewriterTrigger] = useState(false);
  const [typewriterDone, setTypewriterDone] = useState(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const handleTypewriterComplete = useCallback(() => {
    setTypewriterDone(true);
    timelineRef.current?.resume();
  }, []);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const sectionRef = useScrollTimeline(
    (tl) => {
      timelineRef.current = tl;

      // Only set non-opacity properties (opacity handled by .anim-hidden CSS)
      gsap.set(titleRef.current, { scale: 0.9 });
      gsap.set(faqItemRefs.current.filter(Boolean), { y: -15 });

      // Step 1: "Dúvidas Frequentes" — surgir
      tl.to(titleRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.4,
        ease: 'power2.out',
      });

      // Step 2: Subtitle — typewriter
      tl.to(subtitleRef.current, { opacity: 1, duration: 0.01 }, '+=0.15');
      tl.call(() => setTypewriterTrigger(true));
      tl.addPause();

      // Step 3+: FAQ items — reveal top-down with stagger
      faqItemRefs.current.filter(Boolean).forEach((item, i) => {
        tl.to(
          item,
          {
            opacity: 1,
            y: 0,
            duration: 0.25,
            ease: 'power2.out',
          },
          i === 0 ? '+=0.1' : '-=0.19',
        );
      });
    },
    () => {
      // Reduced motion
      setTypewriterTrigger(true);
      setTypewriterDone(true);
    },
  );

  return (
    <section id="faq" ref={sectionRef} className={styles.faq} style={{ scrollSnapAlign: 'start' }}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <h2 ref={titleRef} className={`${styles.title} anim-hidden`}>
            Dúvidas Frequentes
          </h2>
          <p className={styles.subtitle}>
            <span ref={subtitleRef} className="anim-hidden">
              <Typewriter
                text="Esclareça suas principais dúvidas sobre nossos tratamentos"
                speed={25}
                trigger={typewriterTrigger}
                onComplete={handleTypewriterComplete}
              />
            </span>
          </p>
        </div>

        {/* Accordion */}
        <div className={styles.accordion}>
          {faqs.map((faq, index) => (
            <div
              key={index}
              ref={(el) => {
                faqItemRefs.current[index] = el;
              }}
              className={`${styles.faqItem} anim-hidden`}
            >
              <button
                className={styles.questionBtn}
                onClick={() => toggleFAQ(index)}
                aria-expanded={openIndex === index}
              >
                <span className={styles.question}>{faq.question}</span>
                <motion.div
                  animate={{ rotate: openIndex === index ? 45 : 0 }}
                  transition={{ duration: 0.2 }}
                  className={styles.iconWrapper}
                >
                  <Plus size={20} />
                </motion.div>
              </button>

              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: 'easeInOut' }}
                    className={styles.answerWrapper}
                  >
                    <div className={styles.answer}>{faq.answer}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
