import { Check, Phone } from 'lucide-react';
import { TELEFONE, WHATSAPP } from '../../conteudo';
import WhatsApp from '../icones/WhatsApp';
import styles from './FinalCTA.module.css';

const GARANTIAS = ['Avaliação 100% gratuita', 'Sem compromisso', '+2.000 pacientes atendidos'];

export default function FinalCTA() {
  return (
    <section data-chamada data-tinta="clara" className={styles.secao}>
      <h2 className={styles.titulo}>
        <span>Pronto pra transformar</span> <em>seu sorriso?</em>
      </h2>

      <div className={styles.palco} data-lugar="final" aria-hidden="true">
        <picture className={styles.reserva}>
          <source media="(max-width: 859px)" srcSet="/quadros/final-celular.webp" />
          <img src="/quadros/final.webp" alt="" width="1600" height="1000" loading="lazy" />
        </picture>
      </div>

      <div className={styles.texto}>
        <p>
          Agende sua avaliação gratuita e descubra como podemos criar o sorriso que você sempre
          sonhou com tecnologia de ponta e conforto total.
        </p>
        <ul>
          {GARANTIAS.map((g) => (
            <li key={g}>
              <Check size={20} strokeWidth={2.6} aria-hidden="true" />
              {g}
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.contato}>
        <a href={WHATSAPP} className={`botao ${styles.whatsapp}`}>
          <WhatsApp />
          Agendar pelo WhatsApp
        </a>
        <a href={TELEFONE} className={`botao contorno`}>
          <Phone size={20} aria-hidden="true" />
          Ligar para a clínica
        </a>
        <p>Respondemos em menos de 1 hora</p>
      </div>
    </section>
  );
}
