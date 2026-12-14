import type { ReactNode, Ref } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { layout } from "../theme/tokens.ts";
import { Header, type IHeader } from "./Header.tsx";

interface IPage extends IHeader {
  children: ReactNode;
  footer?: ReactNode;
  content?: StyleProp<ViewStyle>;
  hideHeader?: boolean;
  scrollRef?: Ref<React.ComponentRef<typeof ScrollView>>;
}

export function Page(props: IPage) {
  const { children, footer, content, hideHeader, scrollRef, ...header } = props;
  const { top, bottom } = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      behavior={Platform.select({ ios: "padding", android: "height", default: "height" })}
      style={[layout.page, { paddingTop: top }]}
    >
      {!hideHeader && <Header {...header} />}

      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        contentContainerStyle={[
          layout.pad,
          { paddingTop: 16, paddingBottom: footer ? 22 : bottom + 22, gap: 22, flexGrow: 1 },
          content,
        ]}
      >
        {children}
      </ScrollView>

      {footer && <View style={{ paddingBottom: Math.max(bottom, 12) }}>{footer}</View>}
    </KeyboardAvoidingView>
  );
}
