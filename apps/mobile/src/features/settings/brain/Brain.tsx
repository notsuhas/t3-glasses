import { router } from "expo-router";

import { useTranslation, optionLabel } from "../../../i18n/setup.ts";
import { useSettings, useAgent } from "../../../state/preferences.ts";
import { direct } from "../../../state/preview/data.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Field } from "../controls/Field.tsx";
import { Routing } from "./Routing.tsx";

export function Brain() {
  const { t } = useTranslation();

  const { provider, model, effort } = useAgent();
  const { host, values } = useSettings();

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

        <Row
          label={t("brain.effort")}
          value={optionLabel(effort)}
          detail={t("brain.higherEffortCanTakeLonger")}
          onPress={change}
        />

        <Field label={t("brain.newThreadProject")} name="project" initial={t("common.appName")} />
      </Section>

      <Section title={t("common.directModel")}>
        <Row
          label={String(values.directModel ?? direct.model)}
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
