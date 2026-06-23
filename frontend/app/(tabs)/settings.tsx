import { useFocusEffect, useRouter } from "expo-router";
import { Bell, ChevronRight, Download, Lock, Mic, Music, Shield, Trash2 } from "lucide-react-native";
import React, { useCallback, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "@/src/components/Button";
import Card from "@/src/components/Card";
import { audioPrefs } from "@/src/lib/audioPrefs";
import { exportAllData, prefs, wipeAllPrivateData } from "@/src/lib/healingStore";
import {
  cancelDailyReminder,
  ensurePermissions,
  scheduleDailyReminder,
} from "@/src/lib/notifications";
import { colors, radius, spacing, typography } from "@/src/theme";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];

export default function Settings() {
  const router = useRouter();
  const [time, setTime] = useState("08:30");
  const [enabled, setEnabled] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [ambienceOn, setAmbienceOn] = useState(false);

  const load = useCallback(async () => {
    const r = await prefs.getReminder();
    setTime(r.time);
    setEnabled(r.enabled);
    const a = await audioPrefs.load();
    setVoiceOn(a.voice);
    setAmbienceOn(a.ambience);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const toggleReminder = async (value: boolean) => {
    setEnabled(value);
    if (value) {
      const ok = await ensurePermissions();
      if (!ok) {
        setEnabled(false);
        Alert.alert(
          "Notifications are off",
          "Please enable notifications in your device settings to receive gentle daily reminders.",
        );
        return;
      }
      await prefs.setReminder(time, true);
      await scheduleDailyReminder(time);
    } else {
      await prefs.setReminder(time, false);
      await cancelDailyReminder();
    }
  };

  const setTimeAndSchedule = async (newTime: string) => {
    setTime(newTime);
    await prefs.setReminder(newTime, enabled);
    if (enabled) await scheduleDailyReminder(newTime);
  };

  const onExport = async () => {
    const data = await exportAllData();
    const text = JSON.stringify(data, null, 2);
    try {
      await Share.share({ message: text, title: "Heal and Love Yourself — Export" });
    } catch {
      Alert.alert("Couldn't share", "Your data export is ready but sharing failed.");
    }
  };

  const onWipe = () => {
    Alert.alert(
      "Delete all private data?",
      "Your journal, beliefs, moods, and reflections will be permanently removed from this device.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await wipeAllPrivateData();
            Alert.alert("Gone gently", "All your private data has been removed from this device.");
          },
        },
      ],
    );
  };

  const onResetApp = () => {
    Alert.alert(
      "Reset onboarding?",
      "You'll see the welcome screens next time you open the app. Your data won't be deleted.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          onPress: async () => {
            await prefs.setOnboarded(false);
            router.replace("/onboarding");
          },
        },
      ],
    );
  };

  const [hh, mm] = time.split(":").map((n) => parseInt(n, 10));

  return (
    <SafeAreaView style={styles.safe} testID="settings-screen">
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.label}>Settings</Text>
          <Text style={styles.h1}>Your space</Text>
        </View>

        <Section title="Voice & Sound">
          <Row
            icon={<Mic size={20} color={colors.sageDeep} strokeWidth={1.5} />}
            title="Guided voice"
            subtitle={voiceOn ? "Serena will gently speak to you" : "Silent practice"}
            right={
              <Switch
                value={voiceOn}
                onValueChange={async (v) => {
                  setVoiceOn(v);
                  await audioPrefs.setVoice(v);
                }}
                trackColor={{ false: colors.inactive, true: colors.sage }}
                thumbColor={colors.card}
                testID="voice-switch"
              />
            }
          />
          <Row
            icon={<Music size={20} color={colors.sageDeep} strokeWidth={1.5} />}
            title="Background ambience"
            subtitle={ambienceOn ? "Soft sounds beneath the practice" : "No ambient sound"}
            right={
              <Switch
                value={ambienceOn}
                onValueChange={async (v) => {
                  setAmbienceOn(v);
                  await audioPrefs.setAmbience(v);
                }}
                trackColor={{ false: colors.inactive, true: colors.sage }}
                thumbColor={colors.card}
                testID="ambience-switch"
              />
            }
          />
          <Row
            icon={<Mic size={20} color={colors.sageDeep} strokeWidth={1.5} />}
            title="Voice settings"
            subtitle="Preview Serena and learn more"
            onPress={() => router.push("/voice-guidance")}
            testID="open-voice-settings"
          />
        </Section>

        <Section title="Privacy">
          <Card style={styles.privacyCard}>
            <View style={styles.privacyHead}>
              <Shield size={20} color={colors.sage} strokeWidth={1.5} />
              <Text style={styles.privacyTitle}>Local-only by default</Text>
            </View>
            <Text style={styles.privacyText}>
              Your reflections are yours. Heal and Love Yourself does not save your personal
              prompts, journal entries, or emotional responses to our servers by default.
            </Text>
          </Card>
        </Section>

        <Section title="Daily Reminder">
          <Row
            icon={<Bell size={20} color={colors.sageDeep} strokeWidth={1.5} />}
            title="Gentle daily reminder"
            subtitle={enabled ? `At ${time}` : "Off"}
            right={
              <Switch
                value={enabled}
                onValueChange={toggleReminder}
                trackColor={{ false: colors.inactive, true: colors.sage }}
                thumbColor={colors.card}
                testID="reminder-switch"
              />
            }
          />
          {enabled && (
            <Pressable
              style={styles.timeButton}
              onPress={() => setPickerOpen(true)}
              testID="open-time-picker"
            >
              <Text style={styles.timeLabel}>Time</Text>
              <View style={styles.timeRight}>
                <Text style={styles.timeValue}>{time}</Text>
                <ChevronRight size={18} color={colors.textPlaceholder} strokeWidth={1.5} />
              </View>
            </Pressable>
          )}
        </Section>

        <Section title="Your Data">
          <Row
            icon={<Download size={20} color={colors.sageDeep} strokeWidth={1.5} />}
            title="Export my data"
            subtitle="Share an encrypted JSON of all you've written"
            onPress={onExport}
            testID="export-data"
          />
          <Row
            icon={<Trash2 size={20} color={colors.error} strokeWidth={1.5} />}
            title="Delete all private data"
            subtitle="Cannot be undone"
            onPress={onWipe}
            danger
            testID="delete-data"
          />
          <Row
            icon={<Lock size={20} color={colors.sageDeep} strokeWidth={1.5} />}
            title="Reset onboarding"
            subtitle="See the welcome screens again"
            onPress={onResetApp}
            testID="reset-onboarding"
          />
        </Section>

        <Text style={styles.disclaimer}>
          This app supports self-reflection and emotional wellness. It is not therapy, medical
          care, or crisis support. If you are in distress, please reach out to a qualified
          professional or local emergency services.
        </Text>
      </ScrollView>

      <Modal
        animationType="fade"
        transparent
        visible={pickerOpen}
        onRequestClose={() => setPickerOpen(false)}
      >
        <Pressable style={styles.modalBg} onPress={() => setPickerOpen(false)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>Choose your time</Text>
            <View style={styles.pickerRow}>
              <PickerCol
                values={HOURS}
                selected={hh}
                onSelect={(v) =>
                  setTimeAndSchedule(`${String(v).padStart(2, "0")}:${String(mm).padStart(2, "0")}`)
                }
                testIDPrefix="set-hour"
              />
              <Text style={styles.colon}>:</Text>
              <PickerCol
                values={MINUTES}
                selected={mm}
                onSelect={(v) =>
                  setTimeAndSchedule(`${String(hh).padStart(2, "0")}:${String(v).padStart(2, "0")}`)
                }
                testIDPrefix="set-minute"
              />
            </View>
            <Button
              label="Done"
              onPress={() => setPickerOpen(false)}
              testID="time-picker-done"
              style={{ marginTop: spacing.lg }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function Row({
  icon,
  title,
  subtitle,
  right,
  onPress,
  danger,
  testID,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
  testID?: string;
}) {
  const C: any = onPress ? Pressable : View;
  return (
    <C
      style={styles.row}
      onPress={onPress}
      testID={testID}
      android_ripple={onPress ? { color: colors.bgSoft } : undefined}
    >
      <View style={styles.rowIcon}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, danger && { color: colors.error }]}>{title}</Text>
        {!!subtitle && <Text style={styles.rowSub}>{subtitle}</Text>}
      </View>
      {right ?? (onPress && <ChevronRight size={18} color={colors.textPlaceholder} strokeWidth={1.5} />)}
    </C>
  );
}

