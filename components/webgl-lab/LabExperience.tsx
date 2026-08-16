"use client";

import { useState } from "react";
import Preloader from "@/components/Preloader";
import CinematicHero from "./CinematicHero";

// Gate de entrada: reaproveita o mesmo Preloader/PreloaderRack do site DOM
// (arco carregando anilhas + contagem) em vez de um spinner qualquer — a
// primeira impressão do experimento precisa ser tão cuidada quanto o resto.
// A cena só monta depois do preloader terminar, então o Canvas WebGL não
// compete por frame com a animação de entrada.
export default function LabExperience() {
  const [ready, setReady] = useState(false);

  return (
    <>
      {!ready && <Preloader onFinish={() => setReady(true)} />}
      {ready && <CinematicHero />}
    </>
  );
}
