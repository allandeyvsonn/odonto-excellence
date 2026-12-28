import { useState } from 'react';
import { Plus } from 'lucide-react';
import styles from './FAQ.module.css';

const DUVIDAS = [
  {
    pergunta: 'Dói colocar implante dentário?',
    resposta:
      'Não. O procedimento é realizado com anestesia local e, se necessário, sedação consciente. O pós-operatório costuma ser muito tranquilo, com prescrição de medicamentos para garantir seu conforto.',
  },
  {
    pergunta: 'Quanto tempo dura o tratamento com lentes de contato?',
    resposta:
      'O tratamento completo geralmente leva de 2 a 3 sessões. Na primeira, fazemos o planejamento e moldagem. Nas seguintes, a prova e a cimentação definitiva das lentes.',
  },
  {
    pergunta: 'Qualquer pessoa pode colocar implante?',
    resposta:
      'A maioria das pessoas pode receber implantes, desde que tenham saúde gengival e óssea adequadas. Em casos de perda óssea, podemos realizar enxertos antes do implante.',
  },
  {
    pergunta: 'As lentes de contato mancham com café ou vinho?',
    resposta:
      'Não. As lentes de contato em porcelana são altamente resistentes a manchas e não sofrem alteração de cor com alimentos pigmentados, mantendo o brilho por muitos anos.',
  },
  {
    pergunta: 'Quais as formas de pagamento aceitas?',
    resposta:
      'Aceitamos cartões de crédito (parcelamento em até 12x), PIX, boleto bancário e oferecemos condições especiais para pagamentos à vista.',
  },
];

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
