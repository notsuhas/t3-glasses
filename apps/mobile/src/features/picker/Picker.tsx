import { router } from "expo-router";
import { useCallback } from "react";
import { View } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { useServer } from "../../state/t3/server.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { Option } from "./Option.tsx";
import { usePicker } from "./use-picker.ts";

export function Picker() {
  const { t } = useTranslation();

  const { id, thread, active, saving, providers } = usePicker();
  const { host } = useServer();

  const open = useCallback(
    (provider: string) => {
      router.replace({ pathname: "/effort", params: { id, provider } });
    },
    [id],
  );

  const description = active.effort
    ? t("picker.modelWithEffort", { model: active.model, effort: optionLabel(active.effort) })
    : active.model;

  return (
    <Sheet title={t("common.agentModel")}>
      <Text kind="caption">
        {t(id ? "picker.switchingKeepsThisThreadT3HandsOver" : "picker.defaultForNewChats")}
      </Text>

      <Section flat title={t("picker.fromHost", { host })}>
        <View>
          {!providers.length && <Text kind="caption">{t("picker.unavailable")}</Text>}
          {providers.map((item) => {
            const selected = active.provider === item.name;

            return (
              <Option
                key={item.name}
                label={item.label ?? item.name}
                detail={selected ? description : item.models[0]?.[0]}
                selected={selected}
                drillIn
                disabled={saving || (!!id && !thread)}
                value={item.name}
                onSelect={open}
              />
            );
          })}
        </View>
      </Section>
    </Sheet>
  );
}
