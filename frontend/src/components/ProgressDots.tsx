import React from "react";
import { StyleSheet, View } from "react-native";

import { colors } from "@/src/theme";

type Props = { total: number; current: number; testID?: string };

export default function ProgressDots({ total, current, testID }: Props) {
  return (
    <View style={styles.row} testID={testID}>
      {Array.from({ length: total }).map((_, i) => {
        const active = i <= current;
        return (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: active ? colors.sage : colors.inactive,
                width: active ? 22 : 8,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  dot: { height: 8, borderRadius: 999 },
});
