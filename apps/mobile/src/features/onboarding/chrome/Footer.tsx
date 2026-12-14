import { memo, useCallback } from "react";
import { StyleSheet, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, space } from "../../../ui/theme/tokens.ts";
import { useFlow, useFlowApi } from "../flow/store.ts";
import { KEYBOARD_GAP } from "./metrics.ts";
import { Primary } from "./Primary.tsx";
import { Secondary } from "./Secondary.tsx";

const styles = StyleSheet.create({
  footer: {
    paddingHorizontal: 20,
    paddingTop: space.md,
    gap: space.xs,
    experimental_backgroundImage: `linear-gradient(to bottom, ${colors.clear}, ${colors.paper} ${space.md}px)`,
  },
});

function FooterView() {
  const { handlers } = useFlowApi();
  const actions = useFlow((state) => state.actions);
  const { bottom } = useSafeAreaInsets();
  const pad = Math.max(bottom, space.lg);

  const press = useCallback(() => handlers.primary(), [handlers]);
  const link = useCallback((index: number) => handlers.links[index]?.(), [handlers]);

  return (
    <KeyboardStickyView offset={{ opened: pad - KEYBOARD_GAP }}>
      <View style={[styles.footer, { paddingBottom: pad }]}>
        <Primary
          label={actions.label}
          status={actions.status}
          disabled={actions.disabled}
          onPress={press}
        />

        <Secondary links={actions.links} note={actions.note} onLink={link} />
      </View>
    </KeyboardStickyView>
  );
}

export const Footer = memo(FooterView);
