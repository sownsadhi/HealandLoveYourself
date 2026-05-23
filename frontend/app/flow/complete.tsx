import { useRouter } from "expo-router";
import { Heart } from "lucide-react-native";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
} from "react-native-reanimated";

import Button from "@/src/components/Button";
import { colors, spacing, typography } from "@/src/theme";

export default function FlowComplete() {
  const router = useRouter();
  const opacity = useSharedValue(0);
  const translate = useSharedValue(12);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 600 });
    translate.value = withDelay(100, withTiming(0, { duration: 600 }));
  }, [opacity, translate]);

  const aStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translate.value }],
  }));

  return (
    <SafeAreaView style={styles.safe} testID="flow-complete">
      <Animated.View style={[styles.wrap, aStyle]}>
        <View style={styles.bubble}>
          <Heart size={36} color={colors.sage} strokeWidth={1.5} />
        </View>
        <Text style={styles.h1}>You showed up.</Text>
        <Text style={styles.body}>
          That is the practice. That is the gift. Carry this softness with you.
        </Text>
        <View style={{ height: spacing.xl }} />
        <Button
          label="Return Home"
          onPress={() => router.replace("/(tabs)/home")}
          testID="complete-return-home"
        />
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  wrap: {
    flex: 1,
    paddingHorizontal: spacing.screen,
    alignItems: "center",
    justifyContent: "center",
  },
  bubble: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.bgSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  h1: { ...typography.h1, color: colors.textPrimary, textAlign: "center", marginBottom: spacing.md },
  body: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: spacing.md,
    lineHeight: 26,
  },
});
