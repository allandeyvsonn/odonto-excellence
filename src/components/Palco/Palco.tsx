import { useEffect } from 'react';
import type { Cena, Etiqueta, Modo } from '../../cena/cena';
import { folga, menosMovimento, suporta3D } from '../../movimento';

/**
 * Um único canvas para a página toda. Ele mora no trilho fixo da jornada e, no
 * fim da página, muda para a chamada final. Sem WebGL, as imagens de reserva
 * de cada bloco continuam visíveis (ver `data-palco` em Jornada.module.css).
 */
export default function Palco() {
  useEffect(() => {
    const raiz = document.documentElement;
    const lugares = new Map<Element, Modo>();
    document.querySelectorAll<HTMLElement>('[data-lugar]').forEach((el) => {
      lugares.set(el, el.dataset.lugar as Modo);
    });
    if (!lugares.size) return;

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';

    let cena: Cena | undefined;
    let desfeito = false;
    let atual: HTMLElement | undefined;
    const naTela = new Set<Element>();

    const colocar = () => {
      const lugar = [...lugares.keys()].find((el) => naTela.has(el)) as HTMLElement | undefined;
      if (lugar && lugar !== atual) {
        lugar.append(canvas);
        atual = lugar;
      }
      if (atual) cena?.definirModo(lugares.get(atual)!, Boolean(lugar));
    };

    const observador = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) naTela.add(e.target);
        else naTela.delete(e.target);
      }
      colocar();
    });
    const tamanho = new ResizeObserver(() => cena?.medir());

    const iniciar = async () => {
      await folga();
      if (desfeito) return;
      if (!suporta3D()) {
        raiz.dataset.palco = 'imagens';
        return;
      }
      try {
        const { Cena } = await import('../../cena/cena');
        if (desfeito) return;
        const nova = new Cena({
          canvas,
          capitulos: [...document.querySelectorAll<HTMLElement>('[data-capitulo]')],
          etiquetas: [...document.querySelectorAll<HTMLElement>('[data-etiqueta]')].map((el) => ({
            el,
            peca: el.dataset.etiqueta as Etiqueta['peca'],
          })),
          raiz,
          reduzido: menosMovimento(),
        });
        cena = nova;
        colocar();
        await nova.carregar('/modelos/dentes.glb');
        if (!desfeito) raiz.dataset.palco = 'ativo';
      } catch (erro) {
        console.warn('Cena 3D indisponível, usando as imagens.', erro);
        if (desfeito) return;
        cena?.destruir();
        cena = undefined;
        canvas.remove();
        raiz.dataset.palco = 'imagens';
      }
    };

    const perdeu = (e: Event) => {
      e.preventDefault();
      raiz.dataset.palco = 'imagens';
      canvas.remove();
    };
    canvas.addEventListener('webglcontextlost', perdeu);
    lugares.forEach((_, el) => observador.observe(el));
    tamanho.observe(document.body);
    window.addEventListener('resize', colocar);
    void iniciar();

    return () => {
      desfeito = true;
      observador.disconnect();
      tamanho.disconnect();
      window.removeEventListener('resize', colocar);
      canvas.removeEventListener('webglcontextlost', perdeu);
      cena?.destruir();
      canvas.remove();
      delete raiz.dataset.palco;
      delete raiz.dataset.cena;
    };
  }, []);

  return null;
}
