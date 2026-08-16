"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  usePlateGeometry,
  usePlateMaterials,
  usePlatePhotoTexture,
  useBarTexture,
} from "../three/plate";
import { useTimeline } from "./timeline";
import { SECTION_COUNT } from "./sections";

// O objeto hero da pagina inteira, nao so de uma secao: e o fio condutor
// literal do conceito "scroll = carregar peso" — uma anilha carrega por
// secao alcancada (nao reseta, nao e local a "Como Funciona"), do topo da
// Hero ate o CTA final. Vive na cena o tempo todo, seguindo a altura da
// camera como as camadas de particulas, mas num plano fixo atras do texto.
const PLATE_COUNT = SECTION_COUNT - 1;
const PLATE_RADIUS = 0.38;
const PLATE_DEPTH = 0.16;
const HANDLE_HALF_LENGTH = 0.55;
const SLEEVE_RADIUS = 0.085;
const RIG_SCALE = 1.6;
const RIG_Z = -2.3;

function BarbellShaft({ plateCount }: { plateCount: number }) {
  const chromeMap = useBarTexture("/textures/bar-chrome.png", 4, 1);
  const knurlMap = useBarTexture("/textures/bar-knurl.png", 4, 2);

  const sleeveLength = plateCount * PLATE_DEPTH + 0.1;
  const sleeveCenter = HANDLE_HALF_LENGTH + sleeveLength / 2 - 0.05;

  const sleeveMaterials = useMemo(
    () => [
      new THREE.MeshStandardMaterial({
        map: chromeMap,
        color: chromeMap ? "#ffffff" : "#c7c7c2",
        metalness: 0.9,
        roughness: 0.15,
      }),
      new THREE.MeshStandardMaterial({ color: "#d8d8d4", metalness: 0.9, roughness: 0.15 }),
      new THREE.MeshStandardMaterial({ color: "#d8d8d4", metalness: 0.9, roughness: 0.15 }),
    ],
    [chromeMap],
  );

  return (
    <>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, HANDLE_HALF_LENGTH * 2, 24]} />
        <meshStandardMaterial
          map={knurlMap}
          color={knurlMap ? "#ffffff" : "#2a2620"}
          metalness={0.6}
          roughness={0.55}
        />
      </mesh>
      {[-sleeveCenter, sleeveCenter].map((x) => (
        <mesh
          key={x}
          position={[x, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          material={sleeveMaterials}
        >
          <cylinderGeometry args={[SLEEVE_RADIUS, SLEEVE_RADIUS, sleeveLength, 24]} />
        </mesh>
      ))}
    </>
  );
}

function Collar({ targetX, visible }: { targetX: number; visible: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const x = useRef(targetX);
  const scale = useRef(0.001);

  useFrame((_, delta) => {
    if (!ref.current) return;
    x.current = THREE.MathUtils.damp(x.current, targetX, 20, delta);
    ref.current.position.x = x.current;
    const targetScale = visible ? 1 : 0.001;
    scale.current = THREE.MathUtils.damp(scale.current, targetScale, 20, delta);
    ref.current.scale.setScalar(scale.current);
  });

  return (
    <group ref={ref}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.15, 0.15, 0.06, 24]} />
        <meshStandardMaterial color="#1c1a16" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

function Plate({
  x,
  loaded,
  geometry,
  materials,
}: {
  x: number;
  loaded: boolean;
  geometry: THREE.BufferGeometry;
  materials: THREE.Material[];
}) {
  const ref = useRef<THREE.Mesh>(null);
  const scale = useRef(0.001);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const target = loaded ? 1 : 0.001;
    scale.current = THREE.MathUtils.damp(scale.current, target, 20, delta);
    ref.current.scale.setScalar(scale.current);
  });

  return (
    <mesh
      ref={ref}
      position={[x, 0, 0]}
      geometry={geometry}
      material={materials}
      rotation={[0, Math.PI / 2, 0]}
    />
  );
}

export default function HeroBarbell() {
  const anchorRef = useRef<THREE.Group>(null);
  const rigRef = useRef<THREE.Group>(null);
  const timelineRef = useTimeline();
  const { camera } = useThree();
  const geometry = usePlateGeometry(PLATE_RADIUS, PLATE_RADIUS * 0.36, PLATE_DEPTH);
  const faceTexture = usePlatePhotoTexture("/textures/plate-5kg.png");
  const materials = usePlateMaterials(faceTexture);
  const [loadedSlots, setLoadedSlots] = useState(0);

  useFrame((_, delta) => {
    // Segue a altura da camera (como as camadas de particulas) — fica
    // sempre por perto em qualquer secao, sem precisar de posicao fixa
    // que so faria sentido pra uma secao especifica.
    if (anchorRef.current) {
      anchorRef.current.position.y = camera.position.y;
    }
    if (!rigRef.current) return;

    const segment = timelineRef.current.segment;
    const progress = THREE.MathUtils.clamp(segment / (SECTION_COUNT - 1), 0, 1);
    // Uma anilha carrega por secao alcancada — nao ha janela local nem
    // reset, e o progresso da timeline inteira que decide, direto.
    const slots = Math.min(PLATE_COUNT, Math.floor(segment + 0.0001));
    if (slots !== loadedSlots) setLoadedSlots(slots);

    const targetRotation = 0.3 + progress * 1.2;
    rigRef.current.rotation.y = THREE.MathUtils.damp(
      rigRef.current.rotation.y,
      targetRotation,
      2.5,
      delta,
    );
  });

  if (!faceTexture) return null;

  const collarX = HANDLE_HALF_LENGTH + loadedSlots * PLATE_DEPTH + 0.03;

  return (
    <group ref={anchorRef} position={[0, 0, RIG_Z]} scale={RIG_SCALE}>
      <group ref={rigRef} rotation={[0.08, 0.3, 0]}>
        <BarbellShaft plateCount={PLATE_COUNT} />
        {Array.from({ length: PLATE_COUNT }, (_, i) => {
          const dist = HANDLE_HALF_LENGTH + PLATE_DEPTH / 2 + i * PLATE_DEPTH;
          const loaded = i < loadedSlots;
          return (
            <group key={i}>
              <Plate x={-dist} loaded={loaded} geometry={geometry} materials={materials} />
              <Plate x={dist} loaded={loaded} geometry={geometry} materials={materials} />
            </group>
          );
        })}
        <Collar targetX={-collarX} visible={loadedSlots > 0} />
        <Collar targetX={collarX} visible={loadedSlots > 0} />
      </group>
    </group>
  );
}
