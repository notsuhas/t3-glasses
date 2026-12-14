import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { colors, layout } from "../../ui/theme/tokens.ts";

interface IHalo {
  children: ReactNode;
}

export function Halo(props: IHalo) {
  const { children } = props;

  return (
    <View style={layout.grow}>
      {children}

      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: 52,
            boxShadow:
              "inset 0 0 26px rgba(30,162,255,.2), inset -6px 0 21px rgba(189,126,255,.16)",
          },
        ]}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="glow" x1="0%" y1="85%" x2="100%" y2="15%">
              <Stop offset="0" stopColor="rgba(0,215,197,1)" />

              <Stop offset="0.4" stopColor={colors.active} />

              <Stop offset="0.75" stopColor={colors.violet} />

              <Stop offset="1" stopColor="rgba(243,117,251,1)" />
            </LinearGradient>
          </Defs>

          <Rect
            width="100%"
            height="100%"
            rx={52}
            stroke="url(#glow)"
            strokeWidth={6}
            fill="none"
          />
        </Svg>
      </View>
    </View>
  );
}
