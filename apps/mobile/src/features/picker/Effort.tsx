import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { t, optionLabel } from "../../i18n/setup.ts";
import { useSettings, useAgent } from "../../state/preferences.ts";
import { providers } from "../../state/preview/data.ts";
import { saveThread, useThread } from "../../state/threads.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Row } from "../../ui/primitives/Row.tsx";
import { Section } from "../../ui/primitives/Section.tsx";

const efforts = [
  ["low", t("picker.getAFirstPassSooner")],
  ["medium", t("picker.checkTheMainEdgeCases")],
  ["high", t("picker.spendMoreTimeOnHardProblems")],
] satisfies [string, string][];

export function Effort() {
  const { id = "", provider } = useLocalSearchParams<{ id?: string; provider?: string }>();
  const thread = useThread(id);
  const agent = useAgent();
  const active = thread ?? agent;
  const set = useSettings((state) => state.set);

  const option =
    providers.find((item) => item.name === (provider ?? active.provider)) ?? providers[0];

  const [model, setModel] = useState(
    active.provider === option?.name ? active.model : (option?.models[0]?.[0] ?? ""),
  );

  const [effort, setEffort] = useState(active.effort);

  if (!option) return null;

  const selection = { provider: option.name, model, effort };

  function apply() {
    if (thread?.status === "running") {
      router.replace({ pathname: "/busy", params: { id, ...selection } });

      return;
    }

    if (thread) saveThread({ ...thread, ...selection });
    else set(selection);

    back();
  }

  return (
    <Sheet title={option.name}>
      <Section title={t("picker.model")}>
        {option.models.map(([name, detail, tag]) => (
          <Row
            key={name}
            label={optionLabel(name)}
            detail={optionLabel(detail)}
            selected={model === name}
            end={<Chip tone="muted" label={optionLabel(tag)} />}
            onPress={() => setModel(name)}
          />
        ))}
      </Section>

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

      <Button label={t("picker.useName", { name: option.name })} onPress={apply} />
    </Sheet>
  );
}
