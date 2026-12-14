import Constants from "expo-constants";
import { router } from "expo-router";
import { Linking, View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSession } from "../../../state/session.ts";
import { useServer } from "../../../state/t3/server.ts";
import { Orb } from "../../../ui/art/Orb.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";

export function About() {
  const { t } = useTranslation();

  const { host, version } = useServer();
  const notify = useSession((state) => state.notify);
  const repository = process.env.EXPO_PUBLIC_REPOSITORY_URL;

  return (
    <Page title={t("system.about")} content={{ gap: 24, paddingTop: 24 }}>
      <View style={{ gap: 12 }}>
        <Orb size={127} />

        <Text kind="title" center>
          {t("common.appName")}
        </Text>

        <Text kind="caption" center>
          {t("system.appVersion", {
            version: Constants.expoConfig?.version ?? t("options.unknown"),
          })}
        </Text>
      </View>

      <Section title={t("system.connectedServer")}>
        <Row
          label={t("system.t3Code")}
          detail={host}
          value={t("system.vVersion", { version })}
          onPress={() => router.push("/settings/connection")}
        />
      </Section>

      <Section title={t("system.openSource")} iconRows>
        <Row
          label={t("system.licenses")}
          icon="doc"
          detail={t("system.libraryHint")}
          onPress={() => router.push("/settings/licenses")}
        />

        {repository && (
          <Row
            label={t("system.github")}
            icon="chevron.left.forwardslash.chevron.right"
            detail={t("system.repositoryHint")}
            onPress={() => {
              void Linking.openURL(repository).catch(() => notify(t("system.couldntOpenLink")));
            }}
          />
        )}
      </Section>
    </Page>
  );
}
