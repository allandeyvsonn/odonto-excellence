import { motion } from 'motion/react';
import styles from './TrustBar.module.css';

export default function TrustBar() {
  const partners = [
    'Invisalign Doctor',
    'Straumann Group',
    'Neodent',
    'CRO-SP Certificado',
    'SBOE Membro',
    'ITI Member',
  ];

  // Duplicate for infinite scroll effect
  const scrollItems = [...partners, ...partners, ...partners];

  return (
    <section className={styles.trustBar}>
      <div className={styles.container}>
        <div className={styles.scrollContainer}>
          <motion.div
            className={styles.scrollTrack}
            animate={{ x: ['0%', '-33.33%'] }}
            transition={{
              repeat: Infinity,
              ease: 'linear',
              duration: 20,
            }}
          >
            {scrollItems.map((partner, index) => (
              <div key={index} className={styles.partnerItem}>
                {partner}
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
