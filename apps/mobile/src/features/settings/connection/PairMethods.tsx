import { router } from "expo-router";
import type { SFSymbol } from "expo-symbols";

import { t } from "../../../i18n/setup.ts";
import { Row } from "../layout/Row.tsx";
import { Section } from "../layout/Section.tsx";
import type { TPairMethod } from "./pairing/pairing-input.ts";

const methods: [SFSymbol, string, string, TPairMethod][] = [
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
  onSelect?: (method: TPairMethod) => void;
  selected?: TPairMethod;
  disabled?: boolean;
}

export function PairMethods(props: IPairMethods) {
  const { onSelect, selected, disabled } = props;

  return (
    <Section iconRows>
      {methods.map(([icon, label, detail, method]) => (
        <Row
          key={method}
          disabled={disabled}
          selected={selected === undefined ? undefined : selected === method}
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
