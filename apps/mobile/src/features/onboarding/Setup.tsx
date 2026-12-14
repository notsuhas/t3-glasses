import { router, useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { t, useTranslation } from "../../i18n/setup.ts";
import { useWearable, register } from "../../state/native/device.ts";
import { useSettings } from "../../state/preferences.ts";
import { useT3 } from "../../state/t3/context.ts";
import { back } from "../../ui/navigation/actions.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Dots } from "../../ui/primitives/Dots.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { pages } from "./pages.tsx";
import { steps } from "./steps.ts";

function useProject(project: string, demo: boolean) {
  const { shell } = useT3();

  return demo || shell.projects.some((row) => row.id === project || row.title === project);
}

function buttonLabel(index: number, unpaired: boolean, registered: boolean, action: string) {
  if (index === 1 && !unpaired) return t("common.continue");
  if (index === 2 && registered) return t("common.continue");

  return action;
}

function useStep() {
  const { step: requested } = useLocalSearchParams<{ step?: string }>();
  const step = useSettings((state) => state.step);
  const repeat = step >= steps.length;
  const index = repeat ? Number(requested ?? 0) : step;

  return { repeat, index, page: pages[index] ?? pages[0] };
}

export function Setup() {
  const { t } = useTranslation();

  const { repeat, index, page } = useStep();
  const { update, demo, settings, set } = useSettings();
  const hasProject = useProject(settings.brain.project, demo);
  const { registered } = useWearable();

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

  const unpaired = index === 1 && !settings.connection.activeServerId;

  const missingProject = index === 5 && !hasProject;

  function proceed() {
    if (unpaired) update({ demo: true });

    if (index === 2 && !registered) {
      register();

      return;
    }

    next();
  }

  const welcome = index === 0;
  const pairing = index === 2;

  const footer = (
    <View style={[layout.pad, { gap: 14, paddingBottom: 10 }]}>
      <Dots count={steps.length} active={index} />

      <Button
        disabled={missingProject}
        label={buttonLabel(index, unpaired, registered, page.action)}
        onPress={proceed}
      />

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
            onPress={() => {
              set("glasses", { mock: true });
              next();
            }}
          />

          <Button label={t("common.skip")} tone="link" onPress={next} />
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
