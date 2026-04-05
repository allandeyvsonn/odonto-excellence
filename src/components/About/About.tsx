import { useEffect, useState } from 'react';
import { motion, useInView } from 'motion/react';
import { useRef } from 'react';
import styles from './About.module.css';

const Counter = ({
  end,
  suffix = '',
  duration = 2,
}: {
  end: number;
  suffix?: string;
  duration?: number;
}) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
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
    }
  }, [isInView, end, duration]);

  return (
    <span ref={ref}>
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

  return (
    <section id="sobre" className={styles.about}>
      <div className={styles.container}>
        <div className={styles.content}>
          {/* Text Column */}
          <motion.div
            className={styles.textContent}
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <h2 className={styles.titleWrapper}>
              <span className={styles.titleLight}>Excelência em cada</span>
              <span className={styles.titleHighlight}>detalhe</span>
              <span className={styles.titleBold}>do seu sorriso</span>
            </h2>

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
          </motion.div>

          {/* Stats Column */}
          <motion.div
            className={styles.statsList}
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.15 }}
          >
            {stats.map((stat, index) => (
              <div key={index} className={styles.statItem}>
                <h3 className={styles.statValue}>
                  <Counter end={stat.value} suffix={stat.suffix} />
                </h3>
                <p className={styles.statLabel}>{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
