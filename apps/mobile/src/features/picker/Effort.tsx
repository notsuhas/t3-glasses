import { useState } from "react";

import { t, optionLabel } from "../../i18n/setup.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Row } from "../../ui/primitives/Row.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { usePicker } from "./use-picker.ts";

const efforts = [
  ["low", t("picker.getAFirstPassSooner")],
  ["medium", t("picker.checkTheMainEdgeCases")],
  ["high", t("picker.spendMoreTimeOnHardProblems")],
] satisfies [string, string][];

export function Effort() {
  const { id, thread, provider, active, change, saving, demo, providers } = usePicker();

  const option =
    providers.find((item) => item.name === (provider ?? active.provider)) ?? providers[0];

  const [model, setModel] = useState(
    active.provider === option?.name ? active.model : (option?.models[0]?.[0] ?? ""),
  );

  const [effort, setEffort] = useState(active.effort);

  if (!option) return null;

  const selection = { provider: option.name, model, effort };

  return (
    <Sheet title={option.name}>
      <Section title={t("picker.model")}>
        {option.models.map(([name, detail, tag]) => (
          <Row
            key={name}
            label={optionLabel(name)}
            detail={optionLabel(detail)}
            selected={model === name}
            end={!!tag && <Chip tone="muted" label={optionLabel(tag)} />}
            onPress={() => setModel(name)}
          />
        ))}
      </Section>

      {demo && (
        <Section title={t("picker.effort")}>
          {efforts.map(([name, detail]) => (
            <Row
              key={name}
              label={optionLabel(name)}
              detail={optionLabel(detail)}
              selected={effort === name}
              onPress={() => setEffort(name)}
            />
          ))}
        </Section>
      )}

      <Button
        disabled={saving || !model || (!!id && !thread)}
        label={t("picker.useName", { name: option.name })}
        onPress={() => {
          void change(selection);
        }}
      />
    </Sheet>
  );
}
