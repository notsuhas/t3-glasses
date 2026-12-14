import { router } from "expo-router";
import type { ReactNode } from "react";
import { View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { Group } from "../glass/Group.tsx";
import { IconButton } from "../primitives/IconButton.tsx";
import { Text } from "../primitives/Text.tsx";
import { layout } from "../theme/tokens.ts";
import { back } from "./actions.ts";

export interface IHeader {
  title?: string | undefined;
  detail?: string | undefined;
  menu?: boolean;
  end?: ReactNode;
  onBack?: (() => void) | undefined;
}

export function Header(props: IHeader) {
  const { t } = useTranslation();

  const { title, detail, menu, end, onBack = back } = props;

  return (
    <Group style={[layout.row, { paddingHorizontal: 18, minHeight: 60, gap: 14 }]}>
      {menu ? (
        <IconButton
          name="line.3.horizontal"
          label={t("common.menu")}
          onPress={() => router.push("/drawer")}
        />
      ) : (
        <IconButton name="chevron.left" label={t("common.back")} onPress={onBack} />
      )}

      <View style={layout.grow}>
        {title && (
          <Text kind="section" numberOfLines={1}>
            {title}
          </Text>
        )}

        {detail && (
          <Text kind="caption" numberOfLines={1}>
            {detail}
          </Text>
        )}
      </View>

      {end}
    </Group>
  );
}
