import { useState } from "react";
import { View } from "react-native";

import { optionLabel, useTranslation } from "../../i18n/setup.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { EffortChoice } from "./EffortChoice.tsx";
import { Option } from "./Option.tsx";
import { usePicker } from "./use-picker.ts";

export function Effort() {
  const { t } = useTranslation();
  const { id, thread, provider, active, change, saving, demo, providers } = usePicker();

  const option =
    providers.find((item) => item.name === (provider ?? active.provider)) ??
    (provider ? undefined : providers[0]);

  const [choice, setChoice] = useState<string>();
  const [effort, setEffort] = useState(active.effort || "medium");

  if (!option)
    return (
      <Sheet title={t("common.agentModel")}>
        <Text>{t("picker.unavailable")}</Text>
      </Sheet>
    );

  const name = option.label ?? option.name;
  const selected = choice ?? (active.provider === option.name ? active.model : undefined);
  const model = option.models.find(([slug]) => slug === selected)?.[0] ?? option.models[0]?.[0];

  return (
    <Sheet title={name}>
      <Section flat title={t("picker.model")}>
        <View>
          {option.models.map(([slug, detail, tag]) => (
            <Option
              key={slug}
              label={optionLabel(slug)}
              detail={optionLabel(detail)}
              selected={model === slug}
              disabled={saving}
              tag={optionLabel(tag)}
              value={slug}
              onSelect={setChoice}
            />
          ))}
        </View>
      </Section>

      {demo && <EffortChoice effort={effort} onChange={setEffort} />}

      <Button
        disabled={saving || !model || (!!id && !thread)}
        label={t("picker.useName", { name })}
        onPress={() => {
          if (model) void change({ provider: option.name, model, effort: demo ? effort : "" });
        }}
      />
    </Sheet>
  );
}
