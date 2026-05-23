// Gentle 3-cycle breathwork: 3s inhale → 3s hold → 3s exhale → 3s hold.
// Voice prompts each phase via expo-speech. Calls onComplete after 3 cycles.
import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { voice } from "@/src/lib/voice";
import { colors, typography } from "@/src/theme";

const PHASES = ["Breathe in", "Hold", "Breathe out", "Hold"] as const;
const SPOKEN = ["Breathe in… softly", "Hold gently", "Breathe out… let go", "Rest… for a moment"] as const;
const PHASE_MS = 3000;
const TOTAL_CYCLES = 3;

type Props = {
  onComplete?: () => void;
  voiceEnabled?: boolean;
  testID?: string;
};

export default function BreathingCircle({ onComplete, voiceEnabled = true, testID }: Props) {
  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0.55);
  const [phase, setPhase] = useState(0);
  const [cycle, setCycle] = useState(1);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let totalPhasesElapsed = 0;
    const totalPhases = TOTAL_CYCLES * 4;

    if (voiceEnabled) voice.speak(SPOKEN[0]);
    // first phase: inhale
    scale.value = withTiming(1.18, { duration: PHASE_MS, easing: Easing.inOut(Easing.ease) });
    opacity.value = withTiming(0.95, { duration: PHASE_MS });

    const tick = () => {
      if (cancelled) return;
      totalPhasesElapsed += 1;
      if (totalPhasesElapsed >= totalPhases) {
        setDone(true);
        if (voiceEnabled) voice.speak("Beautiful… you are here.");
        return;
      }
      const nextPhase = totalPhasesElapsed % 4;
      const nextCycle = Math.floor(totalPhasesElapsed / 4) + 1;
      setPhase(nextPhase);
      setCycle(Math.min(nextCycle, TOTAL_CYCLES));
      if (voiceEnabled) voice.speak(SPOKEN[nextPhase]);

      // animate scale based on phase
      if (nextPhase === 0) {
        scale.value = withTiming(1.18, { duration: PHASE_MS, easing: Easing.inOut(Easing.ease) });
        opacity.value = withTiming(0.95, { duration: PHASE_MS });
      } else if (nextPhase === 2) {
        scale.value = withTiming(0.7, { duration: PHASE_MS, easing: Easing.inOut(Easing.ease) });
        opacity.value = withTiming(0.55, { duration: PHASE_MS });
      }
      // 1 and 3 are holds — no scale change
    };

    const interval = setInterval(tick, PHASE_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
      voice.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // gentle pulse at end before user proceeds
  useEffect(() => {
    if (done) {
      scale.value = withSequence(
        withTiming(1.0, { duration: 600 }),
        withTiming(0.95, { duration: 600 }),
      );
      opacity.value = withTiming(0.75, { duration: 600 });
    }
  }, [done, scale, opacity]);

  const aStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handleAdvance = () => {
    if (done && onComplete) onComplete();
  };

  return (
    <View style={styles.wrap} testID={testID}>
      <Text style={styles.cycle}>
        {done ? "Three breaths complete" : `Breath ${cycle} of ${TOTAL_CYCLES}`}
      </Text>
      <Animated.View style={[styles.outer, aStyle]}>
        <View style={styles.inner} />
      </Animated.View>
      <Text style={styles.phase} testID="breath-phase-text">
        {done ? "You may continue when ready" : PHASES[phase]}
      </Text>
      {done && onComplete && (
        <Pressable onPress={handleAdvance} testID="breath-done-tap" hitSlop={20}>
          <Text style={styles.tapHint}>Tap to continue</Text>
        </Pressable>
      )}
    </View>
  );
}

const SIZE = 220;

const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center" },
  cycle: {
    ...typography.label,
    color: colors.sageDeep,
    marginBottom: 24,
  },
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
    marginTop: 36,
    ...typography.h3,
    color: colors.textPrimary,
    letterSpacing: 1.2,
    textAlign: "center",
  },
  tapHint: {
    ...typography.small,
    color: colors.sageDeep,
    marginTop: 12,
    textTransform: "uppercase",
    letterSpacing: 1.4,
  },
});
