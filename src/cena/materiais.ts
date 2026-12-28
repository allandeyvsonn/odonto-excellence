import * as THREE from 'three';
import { RUIDO } from './ambiente';

/** Estúdio de softboxes: é ele que desenha os brilhos no esmalte e no titânio. */
export function criarEstudio(renderer: THREE.WebGLRenderer) {
  const estudio = new THREE.Scene();
  const sala = new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader:
        'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader:
        'varying vec3 v; void main(){ float t = v.y*.5+.5; gl_FragColor = vec4(mix(vec3(.028,.034,.038), vec3(.30,.33,.36), t*t), 1.); }',
    }),
  );
  estudio.add(sala);

  // Bordas suaves: um painel de quina dura denuncia o brilho como computação gráfica.
  const caixa = (
    w: number,
    h: number,
    pos: [number, number, number],
    forca: number,
    cor = '#ffffff',
  ) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        uniforms: { c: { value: new THREE.Color(cor).multiplyScalar(forca) } },
        vertexShader:
          'varying vec2 v; void main(){ v = uv*2.-1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
        fragmentShader:
          'varying vec2 v; uniform vec3 c; void main(){ vec2 e = 1. - smoothstep(.45, 1., abs(v)); gl_FragColor = vec4(c * e.x * e.y, 1.); }',
      }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    estudio.add(m);
  };
  caixa(8, 11, [-9, 7, 7], 13);
  caixa(2.6, 15, [11, 2, 3], 17, '#e8fbff');
  caixa(10, 5, [1, 12, -1], 6);
  caixa(4, 11, [7, 1, -10], 9, '#6ff0d8');
  caixa(6, 4, [-6, -7, 6], 1.3, '#ffc98a');

  const pmrem = new THREE.PMREMGenerator(renderer);
  const alvo = pmrem.fromScene(estudio, 0.018, 0.1, 100);
  pmrem.dispose();
  estudio.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  return alvo;
}

/** Direção da luz principal, usada também na luz que atravessa o esmalte. */
export const SOL = new THREE.Vector3(-3.4, 5, 4.6);

/** Relevo calculado no próprio pixel: dispensa texturas e UVs. */
const RELEVO = `${RUIDO}
varying vec3 vLocal;
vec3 relevo(vec3 n, vec3 pos, float h) {
  vec3 dx = dFdx(pos), dy = dFdy(pos);
  vec3 r1 = cross(dy, n), r2 = cross(n, dx);
  float det = dot(dx, r1);
  // Na beirada da silhueta det vai a zero: sem limite, o relevo vira pontos pretos.
  vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) / max(abs(det), 1e-8);
  g *= smoothstep(.05, .45, dot(n, normalize(-pos)));
  return normalize(n - g * min(1., .5 / max(length(g), 1e-5)));
}`;

const comPosicaoLocal = (vs: string) =>
  vs
    .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;');

/**
 * Na borda da silhueta o centro do pixel cai fora do triângulo, e cor e normal
 * extrapoladas viram pontos escuros. `centroid` mantém a leitura dentro dele.
 */
const semExtrapolar = (shader: string, etapa: 'vertex' | 'fragment') =>
  (['color', 'normal'] as const).reduce((texto, nome) => {
    const trecho = `${nome}_pars_${etapa}` as const;
    return texto.replace(
      `#include <${trecho}>`,
      THREE.ShaderChunk[trecho].replace(/varying vec/g, 'centroid varying vec'),
    );
  }, shader);

export interface UniformesEsmalte {
  /** Cor da luz do ambiente, devolvida como contorno. */
  uFundo: THREE.IUniform<THREE.Color>;
  /** 0 = esmalte claro, 1 = esmalte manchado. */
  uMancha: THREE.IUniform<number>;
  /** Altura (espaço local) da faixa de luz do clareamento. */
  uFaixa: THREE.IUniform<number>;
  uFaixaForca: THREE.IUniform<number>;
  /** Acima desta altura a peça não é desenhada (raiz escondida na gengiva). */
  uCorte: THREE.IUniform<number>;
  uColo: THREE.IUniform<number>;
}

