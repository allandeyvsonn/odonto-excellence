import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronsLeftRight } from 'lucide-react';
import styles from './BeforeAfter.module.css';
import { menosMovimento } from '../../movimento';

export default function BeforeAfter() {
  const secao = useRef<HTMLElement>(null);
  const [posicao, setPosicao] = useState(50);
  const assumido = useRef(false);

  // O scroll arrasta o divisor de "antes" para "depois" até a pessoa pegar nele.
  useEffect(() => {
    if (menosMovimento()) return;
    let quadro = 0;
    const atualizar = () => {
      quadro = 0;
      const el = secao.current;
      if (!el || assumido.current) return;
      const { top, height } = el.getBoundingClientRect();
      const curso = Math.max(height - window.innerHeight, 1);
      const t = Math.min(Math.max((-top / curso - 0.08) / 0.8, 0), 1);
      setPosicao(94 - t * 88);
    };
    const rolar = () => {
      quadro ||= requestAnimationFrame(atualizar);
    };
    atualizar();
    window.addEventListener('scroll', rolar, { passive: true });
    window.addEventListener('resize', rolar);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener('scroll', rolar);
      window.removeEventListener('resize', rolar);
    };
  }, []);

  return (
    <section
      id="resultados"
      ref={secao}
      data-tinta="clara"
      className={styles.secao}
      style={{ '--corte': `${posicao}%`, '--claro-depois': 1 - posicao / 100 } as CSSProperties}
    >
      <div className={`${styles.fixo} grao`}>
        {/* A própria foto, ampliada e fora de foco, ilumina a sala em volta. */}
        <div className={styles.ambiente} aria-hidden="true">
          <img src="/antes.webp" alt="" width="1108" height="722" loading="lazy" />
          <img src="/depois.webp" alt="" width="1108" height="722" loading="lazy" />
        </div>
        <h2 className={styles.titulo}>
          Resultados <em>reais</em> <strong>dos nossos pacientes</strong>
        </h2>

        <div className={styles.quadro}>
          <img
            src="/depois.webp"
            alt="Sorriso depois do tratamento"
            width="1108"
            height="722"
            loading="lazy"
          />
          <img
            src="/antes.webp"
            alt="Sorriso antes do tratamento"
            width="1108"
            height="722"
            loading="lazy"
            className={styles.antes}
          />
          <span className={styles.rotuloAntes} data-oculto={posicao < 16}>
            Antes
          </span>
          <span className={styles.rotuloDepois} data-oculto={posicao > 82}>
            Depois
          </span>
          <div className={styles.divisor} aria-hidden="true">
            <span>
              <ChevronsLeftRight size={24} />
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={Math.round(posicao)}
            aria-label="Comparar antes e depois"
            aria-valuetext={`${Math.round(posicao)}% da imagem de antes`}
            onChange={(e) => {
              assumido.current = true;
              setPosicao(Number(e.target.value));
            }}
          />
        </div>

        <p className={styles.dica}>Arraste para comparar antes e depois</p>
      </div>
    </section>
  );
}
