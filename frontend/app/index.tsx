import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { colors } from "@/src/theme";
import { prefs } from "@/src/lib/healingStore";

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const onboarded = await prefs.isOnboarded();
      if (cancelled) return;
      router.replace(onboarded ? "/(tabs)/home" : "/onboarding");
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <View style={styles.container} testID="splash-loading">
      <ActivityIndicator color={colors.sage} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
});
