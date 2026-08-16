import { Text } from "@react-three/drei";
import { TYPE, COLOR, FONT_DISPLAY } from "./typography";

// Truque barato de "relevo": sem uma fonte convertida pra JSON (Text3D
// precisa disso, e nao temos esse asset), duplicar o texto com uma cópia
// escura levemente deslocada atrás cria a leitura de profundidade/talhe
// que texto plano sozinho não tem — o mesmo princípio de um drop-shadow,
// só que em profundidade (z) em vez de tela. Reservado pros dois títulos
// de maior peso da página (Hero e CTA); seções menores usam Text puro.
export default function DisplayTitle({
  children,
  position = [0, 0, 0],
  maxWidth = 5.4,
}: {
  children: string;
  position?: [number, number, number];
  maxWidth?: number;
}) {
  const [x, y, z] = position;
  return (
    <>
      <Text
        position={[x + 0.028, y - 0.03, z - 0.045]}
        fontSize={TYPE.display.fontSize}
        lineHeight={TYPE.display.lineHeight}
        maxWidth={maxWidth}
        textAlign="center"
        color={COLOR.displayShadow}
        anchorX="center"
        anchorY="middle"
        font={FONT_DISPLAY}
      >
        {children}
      </Text>
      <Text
        position={[x, y, z]}
        fontSize={TYPE.display.fontSize}
        lineHeight={TYPE.display.lineHeight}
        maxWidth={maxWidth}
        textAlign="center"
        color={COLOR.display}
        anchorX="center"
        anchorY="middle"
        font={FONT_DISPLAY}
      >
        {children}
      </Text>
    </>
  );
}
