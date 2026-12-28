import * as THREE from 'three';
import { CORES } from '../conteudo';
import { criarEsmalte, criarEstudio, criarTitanio, criarTransparente } from './materiais';
import { carregarPecas, type NomePeca, type Pecas } from './modelos';

export type Modo = 'jornada' | 'final';

/** Etiqueta HTML que acompanha uma peça do implante. */
export interface Etiqueta {
  peca: 'coroa' | 'pilar' | 'parafuso';
  el: HTMLElement;
}

interface Opcoes {
  canvas: HTMLCanvasElement;
  capitulos: HTMLElement[];
  etiquetas: Etiqueta[];
  reduzido: boolean;
}

const FUNDOS = [CORES.rosa, CORES.cobalto, CORES.vinho, CORES.gesso, CORES.jade].map(
  (c) => new THREE.Color(c),
);

// Saída de gerar_dentes.py: posição e giro de cada dente (lado direito).
const ARCADA: [NomePeca, number, number, number][] = [
  ['central', 0.429, -0.055, 0.253],
  ['lateral', 1.116, -0.397, 0.659],
  ['canino', 1.609, -0.924, 0.969],
  ['premolar', 1.939, -1.577, 1.231],
  ['premolar2', 2.095, -2.248, 1.449],
];

// Desalinhamento inicial [dx, dy, dz, giro y, giro z] de cada dente, esquerda e direita.
const TORTO: Record<'e' | 'd', number[][]> = {
  d: [
    [0.02, -0.08, 0.05, 0.3, 0.07],
    [-0.04, 0.02, -0.14, -0.42, -0.1],
    [0.05, -0.1, 0.04, 0.26, 0.07],
    [0, 0, -0.05, -0.2, -0.05],
    [0, -0.05, 0, 0.12, 0.03],
  ],
  e: [
    [-0.03, 0.05, -0.1, -0.26, -0.08],
    [0.03, -0.12, 0.05, 0.36, 0.1],
    [-0.04, 0.02, -0.08, -0.26, -0.05],
    [0, -0.07, 0, 0.2, 0.06],
    [0, 0.02, 0, -0.12, -0.03],
  ],
};

const FOV = 24;
const DISTANCIA = 14;
const ALTURA = 2 * DISTANCIA * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

