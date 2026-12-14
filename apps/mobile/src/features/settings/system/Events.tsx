import { useState } from "react";
import { View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { events } from "../../../state/demo/data.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useServer } from "../../../state/t3/server.ts";
import { Choice } from "../../../ui/controls/Choice.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { Icon } from "../../../ui/primitives/Icon.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";

export function Events() {
  const { t } = useTranslation();

  const { settings, demo } = useSettings();
  const { host } = useServer();
  const [filter, choose] = useState("all");

  const [paused, pause] = useState(false);

  return (
    <Page title={t("system.eventStream")} content={{ gap: 16 }}>
      <View style={layout.row}>
        <Icon name="circle.fill" size={8} color={paused ? colors.sub : colors.ok} />

        <Text style={layout.grow}>
          {paused ? t("system.paused") : t("system.liveOnHost", { host })}
        </Text>

        <Chip
          label={paused ? t("system.resume") : t("system.pause")}
          onPress={() => pause(!paused)}
        />
      </View>

      <Choice
        label={t("system.eventType")}
        options={["all", "speech", "t3", "glasses"]}
        value={filter}
        onChange={choose}
      />

      {(demo ? events : [])
        .filter((event) => filter === "all" || event[3] === filter)
        .map(([time, kind, detail]) => (
          <View key={time} style={{ gap: 4 }}>
            <View style={layout.row}>
              <Text kind="code" color={colors.sub}>
                {time}
              </Text>

              <Text kind="code" color={colors.blue}>
                {kind}
              </Text>
            </View>

            <Text kind="caption">{detail === "wakePhrase" ? t("system.wakeEvent") : detail}</Text>
          </View>
        ))}

      <Text kind="caption">
        {settings.developer.debugLog
          ? t("system.debugLoggingIsEnabled")
          : t("system.debugLoggingIsOffEventsDisappearWhen")}
      </Text>
    </Page>
  );
}
