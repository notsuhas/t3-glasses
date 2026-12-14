import { Platform, View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { useSettings } from "../../state/preferences.ts";
import { Group } from "../../ui/glass/Group.tsx";
import { back } from "../../ui/navigation/actions.ts";
import { Button } from "../../ui/primitives/Button.tsx";
import { IconButton } from "../../ui/primitives/IconButton.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { layout } from "../../ui/theme/tokens.ts";
import { Stop } from "./Stop.tsx";

interface IControls {
  sent: boolean;
  speaking: boolean;
  listen: () => void;
}

export function Controls(props: IControls) {
  const { t } = useTranslation();

  const { sent, speaking, listen } = props;
  const phone = useSettings((state) => state.device === "phone" || state.values.mic === "phone");

  const input = phone
    ? t(Platform.OS === "ios" ? "voice.usingYourIPhoneMic" : "voice.usingYourIPhoneMicAndroid")
    : t("voice.usingYourGlassesMic");

  const hint = speaking ? t("voice.doubleTapToStopSpeech") : input;

  return (
    <View style={[layout.pad, { gap: 19, paddingBottom: 10 }]}>
      <Text center kind="caption">
        {sent ? t("voice.illLetYouKnowWhenItsDone") : hint}
      </Text>

      {sent ? (
        <Button label={t("voice.askSomethingElse")} onPress={listen} />
      ) : (
        <Group style={[layout.row, { justifyContent: "space-between" }]}>
          <IconButton label={t("common.close")} name="xmark" onPress={back} />

          <Stop onPress={back} />

          <IconButton label={t("voice.listenAgain")} name="mic" onPress={listen} />
        </Group>
      )}
    </View>
  );
}
