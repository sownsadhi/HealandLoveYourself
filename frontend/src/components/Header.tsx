import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { colors, spacing, typography } from "@/src/theme";

type Props = { title?: string; onBack?: () => void; right?: React.ReactNode };

export default function Header({ title, onBack, right }: Props) {
  const router = useRouter();
  return (
    <View style={styles.row}>
      <TouchableOpacity
        onPress={onBack ?? (() => router.back())}
        style={styles.btn}
        testID="header-back"
        hitSlop={12}
      >
        <ChevronLeft size={24} color={colors.textPrimary} strokeWidth={1.5} />
      </TouchableOpacity>
      <Text style={styles.title} numberOfLines={1}>
        {title ?? ""}
      </Text>
      <View style={styles.btn}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  btn: { width: 40, alignItems: "center", justifyContent: "center" },
  title: { ...typography.h3, color: colors.textPrimary, flex: 1, textAlign: "center" },
});
