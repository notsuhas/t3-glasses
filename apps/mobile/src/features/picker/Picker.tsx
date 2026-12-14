import { router } from "expo-router";
import { useCallback } from "react";
import { View } from "react-native";

import { useTranslation, optionLabel } from "../../i18n/setup.ts";
import { direct } from "../../state/demo/data.ts";
import { useServer } from "../../state/t3/server.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Sheet } from "../../ui/navigation/Sheet.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { Option } from "./Option.tsx";
import { usePicker } from "./use-picker.ts";

export function Picker() {
  const { t } = useTranslation();

  const { id, thread, active, change, saving, demo, providers } = usePicker();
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

      {demo && (
        <Section flat title={t("picker.withoutTools")}>
          <Option
            label={optionLabel(direct.provider)}
            detail={t("picker.fastAnswersFromModel", { model: direct.model })}
            tag={t("picker.fast")}
            disabled={saving || (!!id && !thread)}
            selected={active.provider === direct.provider}
            value={direct.provider}
            onSelect={() => {
              void change(direct);
            }}
          />
        </Section>
      )}

      <Button label={t("common.done")} onPress={back} />
    </Sheet>
  );
}
