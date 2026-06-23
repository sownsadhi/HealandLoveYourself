// Glassmorphism card — translucent layered surface.
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View, ViewProps } from "react-native";

import { colors, radius, shadow, spacing } from "@/src/theme";

type Props = ViewProps & {
  padded?: boolean;
  intensity?: "soft" | "medium" | "strong";
};

export default function GlassCard({
  style,
  padded = true,
  intensity = "medium",
  children,
  ...rest
}: Props) {
  const fillOpacity = intensity === "strong" ? 0.85 : intensity === "soft" ? 0.55 : 0.7;
  return (
    <View style={[styles.wrap, padded && styles.padded, style]} {...rest}>
      <LinearGradient
        colors={[
          `rgba(255,255,255,${fillOpacity})`,
          `rgba(255,255,255,${fillOpacity - 0.2})`,
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View pointerEvents="box-none" style={styles.inner}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
    backgroundColor: colors.cardGlass,
    ...shadow.card,
  },
  padded: { padding: spacing.lg },
  inner: { position: "relative" },
});
