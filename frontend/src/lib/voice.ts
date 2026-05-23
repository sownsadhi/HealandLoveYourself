// Gentle on-device TTS for guided breathwork and affirmations.
// Uses expo-speech (free, no API, calm system voice).
import * as Speech from "expo-speech";
import { Platform } from "react-native";

const DEFAULT_OPTS: Speech.SpeechOptions = {
  rate: Platform.OS === "ios" ? 0.46 : 0.85, // iOS scale differs from Android
  pitch: 1.0,
  language: "en-US",
};

export const voice = {
  speak: (text: string, opts: Partial<Speech.SpeechOptions> = {}) => {
    try {
      Speech.stop();
      Speech.speak(text, { ...DEFAULT_OPTS, ...opts });
    } catch {
      // silent fallback (web)
    }
  },
  stop: () => {
    try {
      Speech.stop();
    } catch {
      // ignore
    }
  },
  isAvailable: async () => {
    try {
      // Web returns true for getAvailableVoicesAsync but speak silently no-ops on some browsers
      const voices = await Speech.getAvailableVoicesAsync();
      return voices.length > 0;
    } catch {
      return false;
    }
  },
};
