import { useState } from 'react';
import { Plus } from 'lucide-react';
import { DUVIDAS } from '../../conteudo';
import styles from './FAQ.module.css';

export default function FAQ() {
  const [aberta, setAberta] = useState<number | null>(0);

  return (
    <section id="faq" data-tinta="escura" className={styles.secao}>
      <div className={styles.cabeca}>
        <h2 className={styles.titulo}>
          Dúvidas <em>frequentes</em>
        </h2>
        <p>Esclareça suas principais dúvidas sobre nossos tratamentos</p>
      </div>

      <div className={styles.lista}>
        {DUVIDAS.map((d, i) => (
          <div key={d.pergunta} className={styles.item} data-aberta={aberta === i}>
            <h3>
              <button
                type="button"
                id={`duvida-${i}`}
                aria-expanded={aberta === i}
                aria-controls={`resposta-${i}`}
                onClick={() => setAberta(aberta === i ? null : i)}
              >
                {d.pergunta}
                <Plus size={24} aria-hidden="true" />
              </button>
            </h3>
            <div
              id={`resposta-${i}`}
              role="region"
              aria-labelledby={`duvida-${i}`}
              inert={aberta !== i}
              className={styles.resposta}
            >
              <p>{d.resposta}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
