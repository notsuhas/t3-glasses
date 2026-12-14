import { StyleSheet, TextInput } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";

import { colors } from "../../../ui/theme/tokens.ts";
import { useMeasured } from "./use-measured.ts";

interface IField {
  value: string;
  placeholder: string;
  editable: boolean;
  onChangeText: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
}

const LINE = 23;
const PAD = 8;
const MAX_LINES = 6;

const styles = StyleSheet.create({
  clip: { overflow: "hidden", justifyContent: "flex-start" },
  input: {
    fontSize: 17,
    lineHeight: LINE,
    letterSpacing: -0.35,
    color: colors.ink,
    paddingTop: PAD,
    paddingBottom: PAD,
    paddingHorizontal: 2,
    maxHeight: LINE * MAX_LINES + PAD * 2,
  },
});

// The input sizes to its text; the clip animates to that size so new lines grow in instead of snapping.
export function Field(props: IField) {
  const { value, placeholder, editable, onChangeText, onFocus, onBlur } = props;
  const { size, onLayout } = useMeasured("height", LINE + PAD * 2);

  const clip = useAnimatedStyle(() => ({ height: size.get() }));

  return (
    <Animated.View style={[styles.clip, clip]}>
      <TextInput
        multiline
        value={value}
        editable={editable}
        placeholder={placeholder}
        placeholderTextColor={colors.sub}
        selectionColor={colors.blue}
        keyboardAppearance="dark"
        onChangeText={onChangeText}
        onFocus={onFocus}
        onBlur={onBlur}
        onLayout={onLayout}
        style={styles.input}
        accessibilityLabel={placeholder}
      />
    </Animated.View>
  );
}
