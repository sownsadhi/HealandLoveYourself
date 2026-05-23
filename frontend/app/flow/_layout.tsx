import { Stack } from "expo-router";
import React from "react";

export default function FlowLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: "fade" }} />;
}
