import { useIsFocused } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "../../i18n/setup.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { motion } from "../../ui/motion/tokens.ts";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { GlassesPill } from "../home/GlassesPill.tsx";
import { Controls } from "./controls/Controls.tsx";
import { Halo } from "./Halo.tsx";
import { LookPreview } from "./look/LookPreview.tsx";
import type { useVoiceTransition } from "./motion/use-transition.ts";
import { Status } from "./Status.tsx";
import { Conversation } from "./turn/Conversation.tsx";
import type { TStage } from "./turn/stage.ts";
import { useVoiceTurn } from "./use-turn.ts";

const orbSize = 215;
const fadeIn = FadeIn.duration(motion.ENTER);
const fadeOut = FadeOut.duration(motion.EXIT);

type TVoiceTransition = ReturnType<typeof useVoiceTransition>;

interface IVoice {
  transition?: TVoiceTransition;
}

function orbStateOf(stage: TStage, muted: boolean) {
  return muted || stage === "dispatched" || stage === "stopped" ? "idle" : stage;
}

export function Voice(props: IVoice) {
  const { transition } = props;
  const { chrome, orb, orbRef, placeOrb }: Partial<TVoiceTransition> = transition ?? {};
  const { t } = useTranslation();
  const { top, bottom } = useSafeAreaInsets();
  const focused = useIsFocused();
  const turn = useVoiceTurn(focused);
  const { stage, muted, look, level } = turn;
  const orbState = orbStateOf(stage, muted);
  const meter = stage === "speaking" ? {} : { level };

  return (
    <View style={layout.grow} accessibilityViewIsModal onAccessibilityEscape={turn.close}>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.paper }, chrome]}
      />

      <Animated.View
        collapsable={false}
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, chrome]}
      >
        {orbState !== "idle" && (
          <Animated.View entering={fadeIn} exiting={fadeOut} style={layout.grow}>
            <Halo state={orbState} {...meter}>
              {null}
            </Halo>
          </Animated.View>
        )}
      </Animated.View>

      <Animated.View
        style={[
          layout.row,
          {
            marginTop: top,
            paddingHorizontal: 20,
            minHeight: 60,
            justifyContent: "space-between",
          },
          chrome,
        ]}
      >
        <IconButton label={t("common.close")} name="xmark" onPress={turn.close} />

        <GlassesPill />
      </Animated.View>

      <ScrollView
        style={layout.grow}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          layout.pad,
          { flexGrow: 1, gap: 20, paddingTop: 32, paddingBottom: 20 },
        ]}
      >
        <View
          ref={orbRef}
          collapsable={false}
          onLayout={placeOrb}
          style={{ alignSelf: "center", width: orbSize, height: orbSize, zIndex: 1 }}
        >
          <Animated.View style={orb}>
            <Orb size={orbSize} state={orbState} {...meter} />
          </Animated.View>
        </View>

        <Animated.View style={[{ gap: 16 }, chrome]}>
          <Status stage={stage} muted={muted} />

          <Conversation
            stage={stage}
            demo={turn.demo}
            muted={muted}
            focused={focused}
            capturing={turn.capturing}
            id={turn.id}
            sample={turn.sample}
            stop={turn.stop}
          />

          {look && <LookPreview look={look} clear={turn.clear} />}
        </Animated.View>
      </ScrollView>

      <Animated.View style={[{ paddingBottom: Math.max(bottom, 12) + 8 }, chrome]}>
        <Controls
          stage={stage}
          muted={muted}
          level={level}
          looking={look?.kind === "busy"}
          listen={turn.listen}
          stop={turn.stopFromControls}
          mute={turn.toggleMute}
          look={turn.requestLook}
        />
      </Animated.View>
    </View>
  );
}
