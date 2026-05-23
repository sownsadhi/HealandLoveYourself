// Soft, soothing feminine voice for healing app guidance.
// Selects the gentlest available voice (Samantha on iOS, female en voices on Android).
// Slow rate + natural pauses for meditation-like delivery.
import * as Speech from "expo-speech";
import { Platform } from "react-native";

// Voices we prefer in order — known soft / feminine en voices across platforms.
// On iOS, "Samantha" is the calm default female. On Android, "en-us-x-iol/tpf" are softer female TTS.
const PREFERRED_VOICE_PATTERNS: RegExp[] = [
  /samantha/i, // iOS (calm female)
  /karen/i, // iOS en-AU female
  /moira/i, // iOS en-IE female
  /tessa/i, // iOS en-ZA female
  /fiona/i, // iOS en-scotland female
  /serena/i, // iOS en-GB female
  /en-us-x-iol/i, // Android Google female
  /en-us-x-tpf/i, // Android Google female
  /en-gb-x-gba/i, // Android Google GB female
  /en-gb-x-fis/i, // Android Google GB female
  /female/i, // last resort
];

let cachedVoiceId: string | null = null;
let cacheTried = false;

async function pickVoice(): Promise<string | null> {
  if (cacheTried) return cachedVoiceId;
  cacheTried = true;
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    if (!voices || voices.length === 0) return null;
    // First, restrict to English voices
    const englishVoices = voices.filter((v) => /^en[-_]/i.test(v.language ?? ""));
    const pool = englishVoices.length ? englishVoices : voices;

    for (const re of PREFERRED_VOICE_PATTERNS) {
      const match = pool.find(
        (v) => re.test(v.identifier ?? "") || re.test(v.name ?? ""),
      );
      if (match) {
        cachedVoiceId = match.identifier;
        return cachedVoiceId;
      }
    }
    // Fallback: any en voice
    if (englishVoices[0]) {
      cachedVoiceId = englishVoices[0].identifier;
    }
  } catch {
    // ignore
  }
  return cachedVoiceId;
}

// Slow, soft delivery. iOS rate scale differs from Android.
// Lower = slower / more meditative.
const BASE_OPTS = (): Speech.SpeechOptions => ({
  rate: Platform.OS === "ios" ? 0.38 : 0.78,
  pitch: Platform.OS === "ios" ? 1.05 : 1.02, // softly feminine, slightly raised
  language: "en-US",
});

// Inserts gentle pauses by replacing periods/commas with extra spaces and ellipses.
function softenText(text: string): string {
  return text
    .replace(/\.\s*/g, "…  ")
    .replace(/,\s*/g, ",  ")
    .trim();
}

export const voice = {
  speak: async (text: string, opts: Partial<Speech.SpeechOptions> = {}) => {
    try {
      Speech.stop();
      const id = await pickVoice();
      Speech.speak(softenText(text), {
        ...BASE_OPTS(),
        ...(id ? { voice: id } : {}),
        ...opts,
      });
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
};
