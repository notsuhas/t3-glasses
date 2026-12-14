import { useLocalSearchParams } from "expo-router";
import { Pressable, View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { useThreads } from "../../state/threads.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { back, openThread } from "../../ui/navigation/actions.ts";
import { Page } from "../../ui/navigation/Page.tsx";
import { Chip } from "../../ui/primitives/Chip.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";
import { Halo } from "../voice/Halo.tsx";
import { Stop } from "../voice/Stop.tsx";
import { useResults } from "./use-results.ts";

export function Choose() {
  const { t } = useTranslation();

  const { q } = useLocalSearchParams<{ q?: string }>();
  const { demo, settings } = useSettings();

  const choices = useResults(useThreads(), q || (demo ? "login" : "")).slice(
    0,
    settings.threads.spokenResults,
  );

  return (
    <Halo>
      <Page
        title={t("search.findAThread")}
        content={{ paddingTop: 65, gap: 38 }}
        footer={
          <View style={[layout.center, { gap: 20 }]}>
            <Text kind="caption">{t("search.sayFirstOrSecond")}</Text>

            <Stop onPress={back} />
          </View>
        }
      >
        <Orb size={136} />

        <Text kind="transcript">
          {t(demo && !q ? "search.didYouMeanTheLoginTestIn" : "search.findAThread")}
        </Text>

        <View style={layout.stack}>
          {choices.map((item, index) => (
            <Pressable
              key={item.id}
              style={[layout.panel, layout.row]}
              onPress={() => openThread(item.id)}
            >
              <Chip label={String(index + 1)} />

              <View style={layout.grow}>
                <Text bold>{item.title}</Text>

                <Text kind="caption">
                  {item.project} · {item.time}
                </Text>
              </View>

              <Icon name="chevron.right" size={16} />
            </Pressable>
          ))}
        </View>
      </Page>
    </Halo>
  );
}
