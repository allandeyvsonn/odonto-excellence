import { useEffect, useState } from 'react';
import { WHATSAPP } from '../../conteudo';
import WhatsApp from '../icones/WhatsApp';
import styles from './FloatingWhatsApp.module.css';

export default function FloatingWhatsApp() {
  const [livre, setLivre] = useState(false);

  // Na abertura e na chamada final já existe um botão grande para o WhatsApp.
  useEffect(() => {
    const naTela = new Set<Element>();
    const observador = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) naTela.add(e.target);
        else naTela.delete(e.target);
      }
      setLivre(naTela.size === 0);
    });
    document.querySelectorAll('[data-chamada]').forEach((el) => observador.observe(el));
    return () => observador.disconnect();
  }, []);

  return (
    <a
      href={WHATSAPP}
      className={styles.flutuante}
      data-livre={livre}
      inert={!livre}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
    >
      <WhatsApp tamanho={28} />
    </a>
  );
}
