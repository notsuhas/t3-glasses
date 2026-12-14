import { View } from "react-native";

import { useTranslation } from "../../i18n/setup.ts";
import { colors, layout } from "../theme/tokens.ts";

interface IDots {
  count: number;
  active: number;
}

export function Dots(props: IDots) {
  const { t } = useTranslation();

  const { count, active } = props;

  return (
    <View
      style={[layout.row, layout.center, { gap: 6 }]}
      accessibilityLabel={t("common.pageProgress", { page: active + 1, count })}
    >
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          style={{
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: index === active ? colors.ink : colors.sub,
          }}
        />
      ))}
    </View>
  );
}
