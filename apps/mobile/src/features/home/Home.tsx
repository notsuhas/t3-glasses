import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { greeting } from "../../platform/clock.ts";
import { user as sample } from "../../state/demo/data.ts";
import { useSettings } from "../../state/preferences.ts";
import { useThreads } from "../../state/threads.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { openThread } from "../../ui/navigation/actions.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Button } from "../../ui/primitives/Button.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Section } from "../../ui/primitives/Section.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { steps } from "../onboarding/steps.ts";
import { Composer } from "../thread/Composer.tsx";
import { GlassesPill } from "./GlassesPill.tsx";

export function Home() {
  const { t } = useTranslation();

  const { step, demo, settings } = useSettings();
  const user = demo ? sample : settings.assistant.userName;
  const threads = useThreads();
  const [typing, setTyping] = useState(false);

  if (step < steps.length) return <Redirect href="/setup" />;

  const running = threads.filter((thread) => thread.status === "running").slice(0, 2);

  const suggestions = threads.slice(0, 3).map((item) => ({
    label: t("home.continueTitle", { title: item.title }),
    action: () => openThread(item.id),
  }));

  return (
    <Page
      menu
      title={typing ? t("common.newChat") : undefined}
      end={<GlassesPill />}
      footer={<Composer onTyping={setTyping} />}
      content={{ paddingTop: 33, gap: 26 }}
    >
      <View style={{ gap: 18, paddingBottom: 12 }}>
        <Orb size={typing ? 104 : 146} />

        {!typing && (
          <Text center kind="title" style={{ fontSize: 29 }}>
            {user ? t("common.greeting", { salutation: greeting(), user }) : greeting()}
          </Text>
        )}
      </View>

      {!typing && (
        <>
          <Section
            title={t("home.runningNow")}
            flat
            action={
              <Button
                tone="link"
                label={t("common.seeAll")}
                onPress={() => router.push("/tasks")}
              />
            }
          >
            <View style={layout.row}>
              {running.map((task) => (
                <Pressable
                  key={task.id}
                  onPress={() => openThread(task.id)}
                  style={[layout.panel, layout.grow, { gap: 5 }]}
                >
                  <View style={layout.row}>
                    <Icon name="sparkles" color={colors.violet} size={20} />

                    <Text bold numberOfLines={1} style={layout.grow}>
                      {task.short ?? task.title}
                    </Text>
                  </View>

                  <Text kind="caption" numberOfLines={1}>
                    {task.project} · {task.duration}
                  </Text>
                </Pressable>
              ))}

              {!running.length && <Text kind="caption">{t("home.noTasksRunning")}</Text>}
            </View>
          </Section>

          <Section title={t("home.pickUpWhereYouLeftOff")} flat>
            {suggestions.map((item, index) => (
              <Pressable
                key={item.label}
                onPress={item.action}
                style={[layout.row, layout.field, { minHeight: 56, borderRadius: 19 }]}
              >
                <Icon name={index === 0 ? "waveform" : "folder"} />

                <Text numberOfLines={1} style={layout.grow}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </Section>
        </>
      )}
    </Page>
  );
}
