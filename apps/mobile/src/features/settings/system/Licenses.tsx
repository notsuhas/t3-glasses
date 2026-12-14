import { Linking } from "react-native";

import { t } from "../../../i18n/setup.ts";
import { Page } from "../../../ui/navigation/Page.tsx";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";

const libraries = [
  [t("system.expo"), "expo/expo"],
  [t("system.reactNative"), "facebook/react-native"],
  [t("system.react"), "facebook/react"],
  [t("system.zustand"), "pmndrs/zustand"],
  [t("system.tanstackQuery"), "TanStack/query"],
  [t("system.reactNativeMMKV"), "mrousavy/react-native-mmkv"],
  [t("system.reactNativeSVG"), "software-mansion/react-native-svg"],
] satisfies [string, string][];

export function Licenses() {
  return (
    <Page title={t("system.licenses")}>
      <Section title={t("system.openSource")}>
        {libraries.map(([label, repo]) => (
          <Row
            key={repo}
            label={label}
            value={t("system.mit")}
            onPress={() => {
              void Linking.openURL("https://github.com/" + repo + "/blob/HEAD/LICENSE");
            }}
          />
        ))}
      </Section>
    </Page>
  );
}
