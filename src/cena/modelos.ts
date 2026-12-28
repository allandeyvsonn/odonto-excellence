import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export type NomePeca =
  | 'coroa'
  | 'raiz'
  | 'parafuso'
  | 'pilar'
  | 'central'
  | 'lateral'
  | 'canino'
  | 'premolar'
  | 'premolar2'
  | 'faceta'
  | 'alinhador'
  | 'gengiva';

export type Pecas = Record<NomePeca, THREE.BufferGeometry>;

/** Carrega o GLB e desfaz a quantização, para as peças ficarem em unidades reais. */
export async function carregarPecas(url: string): Promise<Pecas> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.loadAsync(url);
  scene.updateMatrixWorld(true);

  const pecas: Partial<Pecas> = {};
  scene.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const origem = o.geometry.attributes.position;
    const posicao = new Float32Array(origem.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < origem.count; i++) {
      v.fromBufferAttribute(origem, i)
        .applyMatrix4(o.matrixWorld)
        .toArray(posicao, i * 3);
    }
    o.geometry.setAttribute('position', new THREE.BufferAttribute(posicao, 3));
    o.geometry.computeBoundingSphere();
    pecas[o.name as NomePeca] = o.geometry;
  });
  return pecas as Pecas;
}
