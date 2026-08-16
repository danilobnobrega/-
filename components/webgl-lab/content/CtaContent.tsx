import { Text } from "@react-three/drei";
import DisplayTitle from "../DisplayTitle";
import { TYPE, COLOR } from "../typography";

export default function CtaContent(_props: { sectionIndex: number }) {
  return (
    <>
      <Text
        position={[0, 0.75, 0]}
        fontSize={TYPE.eyebrow.fontSize - 0.01}
        letterSpacing={0.2}
        color={COLOR.eyebrow}
        anchorX="center"
        anchorY="middle"
      >
        MÉTODO RAIZ — VINICIUS GONÇALVES
      </Text>
      <DisplayTitle position={[0, 0.05, 0]}>
        {"SEU PRÓXIMO RECORDE\nCOMEÇA AQUI."}
      </DisplayTitle>
      <Text
        position={[0, -0.85, 0]}
        fontSize={TYPE.eyebrow.fontSize}
        letterSpacing={0.1}
        color={COLOR.eyebrowBright}
        anchorX="center"
        anchorY="middle"
      >
        APLICAR PARA A CONSULTORIA →
      </Text>
    </>
  );
}
