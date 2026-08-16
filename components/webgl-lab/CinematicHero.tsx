"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text, ScrollControls, useScroll } from "@react-three/drei";
import { EffectComposer, Vignette, Noise, wrapEffect } from "@react-three/postprocessing";
import { BlendFunction, Effect } from "postprocessing";
import * as THREE from "three";
import PlateParticles from "./PlateParticles";

// Distância (em unidades de mundo) que a câmera percorre entre a Hero e a
// segunda cena — não existe "altura de seção" real aqui, é tudo a mesma
// cena WebGL persistente; rolar a página move a câmera por esse eixo.
const WORLD_TRAVEL = 6;
const SCENE_TWO_Y = -WORLD_TRAVEL;

// Efeito de distorção customizado: em vez de reamostrar a cena com um
// deslocamento fixo, a função "mainUv" (nome reconhecido pelo pipeline da
// lib postprocessing) empurra a coordenada de UV usada para amostrar a
// cena, na direção radial a partir do mouse — isso "arrasta" visualmente
// o que está por baixo, como se o cursor pressionasse a tela.
const distortionFragmentShader = /* glsl */ `
  uniform vec2 uMouse;
  uniform float uStrength;
  uniform float uTime;
  uniform float uAspect;
  uniform float uZoneTop;
  uniform float uZoneBottom;
  uniform float uZoneFade;

  void mainUv(inout vec2 uv) {
    // Máscara por posição real de tela: nenhum pixel fora da faixa
    // vertical [uZoneBottom, uZoneTop] pode ser distorcido, mesmo que a
    // queda de raio do cursor geometricamente alcance até ali — garante
    // que o parágrafo de leitura nunca é afetado, não importa a distância.
    float zoneMask = smoothstep(uZoneBottom - uZoneFade, uZoneBottom + uZoneFade, uv.y)
      * (1.0 - smoothstep(uZoneTop - uZoneFade, uZoneTop + uZoneFade, uv.y));

    vec2 aspectUv = vec2((uv.x - uMouse.x) * uAspect, uv.y - uMouse.y);
    float dist = length(aspectUv);
    float falloff = smoothstep(0.42, 0.0, dist);
    vec2 dir = normalize(aspectUv + 1e-5);
    float ripple = sin(dist * 28.0 - uTime * 3.0) * 0.5 + 0.5;
    uv += dir * falloff * zoneMask * uStrength * ripple;
  }
`;

class CursorDistortionEffect extends Effect {
  constructor({ strength = 0.05 }: { strength?: number } = {}) {
    super("CursorDistortionEffect", distortionFragmentShader, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ["uMouse", new THREE.Uniform(new THREE.Vector2(0.5, 0.5))],
        ["uStrength", new THREE.Uniform(strength)],
        ["uTime", new THREE.Uniform(0)],
        ["uAspect", new THREE.Uniform(1)],
        ["uZoneTop", new THREE.Uniform(1)],
        ["uZoneBottom", new THREE.Uniform(0)],
        ["uZoneFade", new THREE.Uniform(0.05)],
      ]),
    });
  }

  update(_renderer: THREE.WebGLRenderer, _inputBuffer: unknown, deltaTime: number) {
    const time = this.uniforms.get("uTime")!;
    time.value += deltaTime;
  }
}

const CursorDistortion = wrapEffect(CursorDistortionEffect);

// Regra combinada: a distorção só existe sobre elementos curtos e
// decorativos (eyebrow + título) — nunca sobre o parágrafo de leitura.
// A faixa vertical real ocupada por esses dois textos é projetada pra
// espaço de tela a cada quadro e mandada pro shader via uZoneTop/
// uZoneBottom — é o shader (não a posição do mouse) que decide se um
// pixel pode ser distorcido, então nem a queda de raio do efeito
// consegue vazar geometricamente pro parágrafo.
const HOT_ZONE_TOP_WORLD_Y = 1.35;
const HOT_ZONE_BOTTOM_WORLD_Y = -0.15;

