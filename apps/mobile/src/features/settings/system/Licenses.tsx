import { Linking } from "react-native";

import { t } from "../../../i18n/setup.ts";
import { useSession } from "../../../state/session.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";

const libraries = [
  [t("system.expo"), "expo/expo"],
  [t("system.reactNative"), "facebook/react-native"],
  [t("system.react"), "facebook/react"],
  [t("system.zustand"), "pmndrs/zustand"],
  [t("system.tanstackQuery"), "TanStack/query"],
  [t("system.reactNativeMMKV"), "mrousavy/react-native-mmkv"],
  [t("system.reactNativeSVG"), "software-mansion/react-native-svg"],
] satisfies [string, string][];

const MODEL_URL =
  "https://sketchfab.com/3d-models/ray-ban-meta-smart-glasses-3d-model-4da6290830774000bdab675a5663d666";

function open(url: string) {
  void Linking.openURL(url).catch(() => useSession.getState().notify(t("system.couldntOpenLink")));
}

export function Licenses() {
  return (
    <Page title={t("system.licenses")}>
      <Section title={t("system.openSource")}>
        {libraries.map(([label, repo]) => (
          <Row
            key={repo}
            label={label}
            value={t("system.mit")}
            onPress={() => open("https://github.com/" + repo + "/blob/HEAD/LICENSE")}
          />
        ))}
      </Section>

      <Section title={t("system.artwork")}>
        <Row
          label={t("system.glassesModel")}
          detail={t("system.glassesModelAuthor")}
          value={t("system.ccBy")}
          onPress={() => open(MODEL_URL)}
        />
      </Section>
    </Page>
  );
}