const { lerp, clamp } = THREE.MathUtils;
const faixa = (v: number, a: number, b: number) => clamp((v - a) / (b - a), 0, 1);
const suave = (v: number, a: number, b: number) => {
  const t = faixa(v, a, b);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const saida = (t: number) => 1 - (1 - t) ** 4;

export class Cena {
  private renderer: THREE.WebGLRenderer;
  private cena = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  private fundo = { value: FUNDOS[0].clone() };

  private molar = new THREE.Group();
  private coroa!: THREE.Mesh;
  private raiz!: THREE.Mesh;
  private parafuso!: THREE.Mesh;
  private pilar!: THREE.Mesh;

  private arcada = new THREE.Group();
  private dentes: { obj: THREE.Object3D; base: number[]; torto: number[]; lado: 1 | -1 }[] = [];
  private incisivo!: ReturnType<typeof criarEsmalte>;
  private vizinhos!: ReturnType<typeof criarEsmalte>;
  private faceta!: THREE.Mesh;
  private facetaMat!: ReturnType<typeof criarTransparente>;
  private alinhador!: THREE.Mesh;
  private alinhadorMat!: ReturnType<typeof criarTransparente>;
  private gengiva!: THREE.Mesh;

  private modo: Modo = 'jornada';
  private visivel = false;
  private pronto = false;
  private quadro = 0;
  private ultimo = 0;
  private inicio = 0;
  private rolagem = window.scrollY;
  private ponteiro = { x: 0, y: 0, sx: 0, sy: 0 };
  private medidas: { topo: number; altura: number }[] = [];
  private largura = 1;
  private altura = 1;
  private lentos = 0;
  private dpr: number;
  private descartar: (() => void)[] = [];

  constructor(private op: Opcoes) {
    this.renderer = new THREE.WebGLRenderer({
      canvas: op.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.dpr = Math.min(window.devicePixelRatio, 1.75);
    this.camera.position.z = DISTANCIA;

    const estudio = criarEstudio(this.renderer);
    this.cena.environment = estudio.texture;
    this.descartar.push(() => estudio.dispose());

    const sol = new THREE.DirectionalLight('#fff', 1.6);
    sol.position.set(-3, 5, 5);
    this.cena.add(sol, this.molar, this.arcada);

    const mover = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      this.ponteiro.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.ponteiro.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const rolar = () => op.reduzido && this.agendar();
    const visibilidade = () => this.agendar();
    window.addEventListener('pointermove', mover, { passive: true });
    window.addEventListener('scroll', rolar, { passive: true });
    document.addEventListener('visibilitychange', visibilidade);
    this.descartar.push(() => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('scroll', rolar);
      document.removeEventListener('visibilitychange', visibilidade);
    });
  }

  async carregar(url: string) {
    this.montar(await carregarPecas(url));
    await this.renderer.compileAsync(this.cena, this.camera);
    this.pronto = true;
    this.inicio = performance.now();
    this.medir();
    this.rolagem = window.scrollY;
    this.desenhar(performance.now());
    this.agendar();
  }

  private montar(p: Pecas) {
    const fundo = this.fundo;
    const porcelana = criarEsmalte({ cor: '#f6f3ed', sulco: '#c9a987', fundo });
    const dentina = criarEsmalte({
      cor: '#ead9bb',
      sulco: '#a98360',
      fundo,
      aspereza: 0.45,
      translucido: 0,
    });
    const titanio = criarTitanio();

    this.coroa = new THREE.Mesh(p.coroa, porcelana.material);
    this.raiz = new THREE.Mesh(p.raiz, dentina.material);
    this.parafuso = new THREE.Mesh(p.parafuso, titanio);
    this.pilar = new THREE.Mesh(p.pilar, titanio);
    this.molar.add(this.coroa, this.raiz, this.parafuso, this.pilar);

    this.incisivo = criarEsmalte({ cor: '#f6f3ed', sulco: '#c9a987', fundo, colo: 1.02 });
    this.vizinhos = criarEsmalte({ cor: '#f6f3ed', sulco: '#c9a987', fundo });
    this.vizinhos.uniformes.uCorte.value = 1.4;

    for (const lado of [1, -1] as const) {
      ARCADA.forEach(([nome, x, z, giro], i) => {
        const principal = lado === 1 && i === 0;
        const obj = new THREE.Mesh(
          p[nome],
          principal ? this.incisivo.material : this.vizinhos.material,
        );
        obj.scale.x = lado;
        this.arcada.add(obj);
        this.dentes.push({
          obj,
          base: [lado * x, 0, z, lado * giro],
          torto: TORTO[lado === 1 ? 'd' : 'e'][i],
          lado,
        });
      });
    }

    this.facetaMat = criarTransparente('#ffffff', 0.4, 1);
    this.faceta = new THREE.Mesh(p.faceta, this.facetaMat.material);
    this.faceta.renderOrder = 2;
    this.dentes[0].obj.add(this.faceta);

    this.alinhadorMat = criarTransparente('#e6f6ff', 0.14, 0.8);
    this.alinhador = new THREE.Mesh(p.alinhador, this.alinhadorMat.material);
    this.alinhador.renderOrder = 3;
    this.gengiva = new THREE.Mesh(
      p.gengiva,
      new THREE.MeshPhysicalMaterial({
        color: '#dd6675',
        roughness: 0.38,
        clearcoat: 0.8,
        clearcoatRoughness: 0.22,
        envMapIntensity: 0.6,
      }),
    );
    this.arcada.add(this.alinhador, this.gengiva);
  }

  definirModo(modo: Modo, visivel: boolean) {
    this.modo = modo;
    this.visivel = visivel;
    this.medir();
    this.agendar();
  }

  medir() {
    const caixa = this.op.canvas.parentElement;
    if (!caixa) return;
    this.largura = caixa.clientWidth || 1;
    this.altura = caixa.clientHeight || 1;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.largura, this.altura, false);
    this.camera.aspect = this.largura / this.altura;
    this.camera.updateProjectionMatrix();
    this.medidas = this.op.capitulos.map((el) => ({
      topo: el.getBoundingClientRect().top + window.scrollY,
      altura: el.offsetHeight,
    }));
    this.agendar();
  }

  private agendar() {
    if (this.quadro || !this.pronto || !this.visivel || document.hidden) return;
    this.ultimo = 0;
    this.quadro = requestAnimationFrame(this.ciclo);
  }

  private ciclo = (agora: number) => {
    this.quadro = 0;
    if (!this.visivel || document.hidden) return;
    this.desenhar(agora);
    if (this.op.reduzido) return;
    this.quadro = requestAnimationFrame(this.ciclo);
  };

  private desenhar(agora: number) {
    const dt = this.ultimo ? Math.min((agora - this.ultimo) / 1000, 0.1) : 0.016;
    if (this.ultimo) this.ajustarQualidade(dt);
    this.ultimo = agora;

    const alvo = window.scrollY;
    // Longe demais (clique em âncora): acompanha direto em vez de atravessar tudo.
    if (this.op.reduzido || Math.abs(alvo - this.rolagem) > this.altura * 2.5) this.rolagem = alvo;
    else this.rolagem = THREE.MathUtils.damp(this.rolagem, alvo, 9, dt);

    const p = this.ponteiro;
    if (!this.op.reduzido) {
      p.sx = THREE.MathUtils.damp(p.sx, p.x, 4, dt);
      p.sy = THREE.MathUtils.damp(p.sy, p.y, 4, dt);
    }

    const tempo = this.op.reduzido ? 0 : (agora - this.inicio) / 1000;
    if (this.modo === 'final') this.posarFinal(tempo);
    else this.posarJornada(tempo);
    this.renderer.render(this.cena, this.camera);
    if (this.modo === 'jornada') this.posicionarEtiquetas();
  }

  /** Reduz a resolução se o aparelho não sustentar a taxa de quadros. */
  private ajustarQualidade(dt: number) {
    this.lentos = dt > 0.026 ? this.lentos + 1 : Math.max(0, this.lentos - 2);
    if (this.lentos > 40 && this.dpr > 0.8) {
      this.dpr = Math.max(0.8, this.dpr * 0.8);
      this.lentos = 0;
      this.renderer.setPixelRatio(this.dpr);
      this.renderer.setSize(this.largura, this.altura, false);
    }
  }

  /** entra: 0→1 enquanto o bloco sobe na tela. fica: 0→1 enquanto está preso. */
  private progresso(i: number) {
    const m = this.medidas[i];
    if (!m) return { entra: 0, fica: 0 };
    const vh = this.altura;
    const entra = i === 0 ? 1 : clamp((this.rolagem - (m.topo - vh)) / vh, 0, 1);
    const fica = clamp((this.rolagem - m.topo) / Math.max(m.altura - vh, 1), 0, 1);
    if (this.op.reduzido) {
      const chegou = entra > 0.5 ? 1 : 0;
      return { entra: chegou, fica: i === 0 ? 0 : chegou };
    }
    return { entra, fica };
  }

  /** Enquadramento: no celular a peça sobe para dar lugar ao texto. */
  private quadroAtual() {
    const larguraMundo = ALTURA * this.camera.aspect;
    const estreito = this.largura < 860;
    return {
      estreito,
      x: estreito ? 0 : larguraMundo * 0.2,
      y: estreito ? ALTURA * 0.17 : 0,
      escala: estreito ? Math.min(0.66, larguraMundo * 0.24) : Math.min(1, larguraMundo / 8),
      larguraMundo,
    };
  }

  private posarJornada(tempo: number) {
    const q = this.quadroAtual();
    const c = [0, 1, 2, 3, 4].map((i) => this.progresso(i));
    const { sx, sy } = this.ponteiro;
    const flutua = Math.sin(tempo * 0.9) * 0.05;

    this.fundo.value.copy(FUNDOS[0]);
    for (let i = 1; i < 5; i++) this.fundo.value.lerp(FUNDOS[i], suave(c[i].entra, 0.25, 0.75));

    // --- Molar: abertura e implante
    const ir = suave(c[1].entra, 0.05, 1);
    const sai = c[2].entra;
    const f = c[1].fica;
    this.molar.visible = sai < 1;
    if (this.molar.visible) {
      const giroInicial = this.op.reduzido ? 0 : (1 - saida(faixa(tempo, 0, 2.2))) * -Math.PI * 2;
      const heroi = c[0].fica;
      const esc = lerp(q.estreito ? (this.altura < 720 ? 1.08 : 1.32) : 1.62, 1.16, ir) * q.escala;
      this.molar.scale.setScalar(esc);
      this.molar.position.set(
        lerp(0, q.x, ir),
        lerp(q.estreito ? q.y * (this.altura < 720 ? 0.55 : 0.68) : 0.12, q.y + 0.1, ir) +
          flutua * (1 - f) +
          sai * ALTURA,
        0,
      );
      this.molar.rotation.set(
        lerp(0.52 - heroi * 0.2, 0.16, ir) + sy * 0.12,
        lerp(-0.5 + heroi * 0.9, Math.PI * 2 - 0.45, ir) + f * 0.9 + sx * 0.28 + giroInicial,
        lerp(-0.14, 0, ir),
      );

      // a raiz cai, o parafuso entra rosqueando, o pilar encaixa e a coroa fecha
      const cai = suave(f, 0.02, 0.26);
      const rosca = suave(f, 0.06, 0.42);
      const pino = suave(f, 0.2, 0.48);
      const abre = suave(f, 0.02, 0.3) * (1 - suave(f, 0.7, 0.92));
      this.raiz.visible = cai < 1;
      this.raiz.position.y = -cai * ALTURA;
      this.raiz.rotation.z = cai * 0.7;
      this.parafuso.visible = rosca > 0;
      this.parafuso.position.y = -(1 - rosca) * 4 - abre * 0.42;
      this.parafuso.rotation.y = (1 - rosca) * 22 + abre * 5;
      this.pilar.visible = pino > 0;
      this.pilar.position.set((1 - pino) * 6, abre * 0.06 + (1 - pino) * 0.8, 0);
      this.pilar.rotation.z = (1 - pino) * -1.6;
      this.coroa.position.y = abre * 0.74;
    }

    // --- Incisivo: lentes e clareamento; depois vira parte da arcada
    const entraLente = c[2].entra;
    const paraEsq = suave(c[3].entra, 0.05, 1);
    const abreArco = suave(c[4].entra, 0.15, 1);
    this.arcada.visible = entraLente > 0;
    if (!this.arcada.visible) return;

    const lente = suave(c[2].fica, 0.08, 0.72);
    const claro = c[3].fica;
    const orto = c[4].fica;
    const inc = this.dentes[0];

    // O grupo se move de modo que o incisivo fique no ponto desejado.
    const escSolo = 1.62 * q.escala;
    const escArco = q.estreito
      ? q.larguraMundo / 5.7
      : Math.min(1.24 * q.escala, q.larguraMundo / 6);
    const esc = lerp(escSolo, escArco, abreArco);
    const xSolo = lerp(q.x, -q.x, paraEsq);
    this.arcada.scale.setScalar(esc);
    this.arcada.position.set(
      lerp(xSolo, 0, abreArco),
      lerp(
        q.y - 1.0 * escSolo + flutua,
        q.estreito ? q.y - 0.7 * escArco : -0.98 * escArco,
        abreArco,
      ) -
        (1 - entraLente) * ALTURA,
      0,
    );
    const giroLente = lerp(-0.75, 0.32, lente) + (1 - entraLente) * -1.4;
    const giroClaro = lerp(giroLente, lerp(0.42, -0.3, claro), paraEsq);
    this.arcada.rotation.set(
      lerp(0.05, lerp(0.26, 0.1, suave(orto, 0, 0.8)), abreArco) + sy * 0.1,
      lerp(giroClaro, lerp(-0.42, 0.22, suave(orto, 0, 1)), abreArco) + sx * 0.22,
      0,
    );

    // Gira em torno do centro da arcada, não do incisivo.
    this.arcada.position.x += Math.sin(this.arcada.rotation.y) * 2.25 * esc * abreArco;

    const alinha = suave(orto, 0.26, 0.64);
    this.dentes.forEach(({ obj, base, torto, lado }, i) => {
      const k = (1 - alinha) * abreArco;
      const chega = i === 0 ? 1 : suave(abreArco, 0.2 + (i % 5) * 0.09, 0.62 + (i % 5) * 0.09);
      obj.visible = chega > 0;
      const longe = 1 - chega;
      const solo = i === 0 ? 1 - abreArco : 0;
      obj.position.set(
        base[0] * (1 - solo) + torto[0] * k + lado * longe * 5,
        torto[1] * k - longe * 1.4,
        base[2] * (1 - solo) + torto[2] * k + longe * 3,
      );
      obj.rotation.set(
        0,
        base[3] * (1 - solo) + torto[3] * k + lado * longe * 4,
        torto[4] * k + longe * lado,
      );
    });
    inc.obj.scale.setScalar(1);

    // Lente de porcelana: vem da câmera e assenta na face do dente.
    const u = this.incisivo.uniformes;
    this.faceta.visible = lente > 0.001 && paraEsq < 1;
    this.faceta.position.set(
      (1 - lente) * 0.9,
      (1 - lente) * 0.25,
      (1 - lente) * 2.3 + paraEsq * 2,
    );
    this.faceta.rotation.set((1 - lente) * -0.5, (1 - lente) * 1.5, (1 - lente) * 0.35);
    this.facetaMat.uniformes.uOpacidade.value =
      faixa(lente, 0, 0.15) * (1 - faixa(paraEsq, 0, 0.5));

    this.facetaMat.uniformes.uBase.value = lerp(0.35, 0.96, suave(lente, 0.8, 1));

    // Clareamento: a faixa de luz desce do colo até a borda.
    const varre = suave(claro, 0.1, 0.78);
    u.uFaixa.value = lerp(1.2, -0.25, varre);
    u.uFaixaForca.value = Math.sin(varre * Math.PI) ** 0.5 * (1 - abreArco);
    u.uMancha.value = lerp(0.35, 1.15, paraEsq) * (1 - abreArco);
    u.uColo.value = lerp(1.02, 1.6, suave(abreArco, 0.2, 0.8));
    u.uCorte.value = lerp(2.4, 1.4, suave(abreArco, 0.1, 0.6));
    this.op.capitulos[3]?.style.setProperty('--clareado', varre.toFixed(3));

    const gengiva = suave(abreArco, 0.45, 1);
    this.gengiva.visible = gengiva > 0;
    this.gengiva.position.y = (1 - gengiva) * 5;
    const veste = suave(orto, 0.6, 0.9);
    this.alinhador.visible = veste > 0;
    this.alinhador.position.set(0, (1 - veste) * -2.2, (1 - veste) * 1.4);
    this.alinhador.rotation.x = (1 - veste) * 0.6;
    this.alinhadorMat.uniformes.uOpacidade.value = faixa(veste, 0, 0.3);
  }

  private posarFinal(tempo: number) {
    const q = this.quadroAtual();
    const { sx, sy } = this.ponteiro;
    this.fundo.value.copy(FUNDOS[0]);
    this.arcada.visible = false;
    this.molar.visible = true;
    this.raiz.visible = true;
    this.raiz.position.y = 0;
    this.raiz.rotation.z = 0;
    this.coroa.position.y = 0;
    this.parafuso.visible = false;
    this.pilar.visible = false;
    this.molar.scale.setScalar(q.estreito ? 1.75 : 1.62 * q.escala);
    this.molar.position.set(0, 0.15 + Math.sin(tempo * 0.9) * 0.06, 0);
    this.molar.rotation.set(0.5 + sy * 0.25, tempo * 0.22 + sx * 0.6, 0.16);
  }

  private posicionarEtiquetas() {
    const f = this.op.reduzido ? 0 : this.progresso(1).fica;
    const mostra = faixa(f, 0.48, 0.56) * (1 - faixa(f, 0.7, 0.76));
    const v = new THREE.Vector3();
    const pontos = {
      coroa: [this.coroa, 0.62, 0.55],
      pilar: [this.pilar, 0.3, 0.12],
      parafuso: [this.parafuso, 0.26, -0.8],
    } as const;
    for (const { peca, el } of this.op.etiquetas) {
      el.style.opacity = mostra.toFixed(2);
      if (!mostra) continue;
      const [malha, raio, y] = pontos[peca];
      v.set(0, y, 0);
      malha.localToWorld(v);
      v.x += raio * this.molar.scale.x;
      v.project(this.camera);
      const px = ((v.x + 1) / 2) * this.largura;
      const py = ((1 - v.y) / 2) * this.altura;
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
    }
  }

  destruir() {
    cancelAnimationFrame(this.quadro);
    this.visivel = false;
    this.pronto = false;
    this.descartar.forEach((d) => d());
    this.cena.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    });
    this.renderer.dispose();
  }
}
