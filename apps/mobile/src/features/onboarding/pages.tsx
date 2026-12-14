import { View } from "react-native";

import { t } from "../../i18n/setup.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { Shades } from "../../ui/art/Shades.tsx";
import { Icon } from "../../ui/primitives/Icon.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";
import { PairMethods } from "../settings/connection/PairMethods.tsx";
import { Server } from "../settings/connection/Server.tsx";
import { Access } from "./Access.tsx";
import { Defaults } from "./Defaults.tsx";
import { Project } from "./Project.tsx";
import { Registration } from "./Registration.tsx";

export const pages = [
  {
    title: t("onboarding.welcomeTitle"),
    body: t("onboarding.giveYourCodingAgentsATaskBy"),
    action: t("onboarding.getStarted"),
    art: <Orb size={199} />,
  },
  {
    title: t("onboarding.connectYourT3"),
    body: t("onboarding.openPairingInT3CodeOnYour"),
    action: t("onboarding.useDemoServer"),
    art: (
      <View style={[layout.center, { paddingTop: 40 }]}>
        <View
          style={[
            layout.center,
            { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.ice },
          ]}
        >
          <Icon name="server.rack" color={colors.blue} size={42} />
        </View>
      </View>
    ),
    content: <PairMethods />,
  },
  {
    title: t("onboarding.connectYourGlasses"),
    body: t("onboarding.pairDescription"),
    action: t("onboarding.openCompanionApp"),
    art: (
      <>
        <Server />

        <View style={{ paddingTop: 54 }}>
          <Shades width={297} />
        </View>
      </>
    ),
    content: <Registration />,
  },
  {
    title: t("onboarding.allowAccess"),
    body: t("onboarding.permissionDescription"),
    action: t("common.continue"),
    content: <Access />,
    left: true,
  },
  {
    title: t("onboarding.pickYourDefaults"),
    body: t("onboarding.chooseWhoWorksOnYourRequestsAnd"),
    action: t("common.continue"),
    content: <Defaults />,
    left: true,
  },
  {
    title: t("onboarding.projectHeading"),
    body: t("onboarding.projectDescription"),
    action: t("onboarding.useProject"),
    art: (
      <View style={layout.center}>
        <Icon name="folder" size={74} color={colors.blue} />
      </View>
    ),
    content: <Project />,
  },
  {
    title: t("onboarding.youreReady"),
    body: t("onboarding.startListening"),
    action: t("common.done"),
    art: <Orb size={199} />,
  },
];
