import { useIsFocused, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Presets } from "react-native-pulsar";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { schedule } from "../../platform/clock.ts";
import { useDevice } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { useCaptureLevel } from "../../ui/art/orb/use-capture-level.ts";
import { haptics, useHapticPattern } from "../../ui/motion/haptics.ts";
import { motion } from "../../ui/motion/tokens.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { GlassesPill } from "../home/GlassesPill.tsx";
import { Controls } from "./Controls.tsx";
import { Halo } from "./Halo.tsx";
import { LookPreview } from "./look/LookPreview.tsx";
import { useLook } from "./look/use-look.ts";
import type { useVoiceTransition } from "./motion/use-transition.ts";
import { Conversation } from "./turn/Conversation.tsx";
import type { TStage } from "./turn/stage.ts";

const listenMs = 3700;
const thinkMs = 1600;
const orbSize = 215;
const fadeIn = FadeIn.duration(motion.ENTER);
const fadeOut = FadeOut.duration(motion.EXIT);

interface IVoice {
  transition?: ReturnType<typeof useVoiceTransition>;
}

export function Voice(props: IVoice) {
  const { transition } = props;
  const { t } = useTranslation();
  const startFeedback = useHapticPattern("startTalking");
  const stopFeedback = useHapticPattern("stopTalking");
  const { top, bottom } = useSafeAreaInsets();
  const { id, sample } = useLocalSearchParams<{ id?: string; sample?: string }>();
  const focused = useIsFocused();
  const demo = useSettings((state) => state.demo);
  const [stage, setStage] = useState<TStage>(id || sample ? "speaking" : "listening");
  const [muted, setMuted] = useState(false);
  const { look, capture, clear } = useLook(demo);

  const listening = stage === "listening";
  const speaking = stage === "speaking";
  const sent = stage === "dispatched";
  const capturing = listening && focused && !demo && !muted;
  const level = useCaptureLevel(capturing);
  const orbState = muted || sent || stage === "stopped" ? "idle" : stage;
  const meter = speaking ? {} : { level };

  const stop = useCallback(() => {
    setStage("stopped");
    setMuted(false);
    clear();
  }, [clear]);

  useEffect(() => {
    if (!focused || demo) return;

    useDevice.setState({ talking: capturing, voiceMuted: listening && muted });
  }, [capturing, demo, focused, listening, muted]);

  useEffect(() => {
    if (!focused || demo) return;

    return () => useDevice.setState({ talking: false, voiceMuted: false });
  }, [demo, focused]);

  useEffect(() => {
    if (!focused) clear();
  }, [clear, focused]);

  useEffect(() => {
    if (!focused || !demo || muted) return;

    if (stage === "listening") return schedule(() => setStage("thinking"), listenMs);
    if (stage === "thinking") return schedule(() => setStage("dispatched"), thinkMs);
  }, [focused, demo, stage, muted]);

  useEffect(() => {
    if (focused && listening) startFeedback();
  }, [focused, listening, startFeedback]);

  const listen = useCallback(() => {
    clear();
    setStage("listening");
    setMuted(false);
  }, [clear]);

  const toggleMute = useCallback(() => {
    Presets.System.selection();
    setMuted((value) => !value);
  }, []);

  const stopFromControls = useCallback(() => {
    stopFeedback();
    stop();
  }, [stop, stopFeedback]);

  const close = useCallback(() => {
    haptics.sheetCommit();
    stop();
    back();
  }, [stop]);

  const requestLook = useCallback(() => {
    Presets.System.selection();
    void capture();
  }, [capture]);

  return (
    <View style={layout.grow} accessibilityViewIsModal onAccessibilityEscape={close}>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.paper }, transition?.chrome]}
      />

      <Animated.View
        collapsable={false}
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, transition?.chrome]}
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
          transition?.chrome,
        ]}
      >
        <IconButton label={t("common.close")} name="xmark" onPress={close} />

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
          ref={transition?.orbRef}
          collapsable={false}
          onLayout={transition?.placeOrb}
          style={{ alignSelf: "center", width: orbSize, height: orbSize, zIndex: 1 }}
        >
          <Animated.View style={transition?.orb}>
            <Orb size={orbSize} state={orbState} {...meter} />
          </Animated.View>
        </View>

        <Animated.View style={[{ gap: 16 }, transition?.chrome]}>
          <View style={[layout.row, layout.center, { gap: 6 }]}>
            <Icon
              name={
                sent ? "checkmark.circle.fill" : stage === "thinking" ? "sparkles" : "circle.fill"
              }
              size={sent || stage === "thinking" ? 15 : 7}
              color={
                sent
                  ? colors.ok
                  : speaking
                    ? colors.violet
                    : listening && !muted
                      ? colors.blue
                      : colors.sub
              }
            />

            <Text kind="caption" bold accessibilityLiveRegion="polite">
              {muted
                ? t("voice.micMuted")
                : stage === "stopped"
                  ? t("voice.stopped")
                  : optionLabel(stage)}
            </Text>
          </View>

          <Conversation
            stage={stage}
            demo={demo}
            muted={muted}
            focused={focused}
            capturing={capturing}
            id={id}
            sample={sample}
            stop={stop}
          />

          {look && <LookPreview look={look} clear={clear} />}
        </Animated.View>
      </ScrollView>

      <Animated.View style={[{ paddingBottom: Math.max(bottom, 12) + 8 }, transition?.chrome]}>
        <Controls
          stage={stage}
          muted={muted}
          level={level}
          looking={look?.kind === "busy"}
          listen={listen}
          stop={stopFromControls}
          mute={toggleMute}
          look={requestLook}
        />
      </Animated.View>
    </View>
  );
}
