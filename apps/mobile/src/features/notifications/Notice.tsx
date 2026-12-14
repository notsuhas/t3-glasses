import { Pressable, View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { Orb } from "../../ui/art/Orb.tsx";
import { Glass } from "../../ui/glass/Glass.tsx";
import { Text } from "../../ui/primitives/Text.tsx";
import { colors, layout } from "../../ui/theme/tokens.ts";

interface INotice {
  time: string;
  title: string;
  message: string;
  action?: (() => void) | undefined;
}

const tint = "rgba(25,32,53,0.71)";

export function Notice(props: INotice) {
  const { time, title, message, action } = props;
  const { t } = useTranslation();

  const content = (
    <View style={[layout.row, { padding: 13, alignItems: "flex-start" }]}>
      <View
        style={[
          layout.center,
          { width: 36, height: 36, backgroundColor: colors.paper, borderRadius: 10 },
        ]}
      >
        <Orb size={25} />
      </View>

      <View style={[layout.grow, { gap: 3 }]}>
        <View style={[layout.row, { gap: 6 }]}>
          <Text kind="fine" style={layout.grow} color={colors.sub}>
            {t("common.appName")}
          </Text>

          <Text kind="fine" color={colors.sub}>
            {time}
          </Text>
        </View>

        <Text bold>{title}</Text>

        <Text kind="caption" color={colors.ink}>
          {message}
        </Text>
      </View>
    </View>
  );

  return (
    <Glass tint={tint} interactive={!!action} style={{ borderRadius: 24 }}>
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={action}
          style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
        >
          {content}
        </Pressable>
      ) : (
        content
      )}
    </Glass>
  );
}
