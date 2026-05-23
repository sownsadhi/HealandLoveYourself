import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

import { haptic } from "@/src/lib/haptics";
import { colors, radius, shadow, typography } from "@/src/theme";

type Variant = "primary" | "secondary" | "ghost";

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
  style?: ViewStyle;
  icon?: React.ReactNode;
};

export default function Button({
  label,
  onPress,
  variant = "primary",
  disabled,
  loading,
  testID,
  style,
  icon,
}: Props) {
  const isPrimary = variant === "primary";
  const isSecondary = variant === "secondary";

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => {
        haptic.light();
        onPress();
      }}
      disabled={disabled || loading}
      testID={testID}
      style={[
        styles.base,
        isPrimary && styles.primary,
        isSecondary && styles.secondary,
        variant === "ghost" && styles.ghost,
        disabled && styles.disabled,
        isPrimary && shadow.button,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.textInverse : colors.textPrimary} />
      ) : (
        <View style={styles.row}>
          {icon}
          <Text
            style={[
              styles.label,
              isPrimary && { color: colors.textInverse },
              !isPrimary && { color: colors.textPrimary },
              !!icon && { marginLeft: 8 },
            ]}
          >
            {label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 52,
  },
  primary: { backgroundColor: colors.sage },
  secondary: { backgroundColor: colors.bgSoft },
  ghost: { backgroundColor: "transparent" },
  disabled: { opacity: 0.5 },
  row: { flexDirection: "row", alignItems: "center" },
  label: { ...typography.bodyLarge, fontWeight: "600" },
});