interface OpcoesEsmalte {
  cor: string;
  sulco: string;
  fundo: THREE.IUniform<THREE.Color>;
  aspereza?: number;
  /** Translucidez azulada nas partes finas (borda incisal). */
  translucido?: number;
  /** Altura em que o esmalte vira raiz, nos dentes de peça única. */
  colo?: number;
  /** Do meio da coroa até a gengiva, o esmalte fica mais quente. */
  gola?: [number, number];
  /** Raiz: estrias verticais e acabamento fosco. */
  raiz?: boolean;
}

/**
 * Esmalte: o MeshPhysicalMaterial dá o verniz, e o trecho extra usa as cores de
 * vértice (cavidade e espessura) para sulcos, translucidez, relevo fino e a luz
 * que entra de um lado do dente e sai do outro.
 */
export function criarEsmalte({
  cor,
  sulco,
  fundo,
  aspereza = 0.3,
  translucido = 0.42,
  colo = 99,
  gola = [90, 99],
  raiz = false,
}: OpcoesEsmalte) {
  const uniformes: UniformesEsmalte = {
    uFundo: fundo,
    uMancha: { value: 0 },
    uFaixa: { value: 9 },
    uFaixaForca: { value: 0 },
    uCorte: { value: 99 },
    uColo: { value: colo },
  };
  const material = new THREE.MeshPhysicalMaterial({
    color: cor,
    roughness: aspereza,
    clearcoat: raiz ? 0.35 : 1,
    clearcoatRoughness: raiz ? 0.3 : 0.06,
    envMapIntensity: raiz ? 0.7 : 0.9,
    vertexColors: true,
  });
  material.defines = { ...material.defines, ...(raiz ? { RAIZ: '' } : {}) };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniformes, {
      uSulco: { value: new THREE.Color(sulco) },
      uTranslucido: { value: translucido },
      uGola: { value: new THREE.Vector2(...gola) },
      uSol: { value: SOL.clone().normalize() },
    });
    s.vertexShader = semExtrapolar(comPosicaoLocal(s.vertexShader), 'vertex');
    s.fragmentShader = semExtrapolar(s.fragmentShader, 'fragment')
      .replace(
        '#include <common>',
        `#include <common>
        ${RELEVO}
        uniform vec3 uFundo, uSulco, uSol;
        uniform vec2 uGola;
        uniform float uMancha, uFaixa, uFaixaForca, uTranslucido, uCorte, uColo;`,
      )
      .replace(
        '#include <color_fragment>',
        `if (vLocal.y > uCorte) discard;
        float cavidade = smoothstep(.05, .95, vColor.r);
        float espessura = vColor.g;
        float nuvem = vn(vLocal * 3.1) * .6 + vn(vLocal * 9.3) * .4;
        vec3 esmalte = diffuseColor.rgb * mix(vec3(.93,.915,.885), vec3(1.02), nuvem);
        esmalte = mix(esmalte, esmalte * vec3(.95,.86,.70), smoothstep(uGola.x, uGola.y, vLocal.y) * .75);
        esmalte = mix(uSulco, esmalte, cavidade);
        float fino = smoothstep(.8, .3, espessura);
        esmalte = mix(esmalte, esmalte * vec3(.72,.82,.93), uTranslucido * fino);
        float naRaiz = smoothstep(uColo - .025, uColo + .025, vLocal.y - vLocal.x * vLocal.x * .5);
        esmalte = mix(esmalte, vec3(.80,.66,.46) * mix(.7, 1., cavidade), naRaiz * .85);
        #ifdef RAIZ
          float estria = vn(vLocal * vec3(9., 1.6, 9.));
          esmalte *= mix(.90, 1.04, estria) * mix(vec3(1.), vec3(.93,.84,.70), vn(vLocal * vec3(4., 1.5, 4.)));
        #endif
        float sujo = (1. - naRaiz) * uMancha * smoothstep(uFaixa + .05, uFaixa - .05, vLocal.y);
        esmalte = mix(esmalte, esmalte * vec3(.86,.66,.36), clamp(sujo * mix(.75, 1.05, nuvem) * mix(1.25, .9, cavidade), 0., 1.));
        diffuseColor.rgb = esmalte;`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor *= mix(.75, 1.35, vn(vLocal * 14.));`,
      )
      .replace(
        '#include <clearcoat_normal_fragment_begin>',
        `#include <clearcoat_normal_fragment_begin>
        {
          // Periquimácias (linhas de crescimento) e ondulação do esmalte.
          float perto = 1. - smoothstep(.004, .02, fwidth(vLocal.y));
          float suaveOnda = vn(vLocal * 4.) * .010 + vn(vLocal * vec3(13., 6., 13.)) * .0013;
          #ifdef RAIZ
            float fino_ = vn(vLocal * vec3(16., 3., 16.)) * .006 + vn(vLocal * 42.) * .0009 * perto;
          #else
            float fino_ = sin(vLocal.y * 95. + vn(vLocal * 4.) * 7.) * .00009 * perto + vn(vLocal * 48.) * .00022 * perto;
          #endif
          normal = relevo(normal, -vViewPosition, suaveOnda + fino_);
          #ifdef USE_CLEARCOAT
            clearcoatNormal = relevo(clearcoatNormal, -vViewPosition, suaveOnda * .7 + fino_ * .4);
          #endif
        }`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
        {
          // Em ângulo rasante o verniz espelha o escuro de trás e risca a silhueta.
          float frente = smoothstep(.0, .35, dot(normal, normalize(vViewPosition)));
          material.clearcoat *= frente;
          material.specularF90 *= frente;
        }`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec3 olho = normalize(vViewPosition);
        float borda = pow(1. - clamp(dot(normal, olho), 0., 1.), 3.);
        float atras = smoothstep(-.35, .9, dot(normal, normalize(vec3(.75, .15, -.5))));
        totalEmissiveRadiance += uFundo * borda * (.12 + atras * 1.15) * cavidade;
        // Luz que atravessa: quente nas partes finas viradas para longe do refletor.
        float passa = pow(clamp(dot(normal, uSol) * .5 + .5, 0., 1.), 1.5);
        float contra = pow(clamp(dot(-uSol, normal) * .5 + .5, 0., 1.), 2.);
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .80, .62) * (passa * .10 + contra * .16) * (1.15 - espessura * .8) * cavidade;
        float luz = exp(-pow((vLocal.y - uFaixa) / .06, 2.)) * uFaixaForca;
        totalEmissiveRadiance += vec3(.40,.70,1.) * luz * 2.6;
        totalEmissiveRadiance += vec3(.30,.55,1.) * exp(-abs(vLocal.y - uFaixa) * 3.5) * uFaixaForca * .22;`,
      )
      .replace(
        '#include <aomap_fragment>',
        `float oclusao = mix(.34, 1., cavidade);
        reflectedLight.indirectDiffuse *= oclusao;
        reflectedLight.directDiffuse *= mix(.62, 1., cavidade);
        reflectedLight.indirectSpecular *= oclusao;
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= oclusao;
        #endif`,
      );
  };
  return { material, uniformes };
}

