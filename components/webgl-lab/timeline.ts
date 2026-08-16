import { createContext, useContext, type RefObject } from "react";

// Estado vivo da timeline de scroll: escrito uma vez por frame pela camera
// (ScrollDrivenCamera) e lido por qualquer secao que precise saber "o
// quanto estou em foco agora" — fica em ref (nao state) pra nenhuma leitura
// causar re-render React a cada frame de scroll.
export type TimelineState = {
  /** progresso global do scroll virtual inteiro, 0 a 1 */
  global: number;
  /** progresso continuo em "unidades de secao": 0 = inicio da secao 0,
   *  N-1 = fim da ultima secao. floor() da o indice da secao "corrente". */
  segment: number;
  /** derivada suavizada de `global` por segundo — usada pra reagir a
   *  scroll rapido (chromatic aberration, distorcao de transicao) sem
   *  tremer a cada frame como a derivada crua faria. */
  velocity: number;
};

export const TimelineContext = createContext<RefObject<TimelineState> | null>(null);

export function useTimeline(): RefObject<TimelineState> {
  const ctx = useContext(TimelineContext);
  if (!ctx) {
    throw new Error("useTimeline precisa estar dentro de TimelineContext.Provider");
  }
  return ctx;
}

// "Foco" (0 a 1) de uma secao especifica: 1 quando o segmento continuo da
// camera esta exatamente no keyframe dela (segment === index), caindo pra
// 0 conforme o scroll se afasta em qualquer direcao. E uma curva em forma
// de sino centrada na propria secao — nao um intervalo [index, index+1] —
// entao a secao 0 ja nasce em foco total no topo da pagina (nao existe
// "antes" dela) e a ultima secao permanece em foco ao chegar no fim do
// scroll (nao existe "depois" pra desvanecer).
export function sectionFocus(segment: number, index: number, falloff = 0.85): number {
  const distance = Math.abs(segment - index);
  return 1 - Math.min(Math.max(distance / falloff, 0), 1);
}

// Progresso 0 a 1 dentro de uma janela de largura `width` centrada no
// keyframe da secao — diferente de sectionFocus (que e um sino simetrico
// pra fade/escala), este e uma rampa direcional: usado por conteudo com
// estado que so "acumula" enquanto a secao esta em foco (ex: quantas
// anilhas ja carregaram na barra), nao algo que deveria recuar ao sair.
export function sectionRangeProgress(segment: number, index: number, width = 1): number {
  const t = (segment - (index - width / 2)) / width;
  return Math.min(Math.max(t, 0), 1);
}
