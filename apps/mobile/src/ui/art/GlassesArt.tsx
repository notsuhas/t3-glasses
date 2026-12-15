import { requireNativeView } from "expo";
import { Platform, type ViewProps } from "react-native";

import { Shades } from "./Shades.tsx";

interface IGlassesArt {
  width: number;
}

// iOS renders the real 3D model; other platforms keep the flat drawing.
const Model = Platform.select({
  ios: () => requireNativeView<ViewProps>("NativeGlasses", "GlassesModelView"),
})?.();

export function GlassesArt(props: IGlassesArt) {
  const { width } = props;

  if (!Model) return <Shades width={width} />;

  return <Model style={{ width, height: width * 0.62 }} />;
}
