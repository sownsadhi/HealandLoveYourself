import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

import { colors, radius, typography } from "@/src/theme";

type Props = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  testID?: string;
};

export default function Chip({ label, selected, onPress, testID }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      testID={testID}
      style={[styles.base, selected ? styles.on : styles.off]}
    >
      <Text style={[styles.text, selected && styles.textOn]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  on: { backgroundColor: colors.sage, borderColor: colors.sage },
  off: { backgroundColor: colors.card, borderColor: colors.inactive },
  text: { ...typography.body, color: colors.textPrimary },
  textOn: { color: colors.textInverse, fontWeight: "600" },
});