function PickerCol({
  values,
  selected,
  onSelect,
  testIDPrefix,
}: {
  values: number[];
  selected: number;
  onSelect: (v: number) => void;
  testIDPrefix: string;
}) {
  return (
    <ScrollView style={styles.pickerCol} showsVerticalScrollIndicator={false}>
      {values.map((v) => {
        const on = v === selected;
        return (
          <Pressable
            key={v}
            onPress={() => onSelect(v)}
            style={[styles.pickerItem, on && styles.pickerItemOn]}
            testID={`${testIDPrefix}-${v}`}
          >
            <Text style={[styles.pickerText, on && styles.pickerTextOn]}>
              {String(v).padStart(2, "0")}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl },
  header: { paddingTop: spacing.md, marginBottom: spacing.lg },
  label: { ...typography.label, color: colors.textSecondary, marginBottom: 4 },
  h1: { ...typography.h1, color: colors.textPrimary },
  section: { marginBottom: spacing.lg },
  sectionLabel: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    paddingLeft: spacing.xs,
  },
  sectionBody: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  privacyCard: { backgroundColor: colors.bgSoft, padding: spacing.lg },
  privacyHead: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.sm },
  privacyTitle: { ...typography.h3, color: colors.textPrimary, fontWeight: "600" },
  privacyText: { ...typography.body, color: colors.textPrimary, lineHeight: 22 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.bgSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { ...typography.bodyLarge, color: colors.textPrimary, fontWeight: "500" },
  rowSub: { ...typography.small, color: colors.textSecondary, marginTop: 2 },
  timeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  timeLabel: { ...typography.body, color: colors.textPrimary },
  timeRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  timeValue: { ...typography.bodyLarge, color: colors.textPrimary, fontWeight: "600" },
  disclaimer: {
    ...typography.small,
    color: colors.textPlaceholder,
    textAlign: "center",
    lineHeight: 18,
    marginTop: spacing.md,
  },
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(58,57,55,0.4)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  modalCard: {
    width: "100%",
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  modalTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  pickerRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", height: 200 },
  pickerCol: { width: 80, maxHeight: 200 },
  pickerItem: { paddingVertical: 8, paddingHorizontal: 16, alignItems: "center", borderRadius: radius.pill },
  pickerItemOn: { backgroundColor: colors.bgSoft },
  pickerText: { ...typography.bodyLarge, color: colors.textPlaceholder },
  pickerTextOn: { color: colors.textPrimary, fontWeight: "700", fontSize: 22 },
  colon: { ...typography.h2, color: colors.textPrimary, paddingHorizontal: spacing.sm },
});
