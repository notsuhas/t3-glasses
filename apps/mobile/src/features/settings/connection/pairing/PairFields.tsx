import { TextInput, View } from "react-native";

import { useTranslation } from "../../../../i18n/setup.ts";
import { Button } from "../../../../ui/primitives/Button.tsx";
import { colors, layout } from "../../../../ui/theme/tokens.ts";
import { Section } from "../../layout/Section.tsx";
import { pairingLink } from "./pairing-input.ts";

interface IPairFields {
  manual: boolean;
  pending: boolean;
  address: string;
  credential: string;
  setAddress: (value: string) => void;
  setCredential: (value: string) => void;
  onSubmit: (value: string) => void;
}

export function PairFields(props: IPairFields) {
  const { manual, pending, address, credential, setAddress, setCredential, onSubmit } = props;
  const { t } = useTranslation();
  const label = t(manual ? "connection.code" : "connection.pastePairingLink");

  return (
    <Section title={t(manual ? "connection.manualConnection" : "connection.pairingLink")}>
      <View style={{ gap: 8, padding: 16 }}>
        {manual && (
          <TextInput
            accessibilityLabel={t("connection.serverURL")}
            placeholder={t("connection.serverURL")}
            placeholderTextColor={colors.sub}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!pending}
            keyboardType="url"
            style={layout.input}
            value={address}
            onChangeText={setAddress}
          />
        )}

        <TextInput
          accessibilityLabel={label}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          editable={!pending}
          value={credential}
          onChangeText={setCredential}
          placeholder={label}
          placeholderTextColor={colors.sub}
          style={layout.input}
        />

        <Button
          disabled={!credential.trim() || (manual && !address.trim()) || pending}
          label={t("connection.connect")}
          onPress={() => onSubmit(manual ? pairingLink(address, credential) : credential)}
        />
      </View>
    </Section>
  );
}
