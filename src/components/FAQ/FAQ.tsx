import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';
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

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className={styles.faq}>
      <div className={styles.container}>
        {/* Header */}
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className={styles.title}>Dúvidas Frequentes</h2>
          <p className={styles.subtitle}>
            Esclareça suas principais dúvidas sobre nossos tratamentos
          </p>
        </motion.div>

        {/* Accordion */}
        <div className={styles.accordion}>
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              className={styles.faqItem}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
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
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
