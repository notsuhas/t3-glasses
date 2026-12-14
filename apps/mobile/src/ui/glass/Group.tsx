import { GlassContainer } from "expo-glass-effect";
import { useContext } from "react";
import { View, type ViewProps } from "react-native";

import { GlassContext } from "./context.ts";

interface IGroup extends ViewProps {}

export function Group(props: IGroup) {
  const { children, ...rest } = props;
  const enabled = useContext(GlassContext);
  const Container = enabled ? GlassContainer : View;

  return <Container {...rest}>{children}</Container>;
}