// Rastreia o mouse em coordenadas normalizadas de tela (0 a 1, origem no
// topo-esquerdo) e escreve direto no uniform do efeito via ref — sem
// useState, pra não causar re-render do componente React a cada movimento.
function MouseDrivenDistortion() {
  const effectRef = useRef<CursorDistortionEffect>(null);
  const { size, camera } = useThree();

  useEffect(() => {
    function handleMove(e: PointerEvent) {
      if (!effectRef.current) return;
      const x = e.clientX / window.innerWidth;
      const y = 1 - e.clientY / window.innerHeight;
      const mouseUniform = effectRef.current.uniforms.get("uMouse")!;
      (mouseUniform.value as THREE.Vector2).set(x, y);
    }
    window.addEventListener("pointermove", handleMove);
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  useFrame(() => {
    const effect = effectRef.current;
    if (!effect) return;
    const aspectUniform = effect.uniforms.get("uAspect")!;
    aspectUniform.value = size.width / size.height;

    const topNdc = new THREE.Vector3(0, HOT_ZONE_TOP_WORLD_Y, camera.position.z - 7)
      .project(camera).y;
    const bottomNdc = new THREE.Vector3(0, HOT_ZONE_BOTTOM_WORLD_Y, camera.position.z - 7)
      .project(camera).y;
    // Clamp + garante top >= bottom: conforme a câmera se afasta da Hero
    // (rolando pra próxima cena), a projeção pode inverter ou sair muito
    // da faixa -1..1 — smoothstep com edge0 > edge1 é comportamento
    // indefinido no shader, então nunca deixamos isso acontecer.
    const top = THREE.MathUtils.clamp((topNdc + 1) / 2, -0.5, 1.5);
    const bottom = THREE.MathUtils.clamp((bottomNdc + 1) / 2, -0.5, 1.5);
    effect.uniforms.get("uZoneTop")!.value = Math.max(top, bottom);
    effect.uniforms.get("uZoneBottom")!.value = Math.min(top, bottom);
  });

  return <CursorDistortion ref={effectRef} strength={0.045} />;
}

function HeroText() {
  return (
    <group position={[0, 0, 0]}>
      <Text
        position={[0, 1.25, 0]}
        fontSize={0.09}
        letterSpacing={0.25}
        color="#c98a4b"
        anchorX="center"
        anchorY="middle"
      >
        CONSULTORIA ONLINE — ALTO RENDIMENTO
      </Text>
      <Text
        position={[0, 0.35, 0]}
        fontSize={0.48}
        lineHeight={1.05}
        maxWidth={5.2}
        textAlign="center"
        color="#f2ede2"
        anchorX="center"
        anchorY="middle"
        font="/fonts/big-shoulders-800.woff"
      >
        TREINE COMO QUEM{"\n"}JÁ CHEGOU NO TOPO.
      </Text>
      <Text
        position={[0, -0.85, 0]}
        fontSize={0.085}
        lineHeight={1.4}
        maxWidth={3.8}
        textAlign="center"
        color="#bdb6a8"
        anchorX="center"
        anchorY="middle"
      >
        Preparação física online para atletas competitivos, guiada por um
        campeão mundial de powerlifting.
      </Text>
    </group>
  );
}

// Segunda cena — prova de que o scroll virtual carrega conteúdo real de
// outra seção da página (aqui, um trecho de "O Método") na mesma cena
// WebGL persistente, sem nenhuma seção HTML separada por baixo.
function MethodPreviewText() {
  return (
    <group position={[0, SCENE_TWO_Y, 0]}>
      <Text
        position={[0, 0.9, 0]}
        fontSize={0.09}
        letterSpacing={0.25}
        color="#c98a4b"
        anchorX="center"
        anchorY="middle"
      >
        O MÉTODO
      </Text>
      <Text
        position={[0, 0.05, 0]}
        fontSize={0.42}
        lineHeight={1.05}
        maxWidth={5.4}
        textAlign="center"
        color="#f2ede2"
        anchorX="center"
        anchorY="middle"
        font="/fonts/big-shoulders-800.woff"
      >
        RAIZ É SOBRE{"\n"}FUNDAMENTO, NÃO ATALHO.
      </Text>
    </group>
  );
}

// Move a câmera ao longo do eixo Y conforme o progresso de scroll virtual
// (0 a 1, fornecido pelo ScrollControls) — não existe altura de página
// real aqui, é a câmera que percorre um "mundo" fixo onde cada cena tem
// sua posição própria.
function ScrollDrivenCamera() {
  const scroll = useScroll();
  const { camera } = useThree();

  useFrame(() => {
    const offset = scroll.offset;
    camera.position.y = -offset * WORLD_TRAVEL;
    camera.lookAt(0, camera.position.y, 0);
  });

  return null;
}

function LabScene() {
  return (
    <>
      <ScrollDrivenCamera />
      <PlateParticles count={140} />
      <HeroText />
      <MethodPreviewText />
      <EffectComposer>
        <MouseDrivenDistortion />
        <Vignette eskil={false} offset={0.25} darkness={0.9} />
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.12} />
      </EffectComposer>
    </>
  );
}

export default function CinematicHero() {
  return (
    <div className="relative h-screen w-full bg-carbon">
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: true }}
        camera={{ position: [0, 0, 7], fov: 30 }}
      >
        <color attach="background" args={["#151310"]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[2, 3, 4]} intensity={1.2} color="#fff3e0" />
        <pointLight position={[-2, -1.5, 1]} intensity={0.6} color="#d98a52" />
        <ScrollControls pages={2} damping={0.2}>
          <LabScene />
        </ScrollControls>
      </Canvas>

      {/* Espelho invisível pra SEO/acessibilidade — mesmo conteúdo do
          texto 3D acima, lido por leitores de tela e indexado por buscadores,
          já que o texto renderizado em WebGL não existe como DOM real. */}
      <div className="sr-only">
        <span>CONSULTORIA ONLINE — ALTO RENDIMENTO</span>
        <h1>Treine como quem já chegou no topo.</h1>
        <p>
          Preparação física online para atletas competitivos, guiada por um
          campeão mundial de powerlifting.
        </p>
        <span>O MÉTODO</span>
        <h2>Raiz é sobre fundamento, não atalho.</h2>
      </div>
    </div>
  );
}
