import { router } from "expo-router";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { direct } from "../../state/demo/data.ts";
import { useServer } from "../../state/t3/server.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Row } from "../../ui/primitives/Row.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { usePicker } from "./use-picker.ts";

export function Picker() {
  const { t } = useTranslation();

  const { id, active, change, saving, demo, providers } = usePicker();
  const { host } = useServer();

  const description = active.effort
    ? t("picker.modelWithEffort", { model: active.model, effort: optionLabel(active.effort) })
    : active.model;

  return (
    <Sheet title={t("common.agentModel")}>
      <Text kind="caption">{t("picker.switchingKeepsThisThreadT3HandsOver")}</Text>

      <Section title={t("picker.fromHost", { host })}>
        {providers.map((item) => {
          const selected = active.provider === item.name;

          return (
            <Row
              key={item.name}
              label={item.label ?? item.name}
              detail={selected ? description : item.models[0]?.[0]}
              selected={selected || undefined}
              onPress={() =>
                router.replace({ pathname: "/effort", params: { id, provider: item.name } })
              }
            />
          );
        })}
      </Section>

      {demo && !saving && (
        <Section title={t("picker.withoutTools")}>
          <Row
            label={optionLabel(direct.provider)}
            detail={t("picker.fastAnswersFromModel", { model: direct.model })}
            end={<Chip tone="muted" label={t("picker.fast")} />}
            selected={active.provider === direct.provider}
            onPress={() => {
              void change(direct);
            }}
          />
        </Section>
      )}

      <Button label={t("common.done")} onPress={back} />
    </Sheet>
  );
}
