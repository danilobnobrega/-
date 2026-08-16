// Escala tipografica compartilhada por todas as secoes — antes cada
// arquivo de conteudo inventava seus proprios fontSize/cor ad hoc (0.09
// aqui, 0.085 ali, sem relacao entre si). Qualquer texto novo usa um
// desses papeis nomeados, nao um numero solto.
export const TYPE = {
  eyebrow: { fontSize: 0.09, letterSpacing: 0.25 },
  // titulo de maior peso da pagina — so Hero e CTA usam (ver DisplayTitle).
  display: { fontSize: 0.44, lineHeight: 1.05 },
  // titulo de secao (Metodo, Como Funciona, Depoimentos, Planos).
  heading: { fontSize: 0.34, lineHeight: 1.08 },
  body: { fontSize: 0.085, lineHeight: 1.4 },
  caption: { fontSize: 0.06, lineHeight: 1.3 },
} as const;

export const COLOR = {
  eyebrow: "#c98a4b",
  eyebrowBright: "#e0a262",
  display: "#f2ede2",
  displayShadow: "#2a1c10",
  body: "#bdb6a8",
  bodyMuted: "#8b8579",
} as const;

export const FONT_DISPLAY = "/fonts/big-shoulders-800.woff";