/** Titânio: rosca jateada e fosca, colar usinado com marcas finas de torno. */
export function criarTitanio(cor: string, fosco: number) {
  const material = new THREE.MeshPhysicalMaterial({
    color: cor,
    metalness: 1,
    roughness: fosco,
    envMapIntensity: 1.25,
  });
  material.onBeforeCompile = (s) => {
    s.vertexShader = comPosicaoLocal(s.vertexShader);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${RELEVO}`)
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor *= mix(.7, 1.4, vn(vLocal * vec3(9., 60., 9.)));`,
      )
      .replace(
        '#include <clearcoat_normal_fragment_begin>',
        `#include <clearcoat_normal_fragment_begin>
        {
          float perto = 1. - smoothstep(.004, .018, fwidth(vLocal.y));
          float torno = sin(vLocal.y * 330.) * .00006 + vn(vLocal * vec3(3., 150., 3.)) * .00014;
          float jato = vn(vLocal * 85.) * .0006;
          normal = relevo(normal, -vViewPosition, (torno + jato) * perto);
        }`,
      );
  };
  return material;
}

/** Gengiva: casca de laranja, variação de cor e película úmida. */
export function criarGengiva(fundo: THREE.IUniform<THREE.Color>) {
  const material = new THREE.MeshPhysicalMaterial({
    color: '#cf5f68',
    roughness: 0.46,
    clearcoat: 0.9,
    clearcoatRoughness: 0.16,
    envMapIntensity: 0.5,
  });
  material.onBeforeCompile = (s) => {
    s.uniforms.uFundo = fundo;
    s.uniforms.uSol = { value: SOL.clone().normalize() };
    s.vertexShader = comPosicaoLocal(s.vertexShader);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${RELEVO}\nuniform vec3 uFundo, uSol;`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float manchas = vn(vLocal * vec3(2.6, 3.4, 2.6)) * .6 + vn(vLocal * 8.) * .4;
        float veias = 1. - smoothstep(.0, .07, abs(vn(vLocal * vec3(7., 3., 7.) + vn(vLocal * 5.) * 1.6) - .5));
        float alto = smoothstep(.75, 1.9, vLocal.y);
        diffuseColor.rgb = mix(vec3(.70,.27,.27), vec3(.47,.085,.105), clamp(alto * .8 + (manchas - .5) * .55, 0., 1.));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.48,.07,.12), veias * alto * .16);`,
      )
      .replace(
        '#include <clearcoat_normal_fragment_begin>',
        `#include <clearcoat_normal_fragment_begin>
        {
          float perto = 1. - smoothstep(.006, .03, fwidth(vLocal.x) + fwidth(vLocal.y));
          float casca = vn(vLocal * 26.) * .0026 * perto + vn(vLocal * 3.2) * .012;
          normal = relevo(normal, -vViewPosition, casca);
          clearcoatNormal = relevo(clearcoatNormal, -vViewPosition, casca * .8);
        }`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float borda = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.);
        totalEmissiveRadiance += uFundo * borda * .16;
        totalEmissiveRadiance += vec3(.42,.045,.04) * pow(clamp(dot(normal, uSol) * .5 + .5, 0., 1.), 2.) * .16;`,
      );
  };
  return material;
}

/** Porcelana e plástico finos de verdade: a cena atrás aparece refratada. */
export function criarVidro(cor: string, transmissao: number, espessura: number, fio = 0) {
  const material = new THREE.MeshPhysicalMaterial({
    color: cor,
    roughness: 0.07,
    transmission: transmissao,
    thickness: espessura,
    ior: 1.5,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 0.85,
    transparent: true,
  });
  // Contorno claro: em peça tão fina, é a borda que conta que existe vidro ali.
  material.onBeforeCompile = (s) => {
    s.uniforms.uFio = { value: fio };
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uFio;')
      .replace(
        '#include <opaque_fragment>',
        `float borda = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.4);
        outgoingLight = mix(outgoingLight, vec3(.30,.80,.90), borda * uFio);
        #include <opaque_fragment>`,
      );
  };
  return material;
}

/** Halo da lâmpada de clareamento, somado por cima da cena. */
export function criarHalo() {
  const forca = { value: 0 };
  const malha = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 2.2),
    new THREE.ShaderMaterial({
      uniforms: { f: forca },
      vertexShader:
        'varying vec2 v; void main(){ v = uv*2.-1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `varying vec2 v; uniform float f;
        void main(){
          float n = exp(-v.y*v.y*900.) * exp(-v.x*v.x*5.) * .9 + exp(-v.y*v.y*16. - v.x*v.x*4.) * .22;
          gl_FragColor = vec4(vec3(.45,.74,1.) * n * f * smoothstep(1., .7, abs(v.y)), 1.);
        }`,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  );
  malha.renderOrder = 4;
  return { malha, forca };
}
