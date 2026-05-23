// Gentle breathing animation: inhale 4s → hold 4s → exhale 4s → hold 4s
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
  withRepeat,
} from "react-native-reanimated";

import { colors, typography } from "@/src/theme";

const PHASES = ["Breathe in", "Hold", "Breathe out", "Hold"] as const;
const PHASE_MS = 4000;

export default function BreathingCircle({ testID }: { testID?: string }) {
  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0.6);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: PHASE_MS, easing: Easing.inOut(Easing.ease) }), // inhale
        withTiming(1.15, { duration: PHASE_MS }), // hold
        withTiming(0.7, { duration: PHASE_MS, easing: Easing.inOut(Easing.ease) }), // exhale
        withTiming(0.7, { duration: PHASE_MS }), // hold
      ),
      -1,
      false,
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.95, { duration: PHASE_MS }),
        withTiming(0.95, { duration: PHASE_MS }),
        withTiming(0.55, { duration: PHASE_MS }),
        withTiming(0.55, { duration: PHASE_MS }),
      ),
      -1,
      false,
    );

    const id = setInterval(() => {
      setPhase((p) => (p + 1) % PHASES.length);
    }, PHASE_MS);
    return () => clearInterval(id);
  }, [scale, opacity]);

  const aStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={styles.wrap} testID={testID}>
      <Animated.View style={[styles.outer, aStyle]}>
        <View style={styles.inner} />
      </Animated.View>
      <Text style={styles.phase} testID="breath-phase-text">
        {PHASES[phase]}
      </Text>
    </View>
  );
}

const SIZE = 240;

const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center" },
  outer: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.sage,
    alignItems: "center",
    justifyContent: "center",
  },
  inner: {
    width: SIZE * 0.7,
    height: SIZE * 0.7,
    borderRadius: SIZE,
    backgroundColor: colors.bg,
    opacity: 0.35,
  },
  phase: {
    marginTop: 40,
    ...typography.h3,
    color: colors.textPrimary,
    letterSpacing: 1.2,
  },
});
