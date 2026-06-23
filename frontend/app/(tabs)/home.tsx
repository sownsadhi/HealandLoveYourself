import { useFocusEffect, useRouter } from "expo-router";
import { ArrowRight, Flame, Sparkles, Heart, Mic } from "lucide-react-native";
import React, { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "@/src/components/Button";
import FadeInView from "@/src/components/FadeInView";
import GlassCard from "@/src/components/GlassCard";
import ScreenGradient from "@/src/components/ScreenGradient";
import { QUOTES, STEPS, EMOTIONS, MOOD_REFLECTIONS } from "@/src/lib/healingContent";
import { haptic } from "@/src/lib/haptics";
import { mood, prefs } from "@/src/lib/healingStore";
import { voice } from "@/src/lib/voice";
import { colors, radius, spacing, typography } from "@/src/theme";

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function Home() {
  const router = useRouter();
  const [streak, setStreak] = useState(0);
  const [lastStep, setLastStep] = useState(0);
  const [completedToday, setCompletedToday] = useState(false);
  const [quote, setQuote] = useState(QUOTES[0]);
  const [quickMood, setQuickMood] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const { date, step, streak: s } = await prefs.getLastSession();
        if (!active) return;
        setStreak(s);
        setCompletedToday(date === todayKey());
        setLastStep(step);
        setQuote(QUOTES[new Date().getDate() % QUOTES.length]);
      })();
      return () => {
        active = false;
      };
    }, []),
  );

  const progress = completedToday ? 8 : lastStep;
  const pct = Math.round((progress / 8) * 100);

  const startOrContinue = () => {
    const startStep = completedToday ? 0 : Math.min(lastStep, 7);
    router.push(`/flow/${STEPS[startStep].key}`);
  };

  const saveQuickMood = async (emo: string) => {
    haptic.select();
    setQuickMood(emo);
    await mood.add({ ts: Date.now(), emotions: [emo], intensity: 3 });
  };

  return (
    <ScreenGradient variant="hero">
      <SafeAreaView style={{ flex: 1 }} testID="home-screen">
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <FadeInView delay={0}>
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <Text style={styles.greeting}>{greeting()}</Text>
                <Text style={styles.h1}>Welcome back,{"\n"}love.</Text>
              </View>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Pressable
                  onPress={() => router.push("/profile")}
                  style={styles.voiceBtn}
                  hitSlop={12}
                  testID="profile-link"
                >
                  <Sparkles size={18} color={colors.sageDeep} strokeWidth={1.7} />
                </Pressable>
                <Pressable
                  onPress={() => router.push("/voice-guidance")}
                  style={styles.voiceBtn}
                  hitSlop={12}
                  testID="voice-guidance-link"
                >
                  <Mic size={18} color={colors.sageDeep} strokeWidth={1.7} />
                </Pressable>
              </View>
            </View>
          </FadeInView>

          <FadeInView delay={80}>
            <GlassCard style={styles.heroCard}>
              <View style={styles.heroRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Today's Practice</Text>
                  <Text style={styles.heroTitle}>
                    {completedToday ? "You've shown up today" : "Your sanctuary"}
                  </Text>
                  <Text style={styles.heroSub}>
                    {completedToday
                      ? "Beautiful. Return when you need to."
                      : `Step ${Math.max(1, lastStep + 1)} of 8 · ~8 minutes`}
                  </Text>
                </View>
                <ProgressRing percent={pct} />
              </View>
              <Button
                label={
                  completedToday
                    ? "Practice Again"
                    : lastStep > 0
                      ? "Continue Today's Practice"
                      : "Begin Today's Practice"
                }
                onPress={startOrContinue}
                testID="begin-practice-button"
                icon={<ArrowRight size={18} color={colors.textInverse} strokeWidth={1.8} />}
                style={{ marginTop: spacing.lg }}
              />
              <View style={styles.heroFooter}>
                <View style={styles.heroStat}>
                  <Flame size={14} color={colors.sageDeep} strokeWidth={1.6} />
                  <Text style={styles.heroStatText}>
                    {streak} {streak === 1 ? "day" : "days"}
                  </Text>
                </View>
                <View style={styles.heroStatDivider} />
                <View style={styles.heroStat}>
                  <Sparkles size={14} color={colors.sageDeep} strokeWidth={1.6} />
                  <Text style={styles.heroStatText}>{progress}/8 today</Text>
                </View>
              </View>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={160}>
            <GlassCard style={styles.quoteCard} intensity="soft">
              <Heart size={18} color={colors.sage} strokeWidth={1.6} />
              <Text style={styles.quote} testID="daily-quote">
                "{quote}"
              </Text>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={240}>
            <View style={styles.moodSection}>
              <Text style={styles.sectionTitle}>How are you, gently?</Text>
              <View style={styles.moodRow}>
                {EMOTIONS.slice(0, 6).map((e) => (
                  <Pressable
                    key={e}
                    onPress={() => saveQuickMood(e)}
                    style={[styles.moodPill, quickMood === e && styles.moodPillOn]}
                    testID={`quick-mood-${e.toLowerCase()}`}
                  >
                    <Text
                      style={[styles.moodText, quickMood === e && { color: colors.textInverse }]}
                    >
                      {e}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {!!quickMood && (
                <GlassCard style={styles.moodReflectCard} intensity="soft" testID="mood-reflection">
                  <Text style={styles.moodReflectText}>
                    {MOOD_REFLECTIONS[quickMood] ?? "Noted, gently. We'll go at your pace today."}
                  </Text>
                </GlassCard>
              )}
            </View>

            <View style={styles.stepsCompact}>
              <View style={styles.stepsCompactHead}>
                <Text style={styles.sectionTitle}>The 8-step ritual</Text>
                <Text style={styles.sectionLink}>Tap any to begin</Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.stepsStrip}
              >
                {STEPS.map((s, i) => {
                  const done = completedToday || i < lastStep;
                  return (
                    <Pressable
                      key={s.key}
                      style={[styles.stepChip, done && styles.stepChipDone]}
                      onPress={() => {
                        haptic.light();
                        voice.stop();
                        router.push(`/flow/${s.key}`);
                      }}
                      testID={`step-${s.key}`}
                    >
                      <Text style={[styles.stepChipNum, done && { color: colors.textInverse }]}>
                        {i + 1}
                      </Text>
                      <Text style={[styles.stepChipTitle, done && { color: colors.textInverse }]}>
                        {s.title}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </FadeInView>
        </ScrollView>
      </SafeAreaView>
    </ScreenGradient>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Late night";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Soft night";
}

function ProgressRing({ percent }: { percent: number }) {
  return (
    <View style={ringStyles.wrap} testID="progress-ring">
      <View style={[ringStyles.outer, { borderColor: colors.inactive }]} />
      <View
        style={[
          ringStyles.outer,
          {
            borderTopColor: colors.sage,
            borderRightColor: percent > 25 ? colors.sage : "transparent",
            borderBottomColor: percent > 50 ? colors.sage : "transparent",
            borderLeftColor: percent > 75 ? colors.sage : "transparent",
            transform: [{ rotate: `${(percent / 100) * 360 - 90}deg` }],
            position: "absolute",
          },
        ]}
      />
      <Text style={ringStyles.text}>{percent}%</Text>
    </View>
  );
}

const ringStyles = StyleSheet.create({
  wrap: { width: 78, height: 78, alignItems: "center", justifyContent: "center" },
  outer: { width: 78, height: 78, borderRadius: 39, borderWidth: 6, position: "absolute" },
  text: { ...typography.body, fontWeight: "700", color: colors.textPrimary },
});

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xl },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingTop: spacing.md,
    marginBottom: spacing.lg,
  },
  greeting: { ...typography.label, color: colors.textSecondary, marginBottom: 6 },
  h1: { ...typography.display, color: colors.textPrimary },
  voiceBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cardGlass,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
    marginTop: 8,
  },
  heroCard: { marginBottom: spacing.md },
  heroRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  label: { ...typography.label, color: colors.sageDeep, marginBottom: 6 },
  heroTitle: { ...typography.h2, color: colors.textPrimary, marginBottom: 4 },
  heroSub: { ...typography.body, color: colors.textSecondary },
  heroFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(46,44,41,0.06)",
    gap: spacing.md,
  },
  heroStat: { flexDirection: "row", alignItems: "center", gap: 6 },
  heroStatText: { ...typography.small, color: colors.textSecondary, fontWeight: "500" },
  heroStatDivider: { width: 1, height: 16, backgroundColor: "rgba(46,44,41,0.08)" },
  quoteCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  quote: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontStyle: "italic",
    flex: 1,
    lineHeight: 26,
  },
  moodSection: { marginBottom: spacing.md },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.sm },
  moodRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  moodPill: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.cardGlass,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
  },
  moodPillOn: { backgroundColor: colors.sage, borderColor: colors.sage },
  moodText: { ...typography.body, color: colors.textPrimary },
  moodReflectCard: { marginTop: spacing.md, padding: spacing.md },
  moodReflectText: {
    ...typography.body,
    color: colors.textPrimary,
    fontStyle: "italic",
    lineHeight: 22,
  },
  stepsCompact: { marginTop: spacing.sm },
  stepsCompactHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: spacing.sm,
  },
  sectionLink: { ...typography.small, color: colors.textPlaceholder },
  stepsStrip: { gap: spacing.sm, paddingRight: spacing.md, paddingVertical: 4 },
  stepChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.cardGlass,
    borderRadius: radius.pill,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.6)",
  },
  stepChipDone: { backgroundColor: colors.sage, borderColor: colors.sage },
  stepChipNum: {
    ...typography.small,
    fontWeight: "700",
    color: colors.sageDeep,
    minWidth: 16,
  },
  stepChipTitle: { ...typography.body, color: colors.textPrimary, fontWeight: "500" },
});
