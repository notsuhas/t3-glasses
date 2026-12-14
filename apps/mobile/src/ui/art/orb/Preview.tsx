import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import {
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Halo } from "../../../features/voice/Halo.tsx";
import { schedule } from "../../../platform/clock.ts";
import { Text } from "../../primitives/Text.tsx";
import { layout } from "../../theme/tokens.ts";
import { Orb } from "../Orb.tsx";
import { ORB_STATES, type TOrbState } from "./state.ts";

const CYCLE_MS = 2400;

function nextState(state: TOrbState): TOrbState {
  return ORB_STATES[(ORB_STATES.indexOf(state) + 1) % ORB_STATES.length] ?? "idle";
}

// A mic-like level on the UI thread, so listening can be judged without speaking.
function useFakeMic(): SharedValue<number> {
  const level = useSharedValue(0);

  useEffect(() => {
    level.set(
      withRepeat(
        withSequence(
          withTiming(0.85, { duration: 140 }),
          withTiming(0.25, { duration: 220 }),
          withTiming(0.65, { duration: 120 }),
          withTiming(0.05, { duration: 420 }),
        ),
        -1,
      ),
    );
  }, [level]);

  return level;
}

// Dev-only gallery: every state at hero, home and pill sizes, a reduced-motion column and a live cycle.
export function OrbPreview() {
  const { top, bottom } = useSafeAreaInsets();
  const mic = useFakeMic();
  const [cycle, setCycle] = useState<TOrbState>("idle");

  useEffect(() => schedule(() => setCycle(nextState), CYCLE_MS), [cycle]);

  return (
    <Halo state={cycle} level={mic}>
      <ScrollView
        style={layout.page}
        contentContainerStyle={[
          layout.pad,
          { paddingTop: top + 24, paddingBottom: bottom + 24, gap: 28 },
        ]}
      >
        <View style={{ gap: 12 }}>
          <Text kind="title" center>
            {cycle}
          </Text>

          <Orb size={280} state={cycle} level={mic} />
        </View>

        {ORB_STATES.map((state) => {
          const level = state === "listening" ? mic : undefined;

          return (
            <View key={state} style={{ gap: 12 }}>
              <Text kind="caption">{state}</Text>

              <Orb size={280} state={state} level={level} />

              <View style={[layout.row, { justifyContent: "space-around" }]}>
                <Orb size={40} state={state} level={level} />

                <Orb size={104} state={state} level={level} />

                <Orb size={104} state={state} reduced level={level} />
              </View>
            </View>
          );
        })}
      </ScrollView>
    </Halo>
  );
}
