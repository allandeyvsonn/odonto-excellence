import * as THREE from 'three';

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
        'varying vec3 v; void main(){ float t = v.y*.5+.5; gl_FragColor = vec4(mix(vec3(.10,.10,.13), vec3(.62,.64,.7), t*t), 1.); }',
    }),
  );
  estudio.add(sala);

  const caixa = (w: number, h: number, pos: [number, number, number], forca: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(forca, forca, forca),
        side: THREE.DoubleSide,
      }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    estudio.add(m);
  };
  caixa(7, 9, [-9, 6, 7], 7);
  caixa(2, 12, [10, 2, 4], 9);
  caixa(9, 4, [1, 11, -1], 5);
  caixa(3, 8, [6, 1, -10], 6);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const alvo = pmrem.fromScene(estudio, 0.025, 0.1, 100);
  pmrem.dispose();
  estudio.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });
  return alvo;
}

export interface UniformesEsmalte {
  /** Cor do bloco atrás do objeto, devolvida como luz de borda. */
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
}

/**
 * Esmalte: o MeshPhysicalMaterial dá o verniz, e o trecho extra usa as cores de
 * vértice (cavidade e espessura) para sulcos, translucidez e luz rebatida.
 */
export function criarEsmalte({
  cor,
  sulco,
  fundo,
  aspereza = 0.3,
  translucido = 0.3,
  colo = 99,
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
    clearcoat: 1,
    clearcoatRoughness: 0.07,
    envMapIntensity: 0.62,
    vertexColors: true,
  });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniformes, {
      uSulco: { value: new THREE.Color(sulco) },
      uTranslucido: { value: translucido },
    });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vLocal;
        uniform vec3 uFundo, uSulco;
        uniform float uMancha, uFaixa, uFaixaForca, uTranslucido, uCorte, uColo;
        float ruido(vec3 p){ return sin(p.x*7.1+sin(p.y*5.3)*1.7)*sin(p.y*6.7+p.z*4.1)*.5+.5; }`,
      )
      .replace(
        '#include <color_fragment>',
        `if (vLocal.y > uCorte) discard;
        float cavidade = smoothstep(.05, .95, vColor.r);
        float espessura = vColor.g;
        vec3 esmalte = mix(uSulco, diffuseColor.rgb, cavidade);
        esmalte = mix(esmalte, esmalte * vec3(.80,.87,.97), uTranslucido * smoothstep(.8, .35, espessura));
        float naRaiz = smoothstep(uColo - .025, uColo + .025, vLocal.y - vLocal.x * vLocal.x * .5);
        esmalte = mix(esmalte, vec3(.80,.66,.46) * mix(.7, 1., cavidade), naRaiz * .85);
        float sujo = (1. - naRaiz) * uMancha * smoothstep(uFaixa + .05, uFaixa - .05, vLocal.y);
        float nuvem = mix(.75, 1., ruido(vLocal * 1.3)) * mix(1.25, .9, cavidade);
        esmalte = mix(esmalte, esmalte * vec3(.86,.66,.36), clamp(sujo * nuvem, 0., 1.));
        diffuseColor.rgb = esmalte;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float borda = pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 2.6);
        totalEmissiveRadiance += uFundo * borda * .42;
        totalEmissiveRadiance += diffuseColor.rgb * .1 * (1. - espessura * .6);
        float luz = exp(-pow((vLocal.y - uFaixa) / .055, 2.)) * uFaixaForca;
        totalEmissiveRadiance += vec3(.45,.68,1.) * luz * 2.2;`,
      )
      .replace(
        '#include <aomap_fragment>',
        `float oclusao = mix(.42, 1., cavidade);
        reflectedLight.indirectDiffuse *= oclusao;
        reflectedLight.directDiffuse *= mix(.7, 1., cavidade);
        reflectedLight.indirectSpecular *= oclusao;
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= oclusao;
        #endif`,
      );
  };
  return { material, uniformes };
}

export function criarTitanio() {
  return new THREE.MeshPhysicalMaterial({
    color: '#b9bec9',
    metalness: 1,
    roughness: 0.27,
    envMapIntensity: 1.05,
  });
}

/**
 * Plástico/porcelana finíssimos. Usa Fresnel no alfa em vez de transmission:
 * o canvas é transparente e a transmissão refletiria o vazio atrás dele.
 */
export function criarTransparente(cor: string, base: number, borda: number) {
  const material = new THREE.MeshPhysicalMaterial({
    color: cor,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 0.9,
    transparent: true,
    depthWrite: false,
  });
  const uniformes = { uOpacidade: { value: 1 }, uBase: { value: base } };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniformes, { uBorda: { value: borda } });
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uOpacidade, uBase, uBorda;')
      .replace(
        '#include <opaque_fragment>',
        `float fres = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.2);
        float brilho = smoothstep(.55, 1.5, dot(outgoingLight, vec3(.333)));
        diffuseColor.a = clamp(mix(uBase, uBorda, fres) + brilho * .7, 0., 1.) * uOpacidade;
        #include <opaque_fragment>`,
      );
  };
  return { material, uniformes };
}
