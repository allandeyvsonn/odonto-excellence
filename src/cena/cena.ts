import * as THREE from 'three';
import { Ambiente } from './ambiente';
import { Capsula } from './capsula';
import {
  criarEsmalte,
  criarEstudio,
  criarGengiva,
  criarHalo,
  criarTitanio,
  criarVidro,
  SOL,
} from './materiais';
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
  /** Recebe `data-cena` com o índice do capítulo em cena. */
  raiz: HTMLElement;
}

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
const PORCELANA = new THREE.Color('#d8d2c8');
const ESMALTE = new THREE.Color('#f4efe6');
const saida = (t: number) => 1 - (1 - t) ** 4;

export class Cena {
  private renderer: THREE.WebGLRenderer;
  private cena = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  private ambiente: Ambiente;
  private contraluz = new THREE.DirectionalLight('#fff', 2.4);
  private sol = new THREE.DirectionalLight('#fff4e6', 2.05);
  private alvo = new THREE.Vector3();
  private mergulho = 0;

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
  private porcelana!: THREE.MeshPhysicalMaterial;
  private alinhador!: THREE.Mesh;
  private alinhadorMat!: THREE.MeshPhysicalMaterial;
  private halo = criarHalo();
  private capsula = new Capsula();
  private gengiva!: THREE.Mesh;

  private modo: Modo = 'jornada';
  private visivel = false;
  private pronto = false;
  private quadro = 0;
  private ultimo = 0;
  private inicio = 0;
  /** Momento em que a chamada final entrou na tela. */
  private chegada = 0;
  private marcados: string[] = [];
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
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.transmissionResolutionScale = 0.6;
    this.renderer.shadowMap.enabled = true;
    this.dpr = Math.min(window.devicePixelRatio, window.innerWidth < 860 ? 1.5 : 1.75);
    this.camera.position.z = DISTANCIA;

    const estudio = criarEstudio(this.renderer);
    this.cena.environment = estudio.texture;
    this.descartar.push(() => estudio.dispose());

