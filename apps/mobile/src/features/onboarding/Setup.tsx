import { router, useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Dots } from "../../ui/primitives/Dots.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { pages } from "./pages.tsx";
import { steps } from "./steps.ts";

export function Setup() {
  const { t } = useTranslation();

  const { step: requested } = useLocalSearchParams<{ step?: string }>();
  const { step, update } = useSettings();
  const repeat = step >= steps.length;
  const index = repeat ? Number(requested ?? 0) : step;
  const page = pages[index] ?? pages[0];

  if (!page) return null;

  function move(next: number) {
    if (repeat) {
      back();

      return;
    }

    update({ step: next });

    if (next === steps.length) router.replace("/");
  }

  function next() {
    move(index + 1);
  }

  function choose(device: "mock" | "phone" | "glasses") {
    update({ device });

    next();
  }

  const welcome = index === 0;
  const pairing = index === 2;

  const footer = (
    <View style={[layout.pad, { gap: 14, paddingBottom: 10 }]}>
      <Dots count={steps.length} active={index} />

      <Button label={page.action} onPress={pairing ? () => choose("glasses") : next} />

      {welcome && (
        <Text kind="caption" center>
          {t("onboarding.youllNeedARunningT3CodeServer")}
        </Text>
      )}

      {pairing && (
        <View style={[layout.row, layout.center, { gap: 24 }]}>
          <Button
            label={t("onboarding.useMockGlasses")}
            tone="link"
            onPress={() => choose("mock")}
          />

          <Button label={t("common.skip")} tone="link" onPress={() => choose("phone")} />
        </View>
      )}

      {index === 3 && <Button label={t("common.skip")} tone="link" onPress={next} />}
    </View>
  );

  return (
    <Page
      key={index}
      hideHeader={welcome && !repeat}
      onBack={() => move(index - 1)}
      end={
        <Text kind="caption">
          {t("onboarding.stepPositionOfTotal", { position: index + 1, total: steps.length })}
        </Text>
      }
      footer={footer}
      content={{ paddingTop: welcome ? 145 : 22, gap: 24 }}
    >
      {page.art}

      <View style={{ gap: 13 }}>
        <Text kind="title" center={!page.left}>
          {page.title}
        </Text>

        <Text kind="reply" center={!page.left} color={colors.sub}>
          {page.body}
        </Text>
      </View>

      {page.content}
    </Page>
  );
}
