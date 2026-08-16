import { Text } from "@react-three/drei";
import DisplayTitle from "../DisplayTitle";
import { TYPE, COLOR } from "../typography";

// sectionIndex existe pra manter a mesma assinatura das outras seções
// (algumas usam pra escalonar itens internos, esta não precisa).
export default function HeroContent(_props: { sectionIndex: number }) {
  return (
    <>
      <Text
        position={[0, 1.25, 0]}
        fontSize={TYPE.eyebrow.fontSize}
        letterSpacing={TYPE.eyebrow.letterSpacing}
        color={COLOR.eyebrow}
        anchorX="center"
        anchorY="middle"
      >
        CONSULTORIA ONLINE — ALTO RENDIMENTO
      </Text>
      <DisplayTitle position={[0, 0.35, 0]} maxWidth={5.2}>
        {"TREINE COMO QUEM\nJÁ CHEGOU NO TOPO."}
      </DisplayTitle>
      <Text
        position={[0, -0.85, 0]}
        fontSize={TYPE.body.fontSize}
        lineHeight={TYPE.body.lineHeight}
        maxWidth={3.8}
        textAlign="center"
        color={COLOR.body}
        anchorX="center"
        anchorY="middle"
      >
        Preparação física online para atletas competitivos, guiada por um
        campeão mundial de powerlifting.
      </Text>
    </>
  );
}
