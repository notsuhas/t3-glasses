import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from "react-native-svg";

export function Wallpaper() {
  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width="100%" height="100%" viewBox="0 0 430 930" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="wallpaper" x1="12%" y1="0%" x2="100%" y2="95%">
            <Stop offset="0" stopColor="rgba(13,31,64,1)" />
            <Stop offset="0.55" stopColor="rgba(53,66,108,1)" />
            <Stop offset="1" stopColor="rgba(35,29,68,1)" />
          </LinearGradient>

          <RadialGradient id="dawn" cx="100%" cy="43%" r="68%">
            <Stop offset="0" stopColor="rgba(203,124,145,0.80)" />
            <Stop offset="0.62" stopColor="rgba(135,94,151,0.42)" />
            <Stop offset="1" stopColor="rgba(96,82,139,0)" />
          </RadialGradient>

          <RadialGradient id="light" cx="0%" cy="69%" r="80%">
            <Stop offset="0" stopColor="rgba(55,155,184,0.74)" />
            <Stop offset="0.59" stopColor="rgba(48,115,171,0.28)" />
            <Stop offset="1" stopColor="rgba(44,98,170,0)" />
          </RadialGradient>
        </Defs>

        <Rect width="430" height="930" fill="url(#wallpaper)" />

        <Rect width="430" height="930" fill="url(#dawn)" />

        <Rect width="430" height="930" fill="url(#light)" />
      </Svg>
    </View>
  );
}
