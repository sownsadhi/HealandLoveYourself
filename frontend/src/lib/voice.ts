// Heal and Love Yourself — Voice
// Priority: ElevenLabs Serena (via backend cache) → on-device soft female TTS.
//
// The backend exposes POST /api/voice/tts which returns base64 mp3 audio.
// We try ElevenLabs first; if it fails (free tier flagged, no network, etc.)
// we silently fall back to expo-speech so the user always hears guidance.

import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from "expo-audio";
import * as Speech from "expo-speech";
import { Platform } from "react-native";

import { audioPrefs } from "@/src/lib/audioPrefs";

const BACKEND = process.env.EXPO_PUBLIC_BACKEND_URL ?? "";
const TTS_URL = BACKEND ? `${BACKEND}/api/voice/tts` : "/api/voice/tts";

// ---- On-device fallback (soft female system voice) ----
const PREFERRED_VOICE_PATTERNS: RegExp[] = [
  /samantha/i,
  /karen/i,
  /moira/i,
  /tessa/i,
  /fiona/i,
  /serena/i,
  /en-us-x-iol/i,
  /en-us-x-tpf/i,
  /en-gb-x-gba/i,
  /female/i,
];

let cachedSysVoice: string | null = null;
let triedSys = false;

async function pickSystemVoice(): Promise<string | null> {
  if (triedSys) return cachedSysVoice;
  triedSys = true;
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    if (!voices || voices.length === 0) return null;
    const english = voices.filter((v) => /^en[-_]/i.test(v.language ?? ""));
    const pool = english.length ? english : voices;
    for (const re of PREFERRED_VOICE_PATTERNS) {
      const match = pool.find((v) => re.test(v.identifier ?? "") || re.test(v.name ?? ""));
      if (match) {
        cachedSysVoice = match.identifier;
        return cachedSysVoice;
      }
    }
    if (english[0]) cachedSysVoice = english[0].identifier;
  } catch {
    /* noop */
  }
  return cachedSysVoice;
}

function softenText(text: string): string {
  return text.replace(/\.\s*/g, "…  ").replace(/,\s*/g, ",  ").trim();
}

async function fallbackSpeak(text: string) {
  try {
    Speech.stop();
    const id = await pickSystemVoice();
    Speech.speak(softenText(text), {
      rate: Platform.OS === "ios" ? 0.38 : 0.78,
      pitch: Platform.OS === "ios" ? 1.05 : 1.02,
      language: "en-US",
      ...(id ? { voice: id } : {}),
    });
  } catch {
    /* noop */
  }
}

// ---- ElevenLabs Serena via backend ----
let player: AudioPlayer | null = null;
let audioModeReady = false;

async function ensureAudioMode() {
  if (audioModeReady) return;
  try {
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
    audioModeReady = true;
  } catch {
    /* noop */
  }
}

async function fetchSerenaAudio(text: string): Promise<string | null> {
  try {
    const res = await fetch(TTS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { audio_b64?: string };
    if (!json.audio_b64) return null;
    return `data:audio/mpeg;base64,${json.audio_b64}`;
  } catch {
    return null;
  }
}

async function playDataUri(uri: string) {
  await ensureAudioMode();
  try {
    if (player) {
      try {
        player.remove();
      } catch {
        /* noop */
      }
      player = null;
    }
    player = createAudioPlayer({ uri });
    player.play();
  } catch {
    /* noop */
  }
}

let inflight = false;

export const voice = {
  speak: async (text: string) => {
    if (!text) return;
    // Respect user voice on/off preference
    try {
      const p = await audioPrefs.load();
      if (!p.voice) return;
    } catch {
      /* noop — default to enabled */
    }
    if (inflight) return; // prevent stampede on rapid taps
    inflight = true;
    try {
      const uri = await fetchSerenaAudio(text);
      if (uri) {
        await playDataUri(uri);
      } else {
        await fallbackSpeak(text);
      }
    } finally {
      inflight = false;
    }
  },
  stop: () => {
    try {
      Speech.stop();
    } catch {
      /* noop */
    }
    try {
      if (player) {
        player.pause();
      }
    } catch {
      /* noop */
    }
  },
};
