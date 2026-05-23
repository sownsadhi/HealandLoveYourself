import { useFocusEffect } from "expo-router";
import { Lock, Trash2 } from "lucide-react-native";
import React, { useCallback, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Card from "@/src/components/Card";
import { JournalEntry, journal } from "@/src/lib/healingStore";
import { colors, spacing, typography } from "@/src/theme";

function fmt(ts: number) {
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function JournalTab() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);

  const load = useCallback(async () => {
    setEntries(await journal.list());
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const remove = (id: string) => {
    Alert.alert("Delete entry?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await journal.remove(id);
          await load();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} testID="journal-screen">
      <View style={styles.header}>
        <Text style={styles.label}>Private</Text>
        <Text style={styles.h1}>Journal</Text>
        <View style={styles.privacyRow}>
          <Lock size={14} color={colors.sageDeep} strokeWidth={1.5} />
          <Text style={styles.privacy}>Stored locally on this device only</Text>
        </View>
      </View>

      <FlatList
        data={entries}
        keyExtractor={(e) => e.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Card style={styles.empty} testID="journal-empty">
            <Text style={styles.emptyTitle}>Your pages are blank</Text>
            <Text style={styles.emptyBody}>
              Begin today's practice to gently fill them. Anything you write stays here, with
              you.
            </Text>
          </Card>
        }
        renderItem={({ item }) => (
          <Card style={styles.entry} testID={`journal-entry-${item.id}`}>
            <View style={styles.entryHead}>
              <Text style={styles.entryDate}>{fmt(item.ts)}</Text>
              <Pressable
                onPress={() => remove(item.id)}
                hitSlop={10}
                testID={`journal-delete-${item.id}`}
              >
                <Trash2 size={16} color={colors.textPlaceholder} strokeWidth={1.5} />
              </Pressable>
            </View>
            {!!item.prompt && <Text style={styles.entryPrompt}>{item.prompt}</Text>}
            <Text style={styles.entryText}>{item.text}</Text>
          </Card>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.screen, paddingTop: spacing.md, paddingBottom: spacing.md },
  label: { ...typography.label, color: colors.textSecondary, marginBottom: 4 },
  h1: { ...typography.h1, color: colors.textPrimary },
  privacyRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  privacy: { ...typography.small, color: colors.sageDeep },
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xl, gap: spacing.md },
  empty: { alignItems: "flex-start", marginTop: spacing.md },
  emptyTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: 6 },
  emptyBody: { ...typography.body, color: colors.textSecondary, lineHeight: 22 },
  entry: { gap: 6 },
  entryHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  entryDate: { ...typography.label, color: colors.textSecondary },
  entryPrompt: { ...typography.small, color: colors.sageDeep, fontStyle: "italic" },
  entryText: { ...typography.body, color: colors.textPrimary, lineHeight: 22, marginTop: 4 },
});
