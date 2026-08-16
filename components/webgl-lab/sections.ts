import * as THREE from "three";

export type CameraKeyframe = {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
};

export type SectionConfig = {
  id: string;
  camera: CameraKeyframe;
};

// Espacamento vertical (em unidades de mundo) entre o conteudo de uma
// secao e o da proxima — o conteudo 3D de cada secao (ver ./content) e
// autorado em torno de y=0 e reposicionado pelo SectionReveal usando
// `camera.lookAt.y`, entao esse valor tem que continuar sendo -i*SPACING
// pra cada secao, mesmo com os enquadramentos de camera variando em tudo
// mais (x, z, fov). E o "trilho" fixo por baixo da trajetoria livre.
const SECTION_SPACING = 6;
function contentY(index: number): number {
  return -index * SECTION_SPACING;
}

// Keyframes com posicao/lookAt/fov proprios por secao — nao um offset
// vertical puro. A CatmullRomCurve3 que liga esses pontos (ver
// CinematicHero) so vira uma trajetoria curva de verdade porque cada
// ponto sai do eixo X=0: a camera orbita de um lado pro outro, aproxima e
// afasta (z) e respira o FOV conforme a "intencao" de cada cena — bem
// diferente de deslizar reto no Y.
export const SECTIONS: SectionConfig[] = [
  {
    id: "hero",
    camera: {
      position: new THREE.Vector3(0, contentY(0), 7),
      lookAt: new THREE.Vector3(0, contentY(0), 0),
      fov: 30,
    },
  },
  {
    id: "metodo",
    camera: {
      position: new THREE.Vector3(1.8, contentY(1) + 0.3, 6.2),
      lookAt: new THREE.Vector3(-0.3, contentY(1), 0),
      fov: 32,
    },
  },
  {
    id: "como-funciona",
    camera: {
      // mais aberta e afastada — precisa caber a barra 3D central atras
      // do texto, nao so o texto sozinho.
      position: new THREE.Vector3(-2.6, contentY(2) - 0.2, 9.2),
      lookAt: new THREE.Vector3(0.4, contentY(2), -1),
      fov: 36,
    },
  },
  {
    id: "depoimentos",
    camera: {
      // aperta o enquadramento — clima de intimidade pro depoimento.
      position: new THREE.Vector3(1.3, contentY(3) + 0.4, 5.2),
      lookAt: new THREE.Vector3(-0.2, contentY(3), 0),
      fov: 24,
    },
  },
  {
    id: "planos",
    camera: {
      position: new THREE.Vector3(-1.8, contentY(4), 6.8),
      lookAt: new THREE.Vector3(0.2, contentY(4), 0),
      fov: 29,
    },
  },
  {
    id: "cta",
    camera: {
      // volta pro centro, respiracao final mais lenta e proxima.
      position: new THREE.Vector3(0, contentY(5) + 0.2, 6),
      lookAt: new THREE.Vector3(0, contentY(5), 0),
      fov: 27,
    },
  },
];

export const SECTION_COUNT = SECTIONS.length;

export const SECTION_INDEX: Record<string, number> = Object.fromEntries(
  SECTIONS.map((section, i) => [section.id, i]),
);
