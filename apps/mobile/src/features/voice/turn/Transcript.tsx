import { useEffect, useState } from "react";
import { View } from "react-native";

import { schedule } from "../../../platform/clock.ts";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors } from "../../../ui/theme/tokens.ts";

interface ITranscript {
  caption: string;
  reveal: boolean;
  paused: boolean;
}

const wordInterval = 170;

export function Transcript(props: ITranscript) {
  const { caption, reveal, paused } = props;
  const [shown, show] = useState(0);
  const words = caption.match(/\S+\s*|\s+/gu) ?? [];
  const visible = reveal ? Math.min(shown, words.length) : words.length;

  useEffect(() => {
    if (!reveal || paused || visible >= words.length) return;

    return schedule(() => show(shown + 1), wordInterval);
  }, [paused, reveal, shown, visible, words.length]);

  const spoken = words.slice(0, visible).join("");
  const upcoming = words.slice(visible).join("");

  return (
    <View accessible={!!spoken} accessibilityLabel={spoken || undefined}>
      <Text kind="transcript" accessibilityElementsHidden importantForAccessibility="no">
        {spoken}
        {upcoming && (
          <Text kind="transcript" color={colors.clear}>
            {upcoming}
          </Text>
        )}
      </Text>
    </View>
  );
}
