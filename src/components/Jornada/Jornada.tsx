import { type ReactNode } from 'react';
import { WHATSAPP } from '../../conteudo';
import styles from './Jornada.module.css';

const TRATAMENTOS: {
  id: string;
  lado: 'esquerda' | 'direita' | 'centro';
  nome: string;
  titulo: ReactNode;
  texto: string;
  acao: string;
}[] = [
  {
    id: 'implantes',
    lado: 'esquerda',
    nome: 'Implantes dentários',
    titulo: (
      <>
        <span>Implantes</span> <em>dentários</em>
      </>
    ),
    texto:
      'Recupere sua função mastigatória e estética com implantes de titânio de alta precisão e durabilidade.',
    acao: 'Conversar sobre implantes',
  },
  {
    id: 'lentes',
    lado: 'esquerda',
    nome: 'Lentes de contato',
    titulo: (
      <>
        <span>Lentes de</span> <em>contato</em>
      </>
    ),
    texto:
      'Facetas ultrafinas de porcelana para corrigir cor, formato e alinhamento em poucas sessões.',
    acao: 'Conversar sobre lentes',
  },
  {
    id: 'clareamento',
    lado: 'direita',
    nome: 'Clareamento a laser',
    titulo: (
      <>
        <span>Clareamento</span> <em>a laser</em>
      </>
    ),
    texto: 'Dentes mais brancos e brilhantes com tecnologia segura que não causa sensibilidade.',
    acao: 'Conversar sobre clareamento',
  },
  {
    id: 'ortodontia',
    lado: 'centro',
    nome: 'Ortodontia invisível',
    titulo: (
      <>
        <span>Ortodontia</span> <em>invisível</em>
      </>
    ),
    texto:
      'Alinhadores transparentes sob medida para um tratamento discreto, rápido e confortável.',
    acao: 'Conversar sobre alinhadores',
  },
];

const ESPECIALIDADES = [
  'Implantodontia',
  'Ortodontia',
  'Periodontia',
  'Endodontia',
  'Estética dental',
];

const PARTES = [
  { peca: 'coroa', nome: 'Coroa', papel: 'a parte que aparece' },
  { peca: 'pilar', nome: 'Pilar', papel: 'une a coroa ao implante' },
  { peca: 'parafuso', nome: 'Implante', papel: 'faz o papel da raiz' },
];

const ESCALA = ['#cfa866', '#dcbc83', '#e6cd9f', '#eedcba', '#f5ebd6', '#fdfaf3'];

const conversa = (tema: string) =>
  `${WHATSAPP}?text=${encodeURIComponent(`Olá! Gostaria de saber mais sobre ${tema.toLowerCase()}.`)}`;

/** Quadro parado da cena: aparece até o 3D carregar e quando não há WebGL. */
function Reserva({ nome, primeira = false }: { nome: string; primeira?: boolean }) {
  return (
    <picture className={styles.reserva}>
      <source media="(max-width: 859px)" srcSet={`/quadros/${nome}-celular.webp`} />
      <img
        src={`/quadros/${nome}.webp`}
        alt=""
        width="1600"
        height="1000"
        fetchPriority={primeira ? 'high' : 'auto'}
        loading={primeira ? 'eager' : 'lazy'}
      />
    </picture>
  );
}

/**
 * Abertura e tratamentos numa sequência só: a cena 3D fica fixa atrás do texto
 * e o scroll leva a câmera de um ambiente da clínica para o outro.
 */
export default function Jornada() {
  return (
    <div className={styles.jornada}>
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

      <section
        data-capitulo
        data-chamada
        data-tinta="clara"
        className={`${styles.capitulo} ${styles.primeiro}`}
      >
        <div className={`${styles.cena} ${styles.abertura}`}>
          <Reserva nome="abertura" primeira />
          <div className={styles.apresenta}>
            <h1 className={styles.manchete}>
              <span>Seu novo</span> <em>sorriso</em> <strong>começa aqui</strong>
            </h1>
            <p>
              Especialistas em implantes dentários e lentes de contato com tecnologia de ponta para
              transformar sua autoestima.
            </p>
            <div className={styles.acoes}>
              <a href={WHATSAPP} className="botao">
                Agendar avaliação
              </a>
              <a href="#servicos" className="botao contorno">
                Ver tratamentos
              </a>
            </div>
          </div>

          <div className={styles.especialidades}>
            <span className="so-leitor">Especialidades: {ESPECIALIDADES.join(', ')}</span>
            <div aria-hidden="true">
              {[0, 1].map((volta) => (
                <ul key={volta}>
                  {[...ESPECIALIDADES, ...ESPECIALIDADES].map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div id="servicos" className={styles.tratamentos}>
        <nav className={styles.indice} aria-label="Tratamentos">
          <ul>
            {TRATAMENTOS.map((t) => (
              <li key={t.id}>
                <a href={`#${t.id}`}>{t.nome}</a>
              </li>
            ))}
          </ul>
        </nav>

        {TRATAMENTOS.map((t) => (
          <section
            key={t.id}
            id={t.id}
            data-capitulo
            data-tinta="clara"
            aria-labelledby={`${t.id}-titulo`}
            className={styles.capitulo}
          >
            <div className={`${styles.cena} ${styles[t.lado]}`}>
              <Reserva nome={t.id} />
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
                <a href={conversa(t.nome)} className="botao contorno">
                  {t.acao}
                </a>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
