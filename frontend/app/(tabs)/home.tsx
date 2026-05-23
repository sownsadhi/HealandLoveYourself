import { useFocusEffect, useRouter } from "expo-router";
import { ArrowRight, Flame, Sparkles, Heart } from "lucide-react-native";
import React, { useCallback, useState } from "react";
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "@/src/components/Button";
import Card from "@/src/components/Card";
import FadeInView from "@/src/components/FadeInView";
import { QUOTES, STEPS, EMOTIONS } from "@/src/lib/healingContent";
import { haptic } from "@/src/lib/haptics";
import { IMAGES } from "@/src/lib/images";
import { mood, prefs } from "@/src/lib/healingStore";
import { colors, radius, shadow, spacing, typography } from "@/src/theme";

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
    <SafeAreaView style={styles.safe} testID="home-screen">
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <FadeInView delay={0}>
          <View style={styles.header}>
            <Text style={styles.greeting}>{greeting()}</Text>
            <Text style={styles.h1}>Welcome back, love</Text>
          </View>
        </FadeInView>

        <FadeInView delay={80}>
          <Card style={styles.heroCard}>
          <View style={styles.heroRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Today's Practice</Text>
              <Text style={styles.heroTitle}>
                {completedToday ? "You've shown up today" : "Your sanctuary awaits"}
              </Text>
              <Text style={styles.heroSub}>
                {completedToday
                  ? "Beautiful. Return any time you need to."
                  : `Step ${Math.max(1, lastStep + 1)} of 8 · About 8 minutes`}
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
        </Card>
        </FadeInView>

        <FadeInView delay={160}>
        <View style={styles.statsRow}>
          <Stat
            icon={<Flame size={18} color={colors.sageDeep} strokeWidth={1.5} />}
            label="Streak"
            value={`${streak} ${streak === 1 ? "day" : "days"}`}
          />
          <Stat
            icon={<Sparkles size={18} color={colors.sageDeep} strokeWidth={1.5} />}
            label="Today"
            value={`${progress}/8`}
          />
        </View>
        </FadeInView>

        <FadeInView delay={220}>
        <ImageBackground
          source={{ uri: IMAGES.zenStones }}
          imageStyle={styles.quoteBgImg}
          style={styles.quoteCard}
        >
          <View style={styles.quoteOverlay} />
          <View style={{ position: "relative" }}>
            <Heart size={20} color={colors.sage} strokeWidth={1.5} />
            <Text style={styles.quote} testID="daily-quote">
              "{quote}"
            </Text>
          </View>
        </ImageBackground>
        </FadeInView>

        <FadeInView delay={280}>
        <View style={styles.moodSection}>
          <Text style={styles.sectionTitle}>How are you, gently?</Text>
          <Text style={styles.sectionSub}>A quick check-in. No pressure.</Text>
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
            <Text style={styles.moodConfirm} testID="mood-confirmation">
              Noted, gently. Saved privately on this device.
            </Text>
          )}
        </View>

        <View style={styles.stepsList}>
          <Text style={styles.sectionTitle}>The 8-step ritual</Text>
          {STEPS.map((s, i) => {
            const done = completedToday || i < lastStep;
            return (
              <Pressable
                key={s.key}
                style={styles.stepRow}
                onPress={() => router.push(`/flow/${s.key}`)}
                testID={`step-${s.key}`}
              >
                <View style={[styles.stepNum, done && styles.stepNumDone]}>
                  <Text style={[styles.stepNumText, done && { color: colors.textInverse }]}>
                    {i + 1}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepTitle}>{s.title}</Text>
                  <Text style={styles.stepSub}>{s.subtitle}</Text>
                </View>
                <ArrowRight size={18} color={colors.textPlaceholder} strokeWidth={1.5} />
              </Pressable>
            );
          })}
        </View>
        </FadeInView>

        <Text style={styles.disclaimer} testID="home-disclaimer">
          This app supports self-reflection and emotional wellness. It is not therapy, medical
          care, or crisis support.
        </Text>
      </ScrollView>
    </SafeAreaView>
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

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.stat}>
      <View style={styles.statIcon}>{icon}</View>
      <View>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{value}</Text>
      </View>
    </View>
  );
}

function ProgressRing({ percent }: { percent: number }) {
  // simple visual ring using overlapping circles + arc text
  return (
    <View style={ringStyles.wrap} testID="progress-ring">
      <View style={[ringStyles.outer, { borderColor: colors.inactive }]} />
      <View
        style={[
          ringStyles.outer,
          {
            borderColor: colors.sage,
            transform: [{ rotate: `${(percent / 100) * 360 - 90}deg` }],
            borderTopColor: colors.sage,
            borderRightColor: percent > 25 ? colors.sage : "transparent",
            borderBottomColor: percent > 50 ? colors.sage : "transparent",
            borderLeftColor: percent > 75 ? colors.sage : "transparent",
            position: "absolute",
          },
        ]}
      />
      <Text style={ringStyles.text}>{percent}%</Text>
    </View>
  );
}

const ringStyles = StyleSheet.create({
  wrap: { width: 72, height: 72, alignItems: "center", justifyContent: "center" },
  outer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 6,
    position: "absolute",
  },
  text: { ...typography.body, fontWeight: "700", color: colors.textPrimary },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl },
  header: { paddingTop: spacing.md, marginBottom: spacing.lg },
  greeting: { ...typography.label, color: colors.textSecondary, marginBottom: 4 },
  h1: { ...typography.h1, color: colors.textPrimary },
  heroCard: { marginBottom: spacing.md },
  heroRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  label: { ...typography.label, color: colors.sageDeep, marginBottom: 6 },
  heroTitle: { ...typography.h2, color: colors.textPrimary, marginBottom: 6 },
  heroSub: { ...typography.body, color: colors.textSecondary },
  statsRow: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.lg },
  stat: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    ...shadow.card,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  statLabel: { ...typography.label, color: colors.textSecondary },
  statValue: { ...typography.bodyLarge, color: colors.textPrimary, fontWeight: "600" },
  quoteCard: {
    marginBottom: spacing.lg,
    borderRadius: radius.lg,
    overflow: "hidden",
    padding: spacing.lg,
    backgroundColor: colors.bgSoft,
    ...shadow.card,
  },
  quoteBgImg: { opacity: 0.18, borderRadius: radius.lg },
  quoteOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.bgSoft,
    opacity: 0.55,
  },
  quote: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
    fontStyle: "italic",
    marginTop: spacing.sm,
    lineHeight: 26,
  },
  moodSection: { marginBottom: spacing.lg },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: 4 },
  sectionSub: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.md },
  moodRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  moodPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.inactive,
  },
  moodPillOn: { backgroundColor: colors.sage, borderColor: colors.sage },
  moodText: { ...typography.body, color: colors.textPrimary },
  moodConfirm: { ...typography.small, color: colors.sageDeep, marginTop: spacing.sm },
  stepsList: { marginTop: spacing.sm },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  stepNum: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumDone: { backgroundColor: colors.sage },
  stepNumText: { ...typography.body, color: colors.textPrimary, fontWeight: "600" },
  stepTitle: { ...typography.bodyLarge, color: colors.textPrimary, fontWeight: "500" },
  stepSub: { ...typography.small, color: colors.textSecondary, marginTop: 2 },
  disclaimer: {
    ...typography.small,
    color: colors.textPlaceholder,
    textAlign: "center",
    marginTop: spacing.xl,
    paddingHorizontal: spacing.md,
    lineHeight: 18,
  },
});
