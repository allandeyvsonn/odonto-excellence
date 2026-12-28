import * as THREE from 'three';

/** Onde a foto fica na tela e para que lado ela some no escuro. */
interface Janela {
  /** Começo e fim da foto na horizontal (0 a 1). */
  x: [number, number];
  /** -1: some à esquerda. 1: some à direita. 0: ocupa tudo. */
  lado: -1 | 0 | 1;
  exposicao: number;
  luz: string;
}

export const AMBIENTES = ['abertura', 'implantes', 'lentes', 'clareamento', 'ortodontia', 'final'];

const JANELAS: Janela[] = [
  { x: [0.14, 1], lado: -1, exposicao: 0.8, luz: '#19d8b6' },
  { x: [0.2, 1], lado: -1, exposicao: 0.78, luz: '#5fd0e6' },
  { x: [0.12, 1.04], lado: -1, exposicao: 0.8, luz: '#e6b768' },
  { x: [0, 0.76], lado: 1, exposicao: 0.95, luz: '#8fdcff' },
  { x: [0, 1], lado: 0, exposicao: 0.72, luz: '#19d8b6' },
  { x: [0, 1], lado: 0, exposicao: 0.72, luz: '#19d8b6' },
];

export const LUZES = JANELAS.map((j) => new THREE.Color(j.luz));

export const RUIDO = `
float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z);
}`;

const FUNDO = `
varying vec2 vUv;
uniform sampler2D uA, uB;
uniform vec4 uJanA, uJanB;
uniform vec2 uFoco, uZoom, uPonteiro, uAlvo;
uniform float uPassa, uTempo, uAspecto, uEstreito;
uniform vec3 uLuz;
${RUIDO}

vec3 foto(sampler2D t, vec4 j, float desfoque, float zoom, vec2 uv) {
  vec2 a = mix(vec2(j.x, 0.), vec2(0., .36), uEstreito);
  vec2 b = mix(vec2(j.y, 1.), vec2(1.), uEstreito);
  vec2 r = (uv - a) / (b - a);
  float asp = uAspecto * (b.x - a.x) / (b.y - a.y);
  vec2 q = r - .5;
  if (asp > 1.6) q.y *= 1.6 / asp; else q.x *= asp / 1.6;
  q = q / zoom + .5 + uPonteiro * vec2(.012, -.008);
  float raio = desfoque * .011;
  float bias = desfoque * 2.6;
  vec3 c = texture2D(t, q, bias).rgb * 2.;
  for (int i = 0; i < 8; i++) {
    float g = float(i) * 2.39996 + .4;
    c += texture2D(t, q + vec2(cos(g), sin(g) * 1.6) * raio * (.45 + float(i) * .08), bias).rgb;
  }
  c *= j.w * .1;
  float some = j.z < 0. ? mix(.1, 1., smoothstep(.02, .55, r.x)) * smoothstep(0., .16, r.x) : j.z > 0. ? 1. - smoothstep(.42, 1., r.x) : 1.;
  some = mix(some, smoothstep(.0, .5, r.y), uEstreito);
  return c * some;
}

void main() {
  float fora = sin(clamp(uPassa, 0., 1.) * 3.14159);
  vec2 uv = vUv;

  // Passagem entre ambientes: uma lâmina de vidro que sobe entortando a imagem.
  float onda = vn(vec3(uv.x * 2.6, uv.y * 1.4, uTempo * .12)) - .5;
  float d = uPassa * 1.5 - .25 - (uv.y + onda * .3);
  float lamina = exp(-d * d * 420.) * fora;
  uv += vec2(onda, -.6) * lamina * .13;

  vec3 cor = vec3(0.);
  float mB = smoothstep(-.012, .012, d);
  if (mB < 1.) cor += foto(uA, uJanA, uFoco.x, uZoom.x, uv) * (1. - mB);
  if (mB > 0.) cor += foto(uB, uJanB, uFoco.y, uZoom.y, uv) * mB;

  // Base escura com um respiro de cor, para o preto nunca ser liso.
  vec2 p = (vUv - uAlvo) * vec2(uAspecto, 1.);
  float nevoa = vn(vec3(vUv * vec2(uAspecto, 1.) * 1.7 + uTempo * .02, uTempo * .04)) * .6
              + vn(vec3(vUv * vec2(uAspecto, 1.) * 4.1 - uTempo * .03, 7.)) * .4;
  cor += vec3(.0035, .0052, .0056);
  cor += uLuz * nevoa * nevoa * .034;
  cor *= mix(.42, 1., smoothstep(.05, .75, length(p)));
  cor += uLuz * exp(-dot(p, p) * 3.2) * .055 * (.6 + nevoa * .8);

  // Refletor do consultório: feixe que vem de cima, quebrado pela poeira.
  vec2 r = (vUv - vec2(.9, 1.16)) * vec2(uAspecto, 1.);
  float ang = atan(r.x, -r.y);
  float raios = vn(vec3(ang * 9., uTempo * .09, 2.)) * .65 + vn(vec3(ang * 27., uTempo * .14, 5.)) * .35;
  float cone = smoothstep(-1.25, -.6, ang) * (1. - smoothstep(-.35, .12, ang));
  cor += mix(vec3(1.), uLuz, .55) * raios * raios * cone * exp(-length(r) * 1.15) * .22 * (.5 + nevoa);

  cor += mix(uLuz, vec3(1.), .35) * (lamina * .05 + .55 * smoothstep(.86, 1., lamina));

  float vin = smoothstep(1.35, .35, length((vUv - .5) * vec2(1.25, 1.1)));
  cor *= mix(.35, 1., vin);
  cor += (h31(vec3(gl_FragCoord.xy, fract(uTempo) * 61.)) - .5) * .006;
  gl_FragColor = vec4(max(cor, 0.), 1.);
  #include <colorspace_fragment>
}`;

