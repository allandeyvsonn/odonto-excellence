import * as THREE from 'three';

export const RAIO = 1.72;
const GOMOS = 20;

/** Meia cápsula de vidro canelado, oca, com a borda arredondada. */
function meia() {
  const voltas = 320;
  const perfil: [number, number, number][] = [];
  const passos = 34;
  const parede = 0.085;
  // [ângulo a partir do polo, raio, força da canelura]
  for (let i = 0; i <= passos; i++) perfil.push([(i / passos) * 1.5, RAIO, 1]);
  for (let i = 1; i < 8; i++) {
    const a = (i / 8) * Math.PI;
    const lado = Math.cos(a);
    perfil.push([1.5 + Math.sin(a) * 0.035, RAIO - parede / 2 + (lado * parede) / 2, 1]);
  }
  for (let i = passos; i >= 0; i--) perfil.push([(i / passos) * 1.5, RAIO - parede, 0.85]);

  const pos: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= voltas; j++) {
    const t = (j / voltas) * Math.PI * 2;
    // Canelura de arcos convexos, como vidro prensado.
    const arco = Math.abs(Math.cos((t * GOMOS) / 2)) ** 0.75 - 0.6;
    for (const [phi, r, k] of perfil) {
      const abre = Math.sin(phi) ** 1.4;
      const raio = r * (1 + arco * 0.085 * abre * k);
      pos.push(
        Math.sin(phi) * Math.cos(t) * raio,
        -Math.cos(phi) * raio * 0.86,
        Math.sin(phi) * Math.sin(t) * raio,
      );
    }
  }
  const m = perfil.length;
  for (let j = 0; j < voltas; j++) {
    for (let i = 0; i < m - 1; i++) {
      const a = j * m + i;
      idx.push(a, a + 1, a + m, a + 1, a + m + 1, a + m);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** Cápsula que guarda o dente na abertura e na chamada final. */
export class Capsula {
  readonly grupo = new THREE.Group();
  private dobradica = new THREE.Group();
  private baixo: THREE.Mesh;
  private cima: THREE.Mesh;

  constructor() {
    const geo = meia();
    const material = new THREE.MeshPhysicalMaterial({
      color: '#f4fffc',
      roughness: 0.04,
      transmission: 1,
      thickness: 0.22,
      ior: 1.32,
      dispersion: 2.5,
      iridescence: 1,
      iridescenceIOR: 1.7,
      specularIntensity: 1,
      envMapIntensity: 1.7,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      side: THREE.FrontSide,
    });
    // A película muda de espessura ao longo do vidro: é o que faz as cores correrem.
    material.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocal = position;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLocal;')
        .replace(
          '#include <lights_physical_fragment>',
          `#include <lights_physical_fragment>
          float giro = atan(vLocal.z, vLocal.x);
          material.iridescenceThickness = 400. + 210. * sin(vLocal.y * 3.4 + sin(giro * 3.) * 1.3) + 60. * cos(giro * ${GOMOS}.);`,
        )
        .replace(
          '#include <opaque_fragment>',
          `float fio = pow(1. - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.5);
          vec3 pele = .5 + .5 * cos(6.283 * (vec3(0., .33, .67) + vLocal.y * .55 + giro * .32 + fio * .6));
          outgoingLight += mix(vec3(.55,.95,.88), pele, .6) * (fio * .34 + .022);
          #include <opaque_fragment>`,
        );
    };
    this.baixo = new THREE.Mesh(geo, material);
    this.cima = new THREE.Mesh(geo, material);
    this.cima.rotation.x = Math.PI;
    this.dobradica.add(this.cima);
    this.grupo.add(this.baixo, this.dobradica);
  }

  /** abre: 0 fechada, 1 aberta. parte: 1 com as metades fora da tela. */
  posar(abre: number, parte: number, giro: number) {
    // A tampa gira em torno de uma dobradiça na borda de trás.
    const a = -abre * 0.92 - parte * 0.5;
    this.dobradica.position.set(0, parte * 5.2, -RAIO);
    this.dobradica.rotation.x = a;
    this.cima.position.z = RAIO;
    this.baixo.position.y = -parte * 5;
    this.baixo.rotation.x = parte * 0.5;
    this.grupo.rotation.set(0.14, giro, 0);
    this.grupo.visible = parte < 1;
  }
}
