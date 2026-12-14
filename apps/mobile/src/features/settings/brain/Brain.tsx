import { router } from "expo-router";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { direct } from "../../../state/demo/data.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useAgent } from "../../../state/t3/agents.ts";
import { useServer } from "../../../state/t3/server.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Field } from "../controls/Field.tsx";
import { usePreference } from "../controls/preference.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import { Routing } from "./Routing.tsx";

export function Brain() {
  const project = usePreference("brain", "project");
  const { t } = useTranslation();

  const { provider, model, effort } = useAgent();
  const modelName = useSettings((state) => state.settings.brain.directModel.model);
  const { host } = useServer();

  function change() {
    router.push(provider === direct.provider ? "/settings/direct" : "/effort");
  }

  return (
    <Page title={t("brain.brain")}>
      <Section title={t("brain.fromT3")}>
        <Row
          label={t("brain.defaultAgent")}
          detail={t("brain.availableOnHost", { host })}
          value={optionLabel(provider)}
          onPress={() => router.push("/picker")}
        />

        <Row label={t("brain.model")} value={model} onPress={change} />

        {effort ? (
          <Row
            label={t("brain.effort")}
            value={optionLabel(effort)}
            detail={t("brain.higherEffortCanTakeLonger")}
            onPress={change}
          />
        ) : null}

        <Field label={t("brain.newThreadProject")} {...project} />
      </Section>

      <Section title={t("common.directModel")}>
        <Row
          label={modelName ?? t("common.directModel")}
          icon="bolt"
          detail={t("brain.privateProxyNoTools")}
          value={t("brain.edit")}
          onPress={() => router.push("/settings/direct")}
        />
      </Section>

      <Routing />
    </Page>
  );
}
