import { router } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { useAgent } from "../../../state/t3/agents.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { useVoiceLabel } from "../speech/phone-voices.ts";
import { Rendered } from "./Rendered.tsx";
import { useTemplate } from "./template.ts";

export function Preview() {
  const { t } = useTranslation();

  const draft = useSession((state) => state.preview);
  const showPreview = useSession((state) => state.showPreview);

  useEffect(() => () => showPreview(null), [showPreview]);

  const { provider } = useAgent();
  const variables = useTemplate();
  const source = useSettings((state) => state.settings.assistant.globalInstructions);
  const voice = useVoiceLabel();

  return (
    <Page title={t("assistant.livePreview")}>
      <Section title={t("assistant.source")}>
        <Row
          label={t("assistant.project")}
          value={variables.project}
          onPress={() => router.push("/settings/brain")}
        />

        <Row
          label={t("assistant.input")}
          value={variables.device}
          onPress={() => router.push("/settings/wear")}
        />

        <Row
          label={t("assistant.output")}
          value={t("assistant.spokenVoice", {
            voice,
          })}
          onPress={() => router.push("/settings/voices")}
        />

        <Row
          label={t("assistant.location")}
          value={variables.location}
          onPress={() => router.push("/settings/privacy")}
        />
      </Section>

      <Section
        flat
        title={t("assistant.whatProviderReceives", { provider: optionLabel(provider) })}
      >
        <View style={layout.panel}>
          <Rendered draft={draft ?? source} variables={variables} />
        </View>
      </Section>

      <Button label={t("assistant.editInstructions")} tone="soft" onPress={back} />
    </Page>
  );
}
