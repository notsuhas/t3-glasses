import { router, useLocalSearchParams } from "expo-router";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { useAgent, useSettings } from "../../state/preferences.ts";
import { direct, providers } from "../../state/preview/data.ts";
import { saveThread, useThread } from "../../state/threads.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Row } from "../../ui/primitives/Row.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";

export function Picker() {
  const { t } = useTranslation();

  const { id = "" } = useLocalSearchParams<{ id?: string }>();
  const thread = useThread(id);
  const agent = useAgent();
  const active = thread ?? agent;
  const { host, set } = useSettings();

  function chooseDirect() {
    if (thread?.status === "running") {
      router.replace({ pathname: "/busy", params: { id, ...direct } });

      return;
    }

    if (thread) saveThread({ ...thread, ...direct });
    else set({ ...direct });

    back();
  }

  return (
    <Sheet title={t("common.agentModel")}>
      <Text kind="caption">{t("picker.switchingKeepsThisThreadT3HandsOver")}</Text>

      <Section title={t("picker.fromHost", { host })}>
        {providers.map((item) => {
          const selected = active.provider === item.name;

          return (
            <Row
              key={item.name}
              label={item.name}
              detail={
                selected
                  ? t("picker.modelWithEffort", {
                      model: active.model,
                      effort: optionLabel(active.effort),
                    })
                  : item.models[0]?.[0]
              }
              selected={selected || undefined}
              onPress={() =>
                router.replace({ pathname: "/effort", params: { id, provider: item.name } })
              }
            />
          );
        })}
      </Section>

      <Section title={t("picker.withoutTools")}>
        <Row
          label={optionLabel(direct.provider)}
          detail={t("picker.fastAnswersFromModel", { model: direct.model })}
          end={<Chip tone="muted" label={t("picker.fast")} />}
          selected={active.provider === direct.provider}
          onPress={chooseDirect}
        />
      </Section>

      <Button label={t("common.done")} onPress={back} />
    </Sheet>
  );
}