const vazio = () => {
  const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  t.needsUpdate = true;
  return t;
};

/** Tudo o que envolve a peça: foto do consultório, feixe de luz e poeira. */
export class Ambiente {
  readonly luz = { value: LUZES[0].clone() };
  readonly grupo = new THREE.Group();
  private fotos: THREE.Texture[] = AMBIENTES.map(vazio);
  private u;
  private poeira: THREE.ShaderMaterial;
  private vivo = true;

  constructor(estreito: boolean) {
    this.u = {
      uA: { value: this.fotos[0] },
      uB: { value: this.fotos[1] },
      uJanA: { value: new THREE.Vector4() },
      uJanB: { value: new THREE.Vector4() },
      uFoco: { value: new THREE.Vector2() },
      uZoom: { value: new THREE.Vector2(1, 1) },
      uPonteiro: { value: new THREE.Vector2() },
      uAlvo: { value: new THREE.Vector2(0.5, 0.5) },
      uPassa: { value: 0 },
      uTempo: { value: 0 },
      uAspecto: { value: 1 },
      uEstreito: { value: 0 },
      uLuz: this.luz,
    };
    const fundo = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: this.u,
        vertexShader:
          'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }',
        fragmentShader: FUNDO,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    fundo.renderOrder = -10;
    fundo.frustumCulled = false;

    const n = estreito ? 46 : 110;
    const pos = new Float32Array(n * 3);
    const dado = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const perto = i % 7 === 0;
      pos[i * 3] = (Math.random() - 0.5) * 13;
      pos[i * 3 + 1] = Math.random() * 9;
      pos[i * 3 + 2] = perto ? 3 + Math.random() * 6 : -5 + Math.random() * 8;
      dado[i * 2] = perto ? 0.09 + Math.random() * 0.16 : 0.02 + Math.random() * 0.045;
      dado[i * 2 + 1] = Math.random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aDado', new THREE.BufferAttribute(dado, 2));
    this.poeira = new THREE.ShaderMaterial({
      uniforms: {
        uTempo: this.u.uTempo,
        uLuz: this.luz,
        uRolagem: { value: 0 },
        uPixels: { value: 1 },
      },
      vertexShader: `
        attribute vec2 aDado; uniform float uTempo, uRolagem, uPixels; varying vec3 vD;
        void main(){
          vec3 p = position;
          float s = aDado.y * 6.283;
          p.x += sin(uTempo * .13 + s) * .5;
          p.y = mod(p.y + uTempo * (.03 + aDado.y * .05) + uRolagem * (.7 + (p.z + 5.) * .16), 9.) - 4.5;
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          float perto = smoothstep(.06, .1, aDado.x);
          vD = vec3(perto, aDado.y, (.55 + .45 * sin(uTempo * (.4 + aDado.y) + s)) * smoothstep(4.5, 3.4, abs(p.y)));
          gl_PointSize = clamp(aDado.x * uPixels / -mv.z, 1.5, 160.);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 uLuz; varying vec3 vD;
        void main(){
          float r = length(gl_PointCoord - .5) * 2.;
          float grao = exp(-r * r * 3.2) * .3;
          float bokeh = smoothstep(1., .88, r) * (.35 + .65 * smoothstep(.4, .95, r)) * .085;
          vec3 c = vD.y > .72 ? vec3(1., .78, .42) : vD.y > .4 ? uLuz : vec3(1.);
          gl_FragColor = vec4(c, mix(grao, bokeh, vD.x) * vD.z);
          #include <colorspace_fragment>
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const pontos = new THREE.Points(geo, this.poeira);
    pontos.frustumCulled = false;
    pontos.renderOrder = 5;
    this.grupo.add(fundo, pontos);
  }

  /** Carrega as fotos do ambiente atual primeiro e as demais em seguida. */
  async carregar(primeiras: number[]) {
    const loader = new THREE.TextureLoader();
    const trazer = async (i: number) => {
      const t = await loader.loadAsync(`/ambiente/${AMBIENTES[i]}.webp`);
      if (!this.vivo) return t.dispose();
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
      this.fotos[i].dispose();
      this.fotos[i] = t;
    };
    await Promise.all(primeiras.map(trazer));
    void Promise.allSettled(
      AMBIENTES.map((_, i) => i)
        .filter((i) => !primeiras.includes(i))
        .map(trazer),
    );
  }

  medir(largura: number, altura: number, dpr: number, fov: number, estreito: boolean) {
    this.u.uAspecto.value = largura / altura;
    this.u.uEstreito.value = estreito ? 1 : 0;
    this.poeira.uniforms.uPixels.value =
      (altura * dpr) / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  }

  /** `de` → `para` conforme `passa`. `fica` é o avanço dentro do ambiente `de`. */
  posar(o: {
    de: number;
    para: number;
    passa: number;
    fica: number;
    tempo: number;
    rolagem: number;
    ponteiro: { sx: number; sy: number };
    alvo: { x: number; y: number };
  }) {
    const u = this.u;
    const jan = (v: THREE.Vector4, i: number) => {
      const j = JANELAS[i];
      v.set(j.x[0], j.x[1], j.lado, j.exposicao);
    };
    jan(u.uJanA.value, o.de);
    jan(u.uJanB.value, o.para);
    u.uA.value = this.fotos[o.de];
    u.uB.value = this.fotos[o.para];
    u.uPassa.value = o.passa;
    // O foco sai da foto e vai para a peça enquanto o tratamento acontece.
    const foco = (t: number) => 0.12 + 0.6 * THREE.MathUtils.smoothstep(t, 0, 0.35);
    u.uFoco.value.set(foco(o.fica) + o.passa * 0.25, 0.12 + (1 - o.passa) * 0.25);
    u.uZoom.value.set(1.04 + o.fica * 0.1 + o.passa * 0.3, 1.04 + (1 - o.passa) * 0.22);
    u.uPonteiro.value.set(o.ponteiro.sx, o.ponteiro.sy);
    u.uAlvo.value.set(o.alvo.x, o.alvo.y);
    u.uTempo.value = o.tempo;
    this.poeira.uniforms.uRolagem.value = o.rolagem;
    this.luz.value
      .copy(LUZES[o.de])
      .lerp(LUZES[o.para], THREE.MathUtils.smoothstep(o.passa, 0.2, 0.8));
  }

  destruir() {
    this.vivo = false;
    this.fotos.forEach((t) => t.dispose());
    this.grupo.traverse((o) => {
      if (o instanceof THREE.Points) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
  }
}
