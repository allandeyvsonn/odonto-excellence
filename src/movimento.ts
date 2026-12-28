/**
 * Quem usa o sistema com "menos movimento", ou o navegador sem aceleração de
 * vídeo, recebe a página parada. Aqui fica a escolha de quem quer animar mesmo
 * assim, feita no botão de components/BotaoAnimacoes.
 */
const CHAVE = 'animacoes';

const escolheuAnimar = () => {
  try {
    return localStorage.getItem(CHAVE) === 'sim';
  } catch {
    return false;
  }
};

const sistemaPedeMenos = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const menosMovimento = () => sistemaPedeMenos() && !escolheuAnimar();

/** Faz o CSS ignorar o pedido do sistema quando a pessoa escolheu animar. */
export function aplicarEscolhaNoCss() {
  if (!sistemaPedeMenos() || !escolheuAnimar()) return;
  const trocar = (regras: CSSRuleList) => {
    for (const regra of regras) {
      if (regra instanceof CSSMediaRule)
        regra.media.mediaText = regra.media.mediaText
          .replace('(prefers-reduced-motion: reduce)', '(max-width: 0px)')
          .replace('(prefers-reduced-motion: no-preference)', '(min-width: 0px)');
      if (regra instanceof CSSGroupingRule) trocar(regra.cssRules);
    }
  };
  for (const folha of document.styleSheets) trocar(folha.cssRules);
}

/** Espera a página terminar de carregar e o navegador ficar livre. */
export const folga = () =>
  new Promise<void>((pronto) => {
    const quandoLivre = () =>
      'requestIdleCallback' in window
        ? window.requestIdleCallback(() => pronto(), { timeout: 1200 })
        : setTimeout(pronto, 200);
    if (document.readyState === 'complete') quandoLivre();
    else window.addEventListener('load', quandoLivre, { once: true });
  });

type Placa = 'boa' | 'lenta' | 'nenhuma';
let placa: Placa | undefined;

/** `lenta`: há WebGL, mas emulado pelo processador ou com economia de dados. */
function avaliarPlaca(): Placa {
  if (new URLSearchParams(window.location.search).get('3d') === '1') return 'boa';
  const abrir = (failIfMajorPerformanceCaveat: boolean) =>
    document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat });
  const soltar = (gl: WebGL2RenderingContext) =>
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  const rede = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;

  const gl = abrir(true);
  if (gl) {
    // Alguns navegadores não acusam a emulação; o nome do renderizador acusa.
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const nome = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    soltar(gl);
    const emulada = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(nome);
    return emulada || rede?.saveData ? 'lenta' : 'boa';
  }
  const emulado = abrir(false);
  if (!emulado) return 'nenhuma';
  soltar(emulado);
  return 'lenta';
}

const verPlaca = () => (placa ??= avaliarPlaca());

/**
 * O 3D só vale a pena com aceleração de vídeo: sem ela a rolagem engasga, então
 * ficam os quadros parados e nada do 3D é baixado, a não ser que a pessoa peça.
 * `?3d=1` força, para testes.
 */
export const suporta3D = () => verPlaca() === 'boa' || (verPlaca() === 'lenta' && escolheuAnimar());

/** O que o botão oferece; nada para quem já vê a página animada. */
export function opcaoDeAnimacao(): 'ativar' | 'parar' | undefined {
  if (!sistemaPedeMenos() && verPlaca() !== 'lenta') return undefined;
  return escolheuAnimar() ? 'parar' : 'ativar';
}

/** Guarda a escolha e recarrega, para a página inteira nascer no novo modo. */
export function trocarAnimacao(opcao: 'ativar' | 'parar') {
  try {
    if (opcao === 'ativar') localStorage.setItem(CHAVE, 'sim');
    else localStorage.removeItem(CHAVE);
  } catch {
    return;
  }
  window.location.reload();
}
