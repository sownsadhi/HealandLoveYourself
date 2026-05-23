import { useRouter } from "expo-router";
import { Heart, Lock, Bell, Sparkles } from "lucide-react-native";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "@/src/components/Button";
import FadeInView from "@/src/components/FadeInView";
import ProgressDots from "@/src/components/ProgressDots";
import { PHILOSOPHY_PAGES } from "@/src/lib/healingContent";
import { prefs } from "@/src/lib/healingStore";
import { ensurePermissions, scheduleDailyReminder } from "@/src/lib/notifications";
import { colors, radius, spacing, typography } from "@/src/theme";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];

// welcome (1) + philosophy pages (3) + privacy (1) + reminder (1)
const TOTAL_PAGES = 3 + PHILOSOPHY_PAGES.length;

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [hour, setHour] = useState(8);
  const [minute, setMinute] = useState(30);
  const [enabled, setEnabled] = useState(true);

  const next = () => setStep((s) => Math.min(s + 1, TOTAL_PAGES - 1));

  const finish = async () => {
    const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    if (enabled) {
      const ok = await ensurePermissions();
      await prefs.setReminder(time, ok);
      if (ok) await scheduleDailyReminder(time);
    } else {
      await prefs.setReminder(time, false);
    }
    await prefs.setOnboarded(true);
    router.replace("/(tabs)/home");
  };

  return (
    <SafeAreaView style={styles.safe} testID="onboarding-screen">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.dotsWrap}>
          <ProgressDots total={TOTAL_PAGES} current={step} testID="onboarding-progress" />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 0 && (
            <FadeInView style={styles.page}>
              <View style={styles.iconBubble}>
                <Heart size={36} color={colors.sage} strokeWidth={1.5} />
              </View>
              <Text style={styles.h1}>Welcome home</Text>
              <Text style={styles.body}>
                Heal and Love Yourself is a peaceful place to reflect, regulate, and reconnect
                with yourself — one gentle practice at a time.
              </Text>
              <Text style={styles.sub}>
                This is your sanctuary. There is no rush, no pressure, no perfect way to do this.
              </Text>
            </FadeInView>
          )}

          {step >= 1 && step <= PHILOSOPHY_PAGES.length && (
            <FadeInView key={`phil-${step}`} style={styles.page}>
              <View style={styles.iconBubble}>
                <Sparkles size={28} color={colors.sage} strokeWidth={1.5} />
              </View>
              <Text style={styles.tagLabel}>{PHILOSOPHY_PAGES[step - 1].tag}</Text>
              <Text style={styles.h1}>{PHILOSOPHY_PAGES[step - 1].title}</Text>
              <Text style={styles.body}>{PHILOSOPHY_PAGES[step - 1].body}</Text>
            </FadeInView>
          )}

          {step === PHILOSOPHY_PAGES.length + 1 && (
            <FadeInView style={styles.page}>
              <View style={styles.iconBubble}>
                <Lock size={32} color={colors.sage} strokeWidth={1.5} />
              </View>
              <Text style={styles.h1}>Your reflections are yours</Text>
              <Text style={styles.body}>
                Heal and Love Yourself does not save your personal prompts, journal entries, or
                emotional responses to our servers by default.
              </Text>
              <Text style={styles.sub}>
                Everything you write stays on your device, in encrypted local storage. You are in
                full control.
              </Text>
              <View style={styles.disclaimer}>
                <Text style={styles.disclaimerText}>
                  This app supports self-reflection and emotional wellness. It is not therapy,
                  medical care, or crisis support.
                </Text>
              </View>
            </FadeInView>
          )}

          {step === TOTAL_PAGES - 1 && (
            <FadeInView style={styles.page}>
              <View style={styles.iconBubble}>
                <Bell size={32} color={colors.sage} strokeWidth={1.5} />
              </View>
              <Text style={styles.h1}>A gentle daily nudge</Text>
              <Text style={styles.body}>
                Choose a time you'd like to be invited back. You can change or turn this off
                anytime.
              </Text>

              <View style={styles.timeRow}>
                <ScrubColumn
                  values={HOURS}
                  selected={hour}
                  onSelect={setHour}
                  format={(v) => String(v).padStart(2, "0")}
                  testIDPrefix="hour"
                />
                <Text style={styles.colon}>:</Text>
                <ScrubColumn
                  values={MINUTES}
                  selected={minute}
                  onSelect={setMinute}
                  format={(v) => String(v).padStart(2, "0")}
                  testIDPrefix="minute"
                />
              </View>

              <Pressable
                onPress={() => setEnabled((v) => !v)}
                style={styles.toggleRow}
                testID="reminder-toggle"
              >
                <View style={[styles.toggle, enabled && styles.toggleOn]}>
                  <View style={[styles.knob, enabled && styles.knobOn]} />
                </View>
                <Text style={styles.toggleLabel}>
                  {enabled ? "Daily reminder on" : "Skip reminders for now"}
                </Text>
              </Pressable>
            </FadeInView>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {step < TOTAL_PAGES - 1 ? (
            <Button label="Continue" onPress={next} testID="onboarding-continue" />
          ) : (
            <Button label="Begin Your Journey" onPress={finish} testID="onboarding-finish" />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function ScrubColumn({
  values,
  selected,
  onSelect,
  format,
  testIDPrefix,
}: {
  values: number[];
  selected: number;
  onSelect: (v: number) => void;
  format: (v: number) => string;
  testIDPrefix: string;
}) {
  return (
    <View style={styles.scrubCol}>
      {values.map((v) => {
        const on = v === selected;
        return (
          <Pressable
            key={v}
            onPress={() => onSelect(v)}
            style={[styles.scrubItem, on && styles.scrubItemOn]}
            testID={`${testIDPrefix}-${v}`}
          >
            <Text style={[styles.scrubText, on && styles.scrubTextOn]}>{format(v)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  dotsWrap: { paddingTop: spacing.md, paddingBottom: spacing.lg },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xl, flexGrow: 1 },
  page: { paddingTop: spacing.lg, alignItems: "flex-start" },
  iconBubble: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.bgSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  h1: { ...typography.h1, color: colors.textPrimary, marginBottom: spacing.md },
  tagLabel: {
    ...typography.label,
    color: colors.sage,
    marginBottom: spacing.sm,
  },
  body: { ...typography.bodyLarge, color: colors.textPrimary, marginBottom: spacing.md },
  sub: { ...typography.body, color: colors.textSecondary },
  disclaimer: {
    marginTop: spacing.xl,
    backgroundColor: colors.bgSoft,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  disclaimerText: { ...typography.small, color: colors.textSecondary, lineHeight: 18 },
  timeRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "center",
    marginTop: spacing.lg,
    height: 180,
  },
  scrubCol: {
    height: 180,
    flexGrow: 0,
  },
  scrubItem: { paddingVertical: 6, paddingHorizontal: 18, borderRadius: radius.pill },
  scrubItemOn: { backgroundColor: colors.bgSoft },
  scrubText: { ...typography.bodyLarge, color: colors.textPlaceholder },
  scrubTextOn: { color: colors.textPrimary, fontWeight: "600", fontSize: 22 },
  colon: { ...typography.h2, color: colors.textPrimary, paddingHorizontal: spacing.sm, marginTop: 4 },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 999,
    backgroundColor: colors.inactive,
    padding: 3,
    justifyContent: "center",
  },
  toggleOn: { backgroundColor: colors.sage },
  knob: { width: 22, height: 22, borderRadius: 999, backgroundColor: colors.card },
  knobOn: { alignSelf: "flex-end" },
  toggleLabel: { ...typography.body, color: colors.textPrimary },
  footer: { paddingHorizontal: spacing.screen, paddingBottom: spacing.md, paddingTop: spacing.sm },
});
