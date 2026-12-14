import { View } from "react-native";

import { useTranslation } from "../../../i18n/setup.ts";
import { Button } from "../../../ui/primitives/Button.tsx";
import { Text } from "../../../ui/primitives/Text.tsx";
import { layout } from "../../../ui/theme/tokens.ts";

interface IAgain {
  stopped: boolean;
  listen: () => void;
}

export function Again(props: IAgain) {
  const { stopped, listen } = props;
  const { t } = useTranslation();

  return (
    <View style={[layout.pad, { gap: 12 }]}>
      {!stopped && (
        <Text center kind="caption">
          {t("voice.illLetYouKnowWhenItsDone")}
        </Text>
      )}

      <Button
        label={t(stopped ? "voice.listenAgain" : "voice.askSomethingElse")}
        onPress={listen}
      />
    </View>
  );
}
