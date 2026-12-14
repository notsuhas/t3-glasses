import Constants from "expo-constants";
import { router } from "expo-router";
import { View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { useSettings } from "../../../state/preferences.ts";
import { server } from "../../../state/preview/data.ts";
import { useSession } from "../../../state/session.ts";
import { Orb } from "../../../ui/art/Orb.tsx";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";

export function About() {
  const { t } = useTranslation();

  const host = useSettings((state) => state.host);
  const notify = useSession((state) => state.notify);

  return (
    <Page title={t("system.about")} content={{ gap: 32, paddingTop: 44 }}>
      <View style={{ gap: 12 }}>
        <Orb size={127} />

        <Text kind="title" center>
          {t("common.appName")}
        </Text>

        <Text kind="caption" center>
          {t("system.versionVersionPreview", { version: Constants.expoConfig?.version })}
        </Text>
      </View>

      <Section title={t("system.connectedServer")}>
        <Row
          label={t("system.t3Code")}
          detail={host}
          value={t("system.vVersion", { version: server.version })}
          onPress={() => router.push("/settings/connection")}
        />
      </Section>

      <Section title={t("system.openSource")}>
        <Row
          label={t("system.licenses")}
          icon="doc"
          detail={t("system.libraryHint")}
          onPress={() => router.push("/settings/licenses")}
        />

        <Row
          label={t("system.github")}
          icon="chevron.left.forwardslash.chevron.right"
          detail={t("system.repositoryHint")}
          onPress={() => notify(t("system.noRepositoryURLConfigured"))}
        />
      </Section>
    </Page>
  );
}
