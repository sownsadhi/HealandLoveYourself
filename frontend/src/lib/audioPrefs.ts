// Audio preferences (voice on/off, ambient on/off, volumes, theme)
import { storage } from "@/src/utils/storage";

const K_VOICE_ENABLED = "haly.audio.voice";
const K_AMBIENCE_ENABLED = "haly.audio.ambience";
const K_VOICE_VOLUME = "haly.audio.voiceVol";
const K_AMBIENCE_VOLUME = "haly.audio.ambienceVol";
const K_AMBIENCE_THEME = "haly.audio.theme";

export type AmbienceTheme =
  | "off"
  | "piano"
  | "rain"
  | "ocean"
  | "forest"
  | "wind"
  | "night";

export const AMBIENCE_THEMES: { key: AmbienceTheme; label: string; description: string }[] = [
  { key: "off", label: "Silence", description: "No background sound" },
  { key: "piano", label: "Soft piano", description: "Gentle ambient pads" },
  { key: "rain", label: "Soft rain", description: "Distant rainfall" },
  { key: "ocean", label: "Ocean waves", description: "Slow, repeating tide" },
  { key: "forest", label: "Forest", description: "Birds and leaves" },
  { key: "wind", label: "Soft wind", description: "Open meadow" },
  { key: "night", label: "Night calm", description: "Crickets and breeze" },
];

export const audioPrefs = {
  async load() {
    const [voice, ambience, voiceVol, ambienceVol, theme] = await Promise.all([
      storage.getItem<boolean>(K_VOICE_ENABLED, true),
      storage.getItem<boolean>(K_AMBIENCE_ENABLED, false),
      storage.getItem<number>(K_VOICE_VOLUME, 0.9),
      storage.getItem<number>(K_AMBIENCE_VOLUME, 0.5),
      storage.getItem<AmbienceTheme>(K_AMBIENCE_THEME, "piano"),
    ]);
    return {
      voice: voice ?? true,
      ambience: ambience ?? false,
      voiceVol: voiceVol ?? 0.9,
      ambienceVol: ambienceVol ?? 0.5,
      theme: (theme ?? "piano") as AmbienceTheme,
    };
  },
  setVoice: (v: boolean) => storage.setItem(K_VOICE_ENABLED, v),
  setAmbience: (v: boolean) => storage.setItem(K_AMBIENCE_ENABLED, v),
  setVoiceVol: (v: number) => storage.setItem(K_VOICE_VOLUME, v),
  setAmbienceVol: (v: number) => storage.setItem(K_AMBIENCE_VOLUME, v),
  setTheme: (t: AmbienceTheme) => storage.setItem(K_AMBIENCE_THEME, t),
};
