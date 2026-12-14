import { View } from "react-native";
import { useShallow } from "zustand/react/shallow";

import type { TSessionState } from "@repo/native-glasses";

import type { TTranslate } from "../../i18n/keys.ts";
import { useTranslation } from "../../i18n/setup.ts";
import { useDevice } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

const sessionKey = {
  idle: "glasses.sessionClosed",
  starting: "glasses.sessionStarting",
  started: "glasses.sessionOpen",
  paused: "glasses.sessionPaused",
  stopping: "glasses.sessionStopping",
  stopped: "glasses.sessionClosed",
} satisfies Record<TSessionState, Parameters<TTranslate>[0]>;

export function DeviceSession() {
  const { t } = useTranslation();

  const { session, source } = useDevice(
    useShallow((state) => ({ session: state.session, source: state.source })),
  );

  const wakePhrase = useSettings((state) => state.settings.assistant.wakePhrase);
  const wakeWord = useSettings((state) => state.settings.triggers.wakeWord);

  return (
    <Section flat title={t("glasses.session")}>
      <View style={[layout.panel, { gap: 10 }]}>
        <View style={layout.row}>
          <Icon
            name="circle.fill"
            size={7}
            color={session === "started" ? colors.ok : colors.sub}
          />

          <Text kind="caption" style={layout.grow} accessibilityLiveRegion="polite">
            {t(source === "glasses" ? "glasses.connectedHFPActive" : sessionKey[session])}
          </Text>
        </View>

        {wakeWord && (
          <View style={layout.row}>
            <Icon name="waveform" size={16} color={colors.sub} />

            <Text kind="caption">{t("glasses.wakePhrase", { phrase: wakePhrase })}</Text>
          </View>
        )}
      </View>
    </Section>
  );
}
