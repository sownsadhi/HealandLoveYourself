// Profile dashboard — streak, releases, journal count, mood patterns.
import { useFocusEffect, useRouter } from "expo-router";
import {
  ChevronLeft,
  Flame,
  BookOpen,
  Wind,
  Heart,
  Sparkles,
} from "lucide-react-native";
import React, { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import FadeInView from "@/src/components/FadeInView";
import GlassCard from "@/src/components/GlassCard";
import ScreenGradient from "@/src/components/ScreenGradient";
import { beliefs, clarityNotes, journal, mood, prefs } from "@/src/lib/healingStore";
import { colors, radius, spacing, typography } from "@/src/theme";

export default function Profile() {
  const router = useRouter();
  const [streak, setStreak] = useState(0);
  const [journalCount, setJournalCount] = useState(0);
  const [moodCount, setMoodCount] = useState(0);
  const [beliefCount, setBeliefCount] = useState(0);
  const [clarityCount, setClarityCount] = useState(0);
  const [topMood, setTopMood] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const [s, j, m, b, c] = await Promise.all([
          prefs.getLastSession(),
          journal.list(),
          mood.list(),
          beliefs.list(),
          clarityNotes.list(),
        ]);
        if (!active) return;
        setStreak(s.streak);
        setJournalCount(j.length);
        setMoodCount(m.length);
        setBeliefCount(b.length);
        setClarityCount(c.length);
        // Top mood
        if (m.length > 0) {
          const tally: Record<string, number> = {};
          for (const entry of m) {
            for (const emo of entry.emotions) tally[emo] = (tally[emo] ?? 0) + 1;
          }
          const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
          if (top) setTopMood(top[0]);
        }
      })();
      return () => {
        active = false;
      };
    }, []),
  );

  const totalSteps = journalCount + moodCount + beliefCount + clarityCount;

  return (
    <ScreenGradient variant="hero">
      <SafeAreaView style={{ flex: 1 }} testID="profile-screen">
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            style={styles.backBtn}
            testID="profile-back"
          >
            <ChevronLeft size={24} color={colors.textPrimary} strokeWidth={1.5} />
          </Pressable>
          <Text style={styles.headerTitle}>Your journey</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <FadeInView delay={0}>
            <View style={styles.hero}>
              <Text style={styles.heroLabel}>You've been gentle with yourself</Text>
              <Text style={styles.heroNum}>{streak}</Text>
              <Text style={styles.heroSub}>
                {streak === 1 ? "day in a row" : "days in a row"}
              </Text>
            </View>
          </FadeInView>

          <FadeInView delay={120}>
            <View style={styles.grid}>
              <StatTile
                icon={<BookOpen size={20} color={colors.sageDeep} strokeWidth={1.6} />}
                value={journalCount}
                label="reflections held"
              />
              <StatTile
                icon={<Wind size={20} color={colors.sageDeep} strokeWidth={1.6} />}
                value={beliefCount}
                label="beliefs rewritten"
              />
              <StatTile
                icon={<Heart size={20} color={colors.sageDeep} strokeWidth={1.6} />}
                value={moodCount}
                label="check-ins"
              />
              <StatTile
                icon={<Sparkles size={20} color={colors.sageDeep} strokeWidth={1.6} />}
                value={clarityCount}
                label="moments of clarity"
              />
            </View>
          </FadeInView>

          {topMood && (
            <FadeInView delay={220}>
              <GlassCard style={styles.insightCard}>
                <Text style={styles.insightLabel}>Most felt</Text>
                <Text style={styles.insightValue}>{topMood}</Text>
                <Text style={styles.insightBody}>
                  This emotion has been visiting you. Healing is in meeting it gently, again and
                  again.
                </Text>
              </GlassCard>
            </FadeInView>
          )}

          <FadeInView delay={300}>
            <GlassCard style={styles.heartCard}>
              <View style={styles.heartIcon}>
                <Flame size={22} color={colors.sage} strokeWidth={1.5} />
              </View>
              <Text style={styles.heartTitle}>{totalSteps} small acts of love</Text>
              <Text style={styles.heartBody}>
                Every journal entry, every breath, every belief you rewrote — they are quietly
                rewiring your subconscious. You are building emotional safety, day by day.
              </Text>
            </GlassCard>
          </FadeInView>
        </ScrollView>
      </SafeAreaView>
    </ScreenGradient>
  );
}

function StatTile({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
}) {
  return (
    <GlassCard style={styles.tile} intensity="soft">
      <View style={styles.tileIcon}>{icon}</View>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { ...typography.h3, color: colors.textPrimary },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl },
  hero: { alignItems: "center", paddingVertical: spacing.xl },
  heroLabel: { ...typography.label, color: colors.textSecondary, marginBottom: spacing.md },
  heroNum: { ...typography.display, color: colors.textPrimary, fontSize: 96, lineHeight: 100 },
  heroSub: { ...typography.bodyLarge, color: colors.textSecondary, marginTop: 4 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  tile: {
    width: "48.5%",
    padding: spacing.md,
    alignItems: "flex-start",
  },
  tileIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(126,148,114,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  tileValue: { ...typography.h1, color: colors.textPrimary, fontWeight: "600" },
  tileLabel: {
    ...typography.small,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  insightCard: { marginTop: spacing.sm },
  insightLabel: { ...typography.label, color: colors.sageDeep, marginBottom: 4 },
  insightValue: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.sm },
  insightBody: { ...typography.body, color: colors.textSecondary, lineHeight: 22 },
  heartCard: { marginTop: spacing.md, alignItems: "center" },
  heartIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(126,148,114,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  heartTitle: {
    ...typography.h2,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  heartBody: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
});
