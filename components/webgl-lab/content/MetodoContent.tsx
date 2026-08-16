import { Text } from "@react-three/drei";
import { TYPE, COLOR, FONT_DISPLAY } from "../typography";

export default function MetodoContent(_props: { sectionIndex: number }) {
  return (
    <>
      <Text
        position={[0, 1.1, 0]}
        fontSize={TYPE.eyebrow.fontSize}
        letterSpacing={TYPE.eyebrow.letterSpacing}
        color={COLOR.eyebrow}
        anchorX="center"
        anchorY="middle"
      >
        O MÉTODO
      </Text>
      <Text
        position={[0, 0.4, 0]}
        fontSize={TYPE.heading.fontSize}
        lineHeight={TYPE.heading.lineHeight}
        maxWidth={5.4}
        textAlign="center"
        color={COLOR.display}
        anchorX="center"
        anchorY="middle"
        font={FONT_DISPLAY}
      >
        RAIZ É SOBRE{"\n"}FUNDAMENTO, NÃO ATALHO.
      </Text>
      <Text
        position={[0, -0.65, 0]}
        fontSize={TYPE.body.fontSize - 0.005}
        lineHeight={TYPE.body.lineHeight}
        maxWidth={4.2}
        textAlign="center"
        color={COLOR.body}
        anchorX="center"
        anchorY="middle"
      >
        Nasceu da experiência de Vinicius Gonçalves, campeão mundial de
        powerlifting — construído sobre peso livre, biomecânica individual e
        periodização real, nunca um template pronto.
      </Text>
    </>
  );
}
