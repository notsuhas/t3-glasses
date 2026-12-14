import { router } from "expo-router";
import type { SFSymbol } from "expo-symbols";

import { t } from "../../../i18n/setup.ts";
import { Row } from "../../../ui/primitives/Row.tsx";
import { Section } from "../../../ui/primitives/Section.tsx";

const methods: [SFSymbol, string, string, string][] = [
  [
    "qrcode.viewfinder",
    t("connection.scanPairingQR"),
    t("connection.showTheCodeOnYourComputer"),
    "qr",
  ],
  ["link", t("connection.pastePairingLink"), t("connection.useTheLinkYouCopiedFromT3"), "link"],
  [
    "server.rack",
    t("connection.enterServerURL"),
    t("connection.connectWithAPrivateAddress"),
    "url",
  ],
];

interface IPairMethods {
  onSelect?: (method: string) => void;
}

export function PairMethods(props: IPairMethods) {
  const { onSelect } = props;

  return (
    <Section>
      {methods.map(([icon, label, detail, method]) => (
        <Row
          key={label}
          icon={icon}
          label={label}
          detail={detail}
          onPress={() =>
            onSelect
              ? onSelect(method)
              : router.push({ pathname: "/settings/add", params: { method } })
          }
        />
      ))}
    </Section>
  );
}
