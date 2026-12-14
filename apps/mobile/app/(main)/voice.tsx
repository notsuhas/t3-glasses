import { useVoiceTransition } from "../../src/features/voice/motion/use-transition.ts";
import { Voice } from "../../src/features/voice/Voice.tsx";

export default function VoiceRoute() {
  const transition = useVoiceTransition();

  return <Voice transition={transition} />;
}
