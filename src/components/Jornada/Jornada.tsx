import { WHATSAPP } from '../../conteudo';
import styles from './Jornada.module.css';

const TRATAMENTOS = [
  {
    id: 'implantes',
    cor: 'cobalto',
    lado: 'esquerda',
    titulo: 'Implantes dentários',
    texto:
      'Recupere sua função mastigatória e estética com implantes de titânio de alta precisão e durabilidade.',
    acao: 'Conversar sobre implantes',
  },
  {
    id: 'lentes',
    cor: 'vinho',
    lado: 'esquerda',
    titulo: 'Lentes de contato',
    texto:
      'Facetas ultrafinas de porcelana para corrigir cor, formato e alinhamento em poucas sessões.',
    acao: 'Conversar sobre lentes',
  },
  {
    id: 'clareamento',
    cor: 'gesso',
    lado: 'direita',
    titulo: 'Clareamento a laser',
    texto: 'Dentes mais brancos e brilhantes com tecnologia segura que não causa sensibilidade.',
    acao: 'Conversar sobre clareamento',
  },
  {
    id: 'ortodontia',
    cor: 'jade',
    lado: 'centro',
    titulo: 'Ortodontia invisível',
    texto:
      'Alinhadores transparentes sob medida para um tratamento discreto, rápido e confortável.',
    acao: 'Conversar sobre alinhadores',
  },
] as const;

const PARTES = [
  { peca: 'coroa', nome: 'Coroa', papel: 'a parte que aparece' },
  { peca: 'pilar', nome: 'Pilar', papel: 'une a coroa ao implante' },
  { peca: 'parafuso', nome: 'Implante', papel: 'faz o papel da raiz' },
];

const ESCALA = ['#cfa866', '#dcbc83', '#e6cd9f', '#eedcba', '#f5ebd6', '#fdfaf3'];

const conversa = (tema: string) =>
  `${WHATSAPP}?text=${encodeURIComponent(`Olá! Gostaria de saber mais sobre ${tema.toLowerCase()}.`)}`;

/**
 * Abertura e tratamentos numa sequência só: o objeto 3D fica parado no palco e
 * cada bloco de cor que sobe muda o que acontece com ele.
 */
export default function Jornada() {
  return (
    <div className={styles.jornada}>
      <section
        data-capitulo
        data-chamada
        data-tinta="escura"
        className={`${styles.capitulo} ${styles.rosa}`}
      >
        <div className={`${styles.cena} ${styles.abertura}`}>
          <h1 className={styles.manchete}>
            <span>Seu novo sorriso</span> <span>começa aqui</span>
          </h1>
          <img
            className={styles.reserva}
            src="/modelos/abertura.webp"
            alt=""
            width="900"
            height="900"
            fetchPriority="high"
          />
          <div className={styles.chamada}>
            <p>
              Especialistas em implantes dentários e lentes de contato com tecnologia de ponta para
              transformar sua autoestima.
            </p>
            <div className={styles.acoes}>
              <a href={WHATSAPP} className="botao">
                Agendar avaliação
              </a>
              <a href="#servicos" className="link">
                Ver tratamentos
              </a>
            </div>
          </div>
        </div>
      </section>

      <div id="servicos">
        {TRATAMENTOS.map((t) => (
          <section
            key={t.id}
            id={t.id}
            data-capitulo
            data-tinta={t.cor === 'gesso' ? 'escura' : 'clara'}
            aria-labelledby={`${t.id}-titulo`}
            className={`${styles.capitulo} ${styles[t.cor]}`}
          >
            <div className={`${styles.cena} ${styles[t.lado]}`}>
              <img
                className={styles.reserva}
                src={`/modelos/${t.id}.webp`}
                alt=""
                width={t.lado === 'centro' ? 1200 : 900}
                height="900"
                loading="lazy"
              />
              <h2 id={`${t.id}-titulo`} className={styles.titulo}>
                {t.titulo}
              </h2>
              <div className={styles.corpo}>
                <p>{t.texto}</p>
                {t.id === 'clareamento' && (
                  <div className={styles.escala} aria-hidden="true">
                    {ESCALA.map((cor) => (
                      <span key={cor} style={{ background: cor }} />
                    ))}
                    <i />
                  </div>
                )}
                <a href={conversa(t.titulo)} className="link">
                  {t.acao}
                </a>
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className={styles.trilho} aria-hidden="true">
        <div className={styles.palco} data-lugar="jornada">
          {PARTES.map((p) => (
            <div key={p.peca} className={styles.etiqueta} data-etiqueta={p.peca}>
              <strong>{p.nome}</strong>
              <span>{p.papel}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
