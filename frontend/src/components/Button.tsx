// Premium gradient button.
import { LinearGradient } from "expo-linear-gradient";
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
import { colors, gradients, radius, shadow, typography } from "@/src/theme";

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
      style={[styles.base, disabled && styles.disabled, isPrimary && shadow.button, style]}
    >
      {isPrimary && (
        <LinearGradient
          colors={gradients.sage as unknown as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      {isSecondary && <View style={[StyleSheet.absoluteFill, styles.secondaryFill]} />}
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
    paddingVertical: 18,
    paddingHorizontal: 32,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
    overflow: "hidden",
  },
  secondaryFill: { backgroundColor: colors.cardSoft, borderRadius: radius.pill },
  disabled: { opacity: 0.5 },
  row: { flexDirection: "row", alignItems: "center" },
  label: { ...typography.bodyLarge, fontWeight: "600", letterSpacing: 0.3 },
});
