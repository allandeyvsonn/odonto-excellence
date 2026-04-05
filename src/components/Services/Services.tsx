import { motion } from 'motion/react';
import { Sparkles, Smile, ShieldCheck, Stethoscope } from 'lucide-react';
import styles from './Services.module.css';

export default function Services() {
  const services = [
    {
      id: 1,
      title: 'Implantes Dentários',
      description:
        'Recupere sua função mastigatória e estética com implantes de titânio de alta precisão e durabilidade.',
      icon: <ShieldCheck size={24} />,
    },
    {
      id: 2,
      title: 'Lentes de Contato',
      description:
        'Facetas ultrafinas de porcelana para corrigir cor, formato e alinhamento em poucas sessões.',
      icon: <Sparkles size={24} />,
    },
    {
      id: 3,
      title: 'Clareamento a Laser',
      description:
        'Dentes mais brancos e brilhantes com tecnologia segura que não causa sensibilidade.',
      icon: <Smile size={24} />,
    },
    {
      id: 4,
      title: 'Ortodontia Invisível',
      description:
        'Alinhadores transparentes sob medida para um tratamento discreto, rápido e confortável.',
      icon: <Stethoscope size={24} />,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] },
    },
  };

  return (
    <section id="servicos" className={styles.services}>
      <div className={styles.container}>
        {/* Header */}
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <h2 className={styles.titleWrapper}>
            <span className={styles.titleLight}>Tratamentos de</span>
            <span className={styles.titleHighlight}>Excelência</span>
          </h2>

          <p className={styles.subtitle}>
            Oferecemos as soluções mais modernas da odontologia estética e reabilitadora para
            transformar o seu sorriso.
          </p>
        </motion.div>

        {/* Grid */}
        <motion.div
          className={styles.grid}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
        >
          {services.map((service) => (
            <motion.div key={service.id} className={styles.card} variants={cardVariants}>
              <div className={styles.iconWrapper}>{service.icon}</div>
              <h3 className={styles.cardTitle}>{service.title}</h3>
              <p className={styles.cardDescription}>{service.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