    this.sol.position.copy(SOL).multiplyScalar(1.6);
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(1024, 1024);
    this.sol.shadow.radius = 5;
    this.sol.shadow.bias = -0.0006;
    this.sol.shadow.normalBias = 0.025;
    const s = this.sol.shadow.camera;
    [s.left, s.right, s.top, s.bottom, s.near, s.far] = [-4.5, 4.5, 4, -4, 1, 24];
    this.contraluz.position.set(6, 2, -5);
    this.ambiente = new Ambiente(window.innerWidth < 860);
    this.cena.add(
      this.sol,
      this.sol.target,
      this.contraluz,
      this.molar,
      this.arcada,
      this.ambiente.grupo,
      this.capsula.grupo,
    );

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
    const primeira = this.modo === 'final' ? [5] : [0, 1];
    const [pecas] = await Promise.all([carregarPecas(url), this.ambiente.carregar(primeira)]);
    this.montar(pecas);
    await this.renderer.compileAsync(this.cena, this.camera);
    this.pronto = true;
    this.inicio = performance.now();
    this.medir();
    this.rolagem = window.scrollY;
    this.desenhar(performance.now());
    this.agendar();
  }

  private montar(p: Pecas) {
    const fundo = this.ambiente.luz;
    const porcelana = criarEsmalte({
      cor: '#f4efe6',
      sulco: '#a9835c',
      fundo,
      gola: [0.45, -0.15],
    });
    const dentina = criarEsmalte({
      cor: '#dcc59c',
      sulco: '#8d6844',
      fundo,
      aspereza: 0.58,
      translucido: 0,
      raiz: true,
    });

    this.coroa = new THREE.Mesh(p.coroa, porcelana.material);
    this.raiz = new THREE.Mesh(p.raiz, dentina.material);
    this.parafuso = new THREE.Mesh(p.parafuso, criarTitanio('#aeb4bd', 0.36));
    this.pilar = new THREE.Mesh(p.pilar, criarTitanio('#d9ab58', 0.24));
    this.molar.add(this.coroa, this.raiz, this.parafuso, this.pilar);

    this.incisivo = criarEsmalte({
      cor: '#f4efe6',
      sulco: '#b08a63',
      fundo,
      colo: 1.02,
      gola: [0.45, 1.05],
    });
    this.vizinhos = criarEsmalte({
      cor: '#f4efe6',
      sulco: '#b08a63',
      fundo,
      gola: [0.45, 1.05],
    });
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

    this.porcelana = criarEsmalte({
      cor: `#${PORCELANA.getHexString()}`,
      sulco: '#c9bfae',
      fundo,
      gola: [0.2, 1.2],
      translucido: 0.8,
    }).material;
    this.porcelana.transparent = true;
    this.porcelana.emissive.set('#ffe6c2');
    this.faceta = new THREE.Mesh(p.faceta, this.porcelana);
    this.faceta.renderOrder = 2;
    this.dentes[0].obj.add(this.faceta);

    this.alinhadorMat = criarVidro('#e2f6fb', 1, 0.05, 0.75);
    this.alinhador = new THREE.Mesh(p.alinhador, this.alinhadorMat);
    this.alinhador.renderOrder = 3;
    this.gengiva = new THREE.Mesh(p.gengiva, criarGengiva(fundo));
    this.arcada.add(this.alinhador, this.gengiva, this.halo.malha);

    for (const grupo of [this.molar, this.arcada]) {
      grupo.traverse((o) => {
        if (!(o instanceof THREE.Mesh) || (o.material as THREE.Material).transparent) return;
        o.castShadow = true;
        o.receiveShadow = true;
      });
    }
  }

  definirModo(modo: Modo, visivel: boolean) {
    if (modo === 'final' && visivel && !(this.modo === 'final' && this.visivel))
      this.chegada = this.inicio ? (performance.now() - this.inicio) / 1000 : 0;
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
    this.ambiente.medir(this.largura, this.altura, this.dpr, FOV, this.largura < 860);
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
    this.posarCamera();
    this.renderer.render(this.cena, this.camera);
    if (this.modo === 'jornada') this.posicionarEtiquetas();
  }

  /** Reduz a resolução se o aparelho não sustentar a taxa de quadros. */
  private ajustarQualidade(dt: number) {
    this.lentos = dt > 0.022 ? this.lentos + 1 : Math.max(0, this.lentos - 2);
    if (this.lentos > 24 && this.dpr > 0.8) {
      this.dpr = Math.max(0.8, this.dpr * 0.8);
      this.lentos = 0;
      if (this.dpr < 1) this.sol.castShadow = false;
      this.medir();
    }
  }

  /** Aproxima a câmera em linha reta até a peça: ela cresce sem sair do lugar. */
  private posarCamera() {
    const k = this.mergulho;
    this.camera.position.set(this.alvo.x * k, this.alvo.y * k, DISTANCIA * (1 - k));
    this.sol.target.position.copy(this.alvo);
    this.sol.position.copy(SOL).multiplyScalar(1.6).add(this.alvo);
    this.contraluz.color.copy(this.ambiente.luz.value);
  }

  private posarAmbiente(de: number, para: number, passa: number, fica: number, tempo: number) {
    this.ambiente.posar({
      de,
      para,
      passa,
      fica,
      tempo,
      rolagem: this.op.reduzido ? 0 : this.rolagem / this.altura,
      ponteiro: this.ponteiro,
      alvo: {
        x: 0.5 + this.alvo.x / (ALTURA * this.camera.aspect),
        y: 0.5 + this.alvo.y / ALTURA,
      },
    });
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

    // Capítulo em cena e a passagem para o seguinte.
    let atual = 0;
    while (atual < 4 && c[atual + 1].entra >= 1) atual++;
    const proximo = Math.min(atual + 1, 4);
    const passa = proximo === atual ? 0 : c[proximo].entra;
    this.op.capitulos.forEach((el, i) => {
      const entra = c[i].entra.toFixed(3);
      const sai = (i < 4 ? c[i + 1].entra : 0).toFixed(3);
      // Escrever só o que mudou evita recalcular estilo com a página parada.
      if (this.marcados[i] === entra + sai) return;
      this.marcados[i] = entra + sai;
      el.style.setProperty('--entra', entra);
      el.style.setProperty('--sai', sai);
    });
    this.op.raiz.dataset.cena = String(passa > 0.5 ? proximo : atual);
    const pulo = Math.sin(passa * Math.PI) ** 2;

    // --- Molar: abertura e implante
    const ir = suave(c[1].entra, 0.05, 1);
    const sai = c[2].entra;
    const f = c[1].fica;
    this.molar.visible = sai < 1;
    this.capsula.grupo.visible = false;
    if (this.molar.visible) {
      const giroInicial = this.op.reduzido ? 0 : (1 - saida(faixa(tempo, 0, 2.2))) * -Math.PI * 2;
      const heroi = c[0].fica;
      const esc = lerp(q.estreito ? 0.86 : 0.98, 1.16, ir) * q.escala;
      this.molar.scale.setScalar(esc);
      this.molar.position.set(
        lerp(q.estreito ? 0 : q.larguraMundo * 0.135, q.x, ir),
        lerp(q.estreito ? q.y + 0.1 : -0.1, q.y + 0.1, ir) + flutua * (1 - f) + sai * ALTURA,
        0,
      );
      this.alvo.copy(this.molar.position);
      const tampa = this.op.reduzido ? 1 : saida(faixa(tempo, 0.5, 2.6));
      const parte = suave(heroi * 0.45 + ir * 0.75, 0.25, 0.85);
      this.capsula.grupo.position.copy(this.molar.position).y -= 0.28 * esc;
      this.capsula.grupo.scale.setScalar(esc);
      this.capsula.posar(tampa * (0.8 + heroi * 0.4), parte, -0.35 + sx * 0.25 + tempo * 0.05);
      this.molar.rotation.set(
        lerp(0.3 - heroi * 0.1, 0.16, ir) + sy * 0.12,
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
    if (!this.arcada.visible) {
      // Mergulha no dente na passagem e chega perto da rosca enquanto ela gira.
      this.mergulho = pulo * 0.42 + Math.sin(suave(f, 0.05, 0.5) * Math.PI) * 0.16;
      this.posarAmbiente(atual, proximo, passa, c[atual].fica, tempo);
      return;
    }

    // A lente voa até a frente do dente, para alinhada, encosta e se funde a ele.
    // Com movimento reduzido fica a cena da lente alinhada, a que explica tudo.
    const lf = this.op.reduzido ? 0.46 : c[2].fica;
    const voo = 1 - suave(lf, 0, 0.36);
    const assenta = suave(lf, 0.46, 0.68);
    const toque = Math.sin(faixa(lf, 0.62, 0.84) * Math.PI);
    const funde = suave(lf, 0.76, 0.94);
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
        q.estreito ? q.y - 0.7 * escArco : -1.16 * escArco,
        abreArco,
      ) -
        (1 - entraLente) * ALTURA,
      0,
    );
    const giroLente =
      lerp(lerp(-1, -0.5, voo), 0.3, suave(lf, 0.64, 1)) - toque * 0.06 + (1 - entraLente) * -1.4;
    const giroClaro = lerp(giroLente, lerp(0.42, -0.3, claro), paraEsq);
    this.arcada.rotation.set(
      lerp(0.05, lerp(0.26, 0.1, suave(orto, 0, 0.8)), abreArco) + sy * 0.1,
      lerp(giroClaro, lerp(-0.42, 0.22, suave(orto, 0, 1)), abreArco) + sx * 0.22,
      0,
    );

    this.alvo.set(
      lerp(xSolo, 0, abreArco),
      lerp(q.y, q.estreito ? q.y : 0, abreArco) - (1 - entraLente) * ALTURA * 0.5,
      0,
    );
    const perto = Math.sin(suave(lf, 0.2, 1) * Math.PI) * 0.22 * (1 - paraEsq);
    const varredura = Math.sin(faixa(claro, 0.05, 0.85) * Math.PI) * 0.14 * (1 - abreArco);
    this.mergulho =
      perto + varredura + (passa < 1 && atual > 1 ? pulo * 0.22 : 0) + suave(orto, 0.6, 1) * 0.07;
    this.posarAmbiente(atual, proximo, passa, c[atual].fica, tempo);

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

    // Lente de porcelana, no espaço do dente: +z é a direção em que ela encaixa.
    const u = this.incisivo.uniformes;
    const solta = 1 - assenta;
    const paira = Math.sin(tempo * 1.1) * 0.025 * solta;
    const adere = suave(lf, 0.66, 0.8);
    this.faceta.visible = lf > 0 && funde < 1 && paraEsq < 1;
    this.faceta.position.set(
      voo * 0.7,
      voo * 3.2 + paira + adere * 0.05,
      solta * (q.estreito ? 0.62 : 1.05) + voo * 0.5 - adere * 0.03,
    );
    // Enquanto paira, vira de leve para o brilho correr pela face.
    const brilho = solta * 0.4 * (1 - 1.6 * faixa(lf, 0.32, 0.6));
    this.faceta.rotation.set(solta * 0.07 + voo * 0.9, voo * -3.4 + brilho, voo * 0.7);
    // Assentada, encolhe a espessura dela para dentro do dente e some sem contorno.
    this.faceta.scale.set(1 - adere * 0.15, 1 - adere * 0.06, 1 - adere * 0.06);
    this.porcelana.opacity = faixa(lf, 0, 0.1) * (1 - funde) * (1 - paraEsq);
    this.porcelana.color.lerpColors(PORCELANA, ESMALTE, adere);
    this.porcelana.emissiveIntensity = toque * 0.16;

    // Clareamento: a faixa de luz desce do colo até a borda.
    const varre = suave(claro, 0.1, 0.78);
    u.uFaixa.value = lerp(1.2, -0.25, varre);
    u.uFaixaForca.value = Math.sin(varre * Math.PI) ** 0.5 * (1 - abreArco);
    u.uMancha.value = lerp(lerp(0.95, 0, suave(lf, 0.64, 0.78)), 1.15, paraEsq) * (1 - abreArco);
    u.uColo.value = lerp(1.02, 1.6, suave(abreArco, 0.2, 0.8));
    u.uCorte.value = lerp(2.4, 1.4, suave(abreArco, 0.1, 0.6));
    this.halo.forca.value = u.uFaixaForca.value * paraEsq;
    this.halo.malha.visible = this.halo.forca.value > 0.01;
    this.halo.malha.position.set(0, u.uFaixa.value, 0.6);
    this.halo.malha.rotation.y = -this.arcada.rotation.y;
    this.op.capitulos[3]?.style.setProperty('--clareado', varre.toFixed(3));

    const gengiva = suave(abreArco, 0.45, 1);
    this.gengiva.visible = gengiva > 0;
    this.gengiva.position.y = (1 - gengiva) * 5;
    const veste = suave(orto, 0.6, 0.9);
    this.alinhador.visible = veste > 0;
    this.alinhador.position.set(0, (1 - veste) * -2.2, (1 - veste) * 1.4);
    this.alinhador.rotation.x = (1 - veste) * 0.6;
    this.alinhadorMat.opacity = faixa(veste, 0, 0.3);
  }

  private posarFinal(tempo: number) {
    const q = this.quadroAtual();
    const { sx, sy } = this.ponteiro;
    this.arcada.visible = false;
    this.molar.visible = true;
    this.raiz.visible = true;
    this.raiz.position.y = 0;
    this.raiz.rotation.z = 0;
    this.coroa.position.y = 0;
    this.parafuso.visible = false;
    this.pilar.visible = false;
    // Chega subindo e girando sempre que a seção entra na tela.
    const falta = this.op.reduzido ? 0 : 1 - saida(faixa(tempo - this.chegada, 0, 1.8));
    const flutua = Math.sin(tempo * 0.9) * 0.06;
    this.molar.scale.setScalar((q.estreito ? 0.98 : 1.36 * q.escala) * (1 - falta * 0.25));
    this.molar.position.set(0, (q.estreito ? -0.75 : -0.3) + flutua - falta * 1.6, 0);
    this.alvo.copy(this.molar.position);
    this.mergulho = 0;
    this.posarAmbiente(5, 5, 0, 0, tempo);
    this.capsula.grupo.visible = false;
    this.molar.rotation.set(0.24 + sy * 0.2, -0.5 + tempo * 0.22 + sx * 0.6 - falta * 4, 0.12);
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
    this.ambiente.destruir();
    this.cena.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    });
    this.renderer.dispose();
  }
}
