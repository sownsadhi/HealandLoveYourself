import React from "react";
import { StyleSheet, View, ViewProps } from "react-native";

import { colors, radius, shadow, spacing } from "@/src/theme";

type Props = ViewProps & { padded?: boolean };

export default function Card({ style, padded = true, children, ...rest }: Props) {
  return (
    <View style={[styles.card, padded && styles.padded, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  padded: {
    padding: spacing.lg,
  },
});
