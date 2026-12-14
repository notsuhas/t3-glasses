import { useState } from "react";
import { View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";
import { Field } from "../controls/Field.tsx";
import { Secret } from "../controls/Secret.tsx";
import { Section } from "../layout/Section.tsx";
import { Routing } from "./Routing.tsx";

function setModel(field: "baseUrl" | "model", value: string) {
  const { set, settings } = useSettings.getState();

  return set("brain", {
    directModel: { ...settings.brain.directModel, [field]: value.trim() || null },
  });
}

export function Direct() {
  const { t } = useTranslation();

  const baseUrl = useSettings((state) => state.settings.brain.directModel.baseUrl);
  const model = useSettings((state) => state.settings.brain.directModel.model);
  const demo = useSettings((state) => state.demo);

  const [tested, test] = useState(false);

  return (
    <Page
      title={t("common.directModel")}
      end={<Button label={t("common.save")} tone="link" onPress={back} />}
    >
      <View style={layout.wrap}>
        {[t("brain.fast"), t("brain.privateProxy"), t("brain.noTools")].map((label) => (
          <Chip key={label} label={label} tone="muted" />
        ))}
      </View>

      <Section
        title={t("brain.openaiCompatibleEndpoint")}
        note={t("brain.onlyRequestsRoutedHereGoToThis")}
      >
        <Field
          label={t("brain.baseURL")}
          keyboardType="url"
          value={baseUrl}
          onChange={(value) => setModel("baseUrl", value)}
        />

        <Secret service="direct" />

        <Field
          label={t("brain.model")}
          value={model}
          onChange={(value) => setModel("model", value)}
        />
      </Section>

      {demo && <Button tone="soft" label={t("brain.testConnection")} onPress={() => test(true)} />}

      {tested && (
        <Text kind="caption" center>
          {t("brain.previewModelRespondedIn310Ms")}
        </Text>
      )}

      <Routing />
    </Page>
  );
}
