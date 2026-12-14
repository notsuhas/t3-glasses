import { router } from "expo-router";
import { useRef, useState } from "react";
import { TextInput, View } from "react-native";

import { INSTRUCTION_VARIABLES, renderInstructions } from "@repo/core/instructions";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { useSession } from "../../../state/session.ts";
import { back } from "../../../ui/navigation/actions.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Chip } from "../../../ui/primitives/Chip.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { colors, layout } from "../../../ui/theme/tokens.ts";
import { Section } from "../layout/Section.tsx";
import { Rendered } from "./Rendered.tsx";
import { useTemplate } from "./template.ts";

export function Instructions() {
  const { t } = useTranslation();

  const showPreview = useSession((state) => state.showPreview);
  const variables = useTemplate();
  const source = useSettings((state) => state.settings.assistant.globalInstructions);
  const set = useSettings((state) => state.set);
  const [draft, change] = useState(source);

  const selection = useRef({ start: source.length, end: source.length });

  const [cursor, setCursor] = useState<{ start: number; end: number }>();
  const remaining = renderInstructions(draft, {});
  const invalid = remaining.includes("{{") || remaining.includes("}}");

  function insert(name: string) {
    const { start, end } = selection.current;
    const token = "{{" + name + "}} ";
    const next = start + token.length;

    change(draft.slice(0, start) + token + draft.slice(end));

    selection.current = { start: next, end: next };
    setCursor(selection.current);
  }

  function save() {
    if (!set("assistant", { globalInstructions: draft })) return;

    back();
  }

  return (
    <Page
      title={t("assistant.globalInstructions")}
      end={
        <Button
          tone="link"
          label={t("common.save")}
          disabled={invalid || draft === source}
          onPress={save}
        />
      }
    >
      <Section title={t("assistant.template")}>
        <TextInput
          accessibilityLabel={t("assistant.instructions")}
          multiline
          autoCorrect={false}
          value={draft}
          onChangeText={(text) => {
            setCursor(undefined);
            change(text);
          }}
          selection={cursor}
          onSelectionChange={(event) => {
            const next = event.nativeEvent.selection;

            selection.current = next;

            if (cursor?.start === next.start && cursor.end === next.end) setCursor(undefined);
          }}
          style={[
            layout.input,
            {
              lineHeight: 26,
              minHeight: 132,
              maxHeight: 240,
              paddingHorizontal: 16,
              textAlignVertical: "top",
            },
          ]}
        />
      </Section>

      {invalid && (
        <Text accessibilityRole="alert" kind="caption" color={colors.red}>
          {t("assistant.replaceUnknownVariablesBeforeSaving")}
        </Text>
      )}

      <Section
        title={t("assistant.insertVariable")}
        note={t("assistant.valuesFillInWhenYouSendLocation", { location: variables.location })}
        flat
      >
        <View style={layout.wrap}>
          {INSTRUCTION_VARIABLES.map((key) => (
            <Chip key={key} tone="tint" label={key} onPress={() => insert(key)} />
          ))}
        </View>
      </Section>

      <Section
        title={t("assistant.livePreview")}
        flat
        action={
          <Button
            label={t("assistant.expand")}
            tone="link"
            onPress={() => {
              showPreview(draft);

              router.push("/settings/preview");
            }}
          />
        }
      >
        <View style={layout.panel}>
          <Rendered draft={draft} variables={variables} />
        </View>
      </Section>
    </Page>
  );
}
