// Voice Guidance — explains the soothing voice experience and lets users preview.
import { useRouter } from "expo-router";
import { ChevronLeft, Mic, Volume2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "@/src/components/Button";
import FadeInView from "@/src/components/FadeInView";
import GlassCard from "@/src/components/GlassCard";
import ScreenGradient from "@/src/components/ScreenGradient";
import { voice } from "@/src/lib/voice";
import { colors, spacing, typography } from "@/src/theme";

const SAMPLES = [
  "Take your time… breathe gently… you are safe here.",
  "Your thoughts have been gently held here.",
  "Letting it go… you don't have to carry this anymore.",
  "Beautiful… you are here. The practice is showing up.",
];

const BACKEND = process.env.EXPO_PUBLIC_BACKEND_URL ?? "";

export default function VoiceGuidance() {
  const router = useRouter();
  const [serenaActive, setSerenaActive] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const url = `${BACKEND}/api/voice/health`;
        const r = await fetch(url);
        if (!r.ok) {
          setSerenaActive(false);
          return;
        }
        const data = (await r.json()) as { configured?: boolean };
        // Probe a one-character TTS to detect free-tier blocks
        const probe = await fetch(`${BACKEND}/api/voice/tts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: "I am here." }),
        });
        setSerenaActive(Boolean(data.configured && probe.ok));
      } catch {
        setSerenaActive(false);
      }
    })();
    return () => voice.stop();
  }, []);

  return (
    <ScreenGradient variant="hero">
      <SafeAreaView style={{ flex: 1 }} testID="voice-guidance">
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            style={styles.backBtn}
            testID="vg-back"
          >
            <ChevronLeft size={24} color={colors.textPrimary} strokeWidth={1.5} />
          </Pressable>
          <Text style={styles.headerTitle}>Voice</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <FadeInView delay={0}>
            <View style={styles.hero}>
              <View style={styles.iconBubble}>
                <Mic size={28} color={colors.sage} strokeWidth={1.5} />
              </View>
              <Text style={styles.h1}>A soft voice{"\n"}walks beside you.</Text>
              <Text style={styles.sub}>
                Your guide speaks slowly, like a healing meditation — never rushing, never
                demanding. Just present.
              </Text>
            </View>
          </FadeInView>

          <FadeInView delay={120}>
            <GlassCard style={styles.statusCard}>
              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor:
                        serenaActive === null
                          ? colors.textPlaceholder
                          : serenaActive
                            ? colors.sage
                            : colors.blushDeep,
                    },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.statusTitle}>
                    {serenaActive === null
                      ? "Checking your guide…"
                      : serenaActive
                        ? "Serena, your guide, is here"
                        : "Soft on-device voice"}
                  </Text>
                  <Text style={styles.statusBody}>
                    {serenaActive === null
                      ? ""
                      : serenaActive
                        ? "Premium ElevenLabs voice, warm and grounding."
                        : "Your device's gentlest female voice. ElevenLabs Serena will activate once your account is verified."}
                  </Text>
                </View>
              </View>
            </GlassCard>
          </FadeInView>

          <FadeInView delay={200}>
            <Text style={styles.section}>Preview</Text>
            <View style={{ gap: spacing.sm }}>
              {SAMPLES.map((s, i) => (
                <Pressable
                  key={i}
                  onPress={() => voice.speak(s)}
                  testID={`vg-sample-${i}`}
                >
                  <GlassCard style={styles.sampleCard} intensity="soft">
                    <Volume2 size={18} color={colors.sageDeep} strokeWidth={1.5} />
                    <Text style={styles.sampleText}>"{s}"</Text>
                  </GlassCard>
                </Pressable>
              ))}
            </View>
          </FadeInView>

          <FadeInView delay={300}>
            <GlassCard style={styles.philosophyCard}>
              <Text style={styles.philosophyTitle}>Why a voice at all?</Text>
              <Text style={styles.philosophyBody}>
                A gentle voice — feminine, slow, warm — helps your nervous system regulate.
                Reading words requires effort. Hearing them, especially in a soft tone, lets
                your body soften and the message land deeper.{"\n\n"}
                You can also use the app silently. Both are healing.
              </Text>
            </GlassCard>
          </FadeInView>

          <View style={{ height: spacing.xl }} />
          <Button
            label="Return Home"
            variant="secondary"
            onPress={() => router.back()}
            testID="vg-return"
          />
        </ScrollView>
      </SafeAreaView>
    </ScreenGradient>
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
  hero: { paddingTop: spacing.md, marginBottom: spacing.lg },
  iconBubble: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.6)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  h1: { ...typography.h1, color: colors.textPrimary, marginBottom: spacing.sm },
  sub: { ...typography.bodyLarge, color: colors.textSecondary, lineHeight: 26 },
  statusCard: { marginBottom: spacing.lg },
  statusRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md },
  statusDot: { width: 12, height: 12, borderRadius: 6, marginTop: 6 },
  statusTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: 4 },
  statusBody: { ...typography.body, color: colors.textSecondary, lineHeight: 22 },
  section: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  sampleCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
  },
  sampleText: { ...typography.body, color: colors.textPrimary, flex: 1, fontStyle: "italic" },
  philosophyCard: { marginTop: spacing.lg },
  philosophyTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.sm },
  philosophyBody: { ...typography.body, color: colors.textSecondary, lineHeight: 22 },
});
