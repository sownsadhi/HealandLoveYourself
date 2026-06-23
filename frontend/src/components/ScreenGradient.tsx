// Premium gradient screen background.
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

import { colors, gradients } from "@/src/theme";

type Props = {
  children: React.ReactNode;
  variant?: keyof typeof gradients;
  style?: ViewStyle;
};

export default function ScreenGradient({ children, variant = "hero", style }: Props) {
  const stops = gradients[variant];
  return (
    <View style={[styles.wrap, style]}>
      <LinearGradient
        colors={stops as unknown as readonly [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg },
});
