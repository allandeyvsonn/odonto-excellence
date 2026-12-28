import { useState } from 'react';
import { Star } from 'lucide-react';
import styles from './Testimonials.module.css';

const DEPOIMENTOS = [
  {
    nome: 'Mariana Silva',
    papel: 'Paciente verificada',
    texto:
      'Fiz minhas lentes de contato e o resultado superou todas as expectativas. A equipe é super atenciosa e o ambiente é maravilhoso.',
    imagem: '/pessoas/mariana.webp',
  },
  {
    nome: 'Carlos Eduardo',
    papel: 'Paciente verificado',
    texto:
      'O implante foi muito mais tranquilo do que eu imaginava. Zero dor e a recuperação foi super rápida. Recomendo de olhos fechados!',
    imagem: '/pessoas/carlos.webp',
  },
  {
    nome: 'Ana Paula',
    papel: 'Paciente verificada',
    texto:
      'Uso o alinhador invisível há 6 meses e já vejo muita diferença. O melhor é que ninguém percebe que estou usando aparelho.',
    imagem: '/pessoas/ana.webp',
  },
];

export default function Testimonials() {
  const [atual, setAtual] = useState(0);

  return (
    <section id="depoimentos" data-tinta="clara" className={`${styles.secao} grao`}>
      <img
        className={styles.fundo}
        src="/ambiente/lentes.webp"
        srcSet="/ambiente/lentes-celular.webp 1000w, /ambiente/lentes.webp 2000w"
        sizes="100vw"
        alt=""
        width="2000"
        height="1250"
        loading="lazy"
      />
      <h2 className={styles.titulo}>
        O que dizem <em>nossos pacientes</em>
      </h2>

      <p className={styles.estrelas}>
        <span className="so-leitor">Nota 5 de 5</span>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={22} aria-hidden="true" />
        ))}
      </p>

      {/* As três citações dividem a mesma célula: a altura não pula ao trocar. */}
      <div className={styles.citacoes} aria-live="polite">
        {DEPOIMENTOS.map((d, i) => (
          <blockquote key={d.nome} data-ativo={i === atual} aria-hidden={i !== atual}>
            {d.texto}
          </blockquote>
        ))}
      </div>

      <div className={styles.pessoas} role="group" aria-label="Escolher depoimento">
        {DEPOIMENTOS.map((d, i) => (
          <button
            key={d.nome}
            type="button"
            aria-pressed={i === atual}
            onClick={() => setAtual(i)}
            className={styles.pessoa}
          >
            <img src={d.imagem} alt="" width="120" height="120" loading="lazy" />
            <span>
              <strong>{d.nome}</strong>
              {d.papel}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
