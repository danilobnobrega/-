"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  usePlateGeometry,
  usePlateMaterials,
  usePlatePhotoTexture,
} from "../three/plate";

type Particle = {
  radius: number;
  phase: number;
  speed: number;
  height: number;
  bob: number;
  spin: number;
  tilt: number;
  scale: number;
};

function useParticles(count: number): Particle[] {
  return useMemo(() => {
    const particles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        radius: THREE.MathUtils.lerp(0.9, 3.6, Math.random()),
        phase: Math.random() * Math.PI * 2,
        speed: THREE.MathUtils.lerp(0.05, 0.16, Math.random()),
        height: THREE.MathUtils.lerp(-2.6, 2.6, Math.random()),
        bob: THREE.MathUtils.lerp(0.15, 0.4, Math.random()),
        spin: THREE.MathUtils.lerp(0.25, 1.1, Math.random()) * (Math.random() < 0.5 ? -1 : 1),
        tilt: Math.random() * Math.PI,
        scale: THREE.MathUtils.lerp(0.14, 0.34, Math.random()),
      });
    }
    return particles;
  }, [count]);
}

export default function PlateParticles({
  count = 140,
  depthMultiplier = 1,
  zOffset = 0,
  scaleMultiplier = 1,
}: {
  count?: number;
  /** fracao da altura da camera que esta camada acompanha — 1 = gruda na
   *  camera (nunca fica pra tras), <1 = "atrasa" e le como mais distante,
   *  >1 = "adianta" e le como mais perto. E isso que separa camadas de
   *  fundo/meio/frente em vez de tudo se mover junto no mesmo plano. */
  depthMultiplier?: number;
  zOffset?: number;
  scaleMultiplier?: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geometry = usePlateGeometry(0.78, 0.28, 0.22);
  const faceTexture = usePlatePhotoTexture("/textures/plate-5kg.png");
  const materials = usePlateMaterials(faceTexture);
  const particles = useParticles(count);
  const { viewport, camera } = useThree();
  const mouseNdc = useRef(new THREE.Vector2(0, 0));
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    function handleMove(e: PointerEvent) {
      mouseNdc.current.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1,
      );
    }
    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    // O campo de partículas segue a altura atual da câmera — não fica
    // "preso" à Hero, então continua envolvendo o usuário em qualquer
    // ponto do scroll virtual, não só na primeira cena. depthMultiplier
    // < 1 faz essa camada "atrasar" em relação à câmera real (mouseWorldY
    // abaixo continua usando a câmera de verdade) — a diferença entre as
    // duas é o parallax.
    const cameraY = camera.position.y * depthMultiplier;
    const trueCameraY = camera.position.y;
    // Aproxima a posição do mouse (NDC) pro plano z=0 da cena, usando a
    // metade visível da viewport naquela distância — suficiente pra dar
    // sensação de profundidade sem precisar de raycasting de verdade.
    const mouseWorldX = mouseNdc.current.x * viewport.width * 0.5;
    const mouseWorldY = trueCameraY + mouseNdc.current.y * viewport.height * 0.5;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const angle = p.phase + t * p.speed;
      let x = Math.cos(angle) * p.radius;
      let y = cameraY + p.height + Math.sin(t * 0.2 + p.phase) * p.bob;
      const z = Math.sin(angle) * p.radius * 0.55 - 2.2 + zOffset;

      const dx = x - mouseWorldX;
      const dy = y - mouseWorldY;
      const distSq = dx * dx + dy * dy;
      const repel = Math.min(1.1 / (distSq + 0.35), 1.1);
      x += dx * repel * 0.5;
      y += dy * repel * 0.5;

      dummy.position.set(x, y, z);
      dummy.rotation.set(p.tilt, t * p.spin, p.tilt * 0.35);
      dummy.scale.setScalar(p.scale * scaleMultiplier);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (!faceTexture) return null;

  return (
    <instancedMesh ref={meshRef} args={[geometry, materials, count]} frustumCulled={false} />
  );
}
