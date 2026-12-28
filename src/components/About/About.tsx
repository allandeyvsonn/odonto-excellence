import { WHATSAPP } from '../../conteudo';
import styles from './About.module.css';

const NUMEROS = [
  { valor: '15+', rotulo: 'anos de experiência' },
  { valor: '2.000+', rotulo: 'pacientes atendidos' },
  { valor: '5.000+', rotulo: 'procedimentos realizados' },
  { valor: '4,9', rotulo: 'de avaliação no Google' },
];

export default function About() {
  return (
    <section id="sobre" data-tinta="escura" className={styles.secao}>
      <div className={styles.sala} aria-hidden="true">
        <img
          src="/ambiente/sobre.webp"
          srcSet="/ambiente/sobre-celular.webp 1000w, /ambiente/sobre.webp 2000w"
          sizes="100vw"
          alt=""
          width="2000"
          height="1250"
          loading="lazy"
        />
      </div>

      <h2 className={styles.titulo}>
        Excelência em cada <em>detalhe</em> <strong>do seu sorriso</strong>
      </h2>

      <div className={styles.texto}>
        <p>
          A Odonto Excellence nasceu com o propósito de transformar vidas através do sorriso. Nossa
          clínica une tecnologia de ponta, ambiente acolhedor e uma equipe de especialistas
          altamente qualificados.
        </p>
        <p>
          Acreditamos que cada paciente é único, por isso oferecemos um atendimento personalizado
          desde a primeira consulta até o acompanhamento pós-tratamento.
        </p>
        <a href={WHATSAPP} className="botao">
          Agendar avaliação
        </a>
      </div>

      <dl className={styles.numeros}>
        {NUMEROS.map((n) => (
          <div key={n.rotulo}>
            <dt>{n.rotulo}</dt>
            <dd>{n.valor}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
