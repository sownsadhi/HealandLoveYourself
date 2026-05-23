// Local-only encrypted storage for all sensitive healing data.
// Uses SecureStore for journal/beliefs/reflections (encrypted at rest on device).
// Uses general KV for non-sensitive prefs (onboarding flag, reminder time, last session date).

import { storage } from "@/src/utils/storage";

// Keys
const K_ONBOARDED = "haly.onboarded";
const K_REMINDER = "haly.reminder.time"; // "HH:MM"
const K_REMINDER_ENABLED = "haly.reminder.enabled";
const K_LAST_SESSION_DATE = "haly.session.lastDate"; // ISO date "YYYY-MM-DD"
const K_LAST_STEP = "haly.session.lastStep"; // number 0..8
const K_STREAK = "haly.session.streak";

// Encrypted (SecureStore) keys
const K_JOURNAL = "haly.private.journal"; // array of { id, ts, text, prompt? }
const K_BELIEFS = "haly.private.beliefs"; // array of { id, ts, limiting, reframe }
const K_MOOD = "haly.private.mood"; // array of { ts, emotions[], intensity, note? }
const K_CUSTOM_AFFIRMATIONS = "haly.private.affirmations"; // string[]
const K_CLARITY = "haly.private.clarity"; // array of { id, ts, text }

export type JournalEntry = { id: string; ts: number; text: string; prompt?: string };
export type BeliefEntry = { id: string; ts: number; limiting: string; reframe: string };
export type MoodEntry = { ts: number; emotions: string[]; intensity: number; note?: string };
export type ClarityEntry = { id: string; ts: number; text: string };

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export const prefs = {
  async isOnboarded() {
    return (await storage.getItem<boolean>(K_ONBOARDED, false)) === true;
  },
  async setOnboarded(v: boolean) {
    return storage.setItem(K_ONBOARDED, v);
  },
  async getReminder() {
    const time = await storage.getItem<string>(K_REMINDER, "08:30");
    const enabled = await storage.getItem<boolean>(K_REMINDER_ENABLED, true);
    return { time: time ?? "08:30", enabled: enabled ?? true };
  },
  async setReminder(time: string, enabled: boolean) {
    await storage.setItem(K_REMINDER, time);
    await storage.setItem(K_REMINDER_ENABLED, enabled);
  },
  async getLastSession() {
    const date = await storage.getItem<string>(K_LAST_SESSION_DATE, "");
    const step = await storage.getItem<number>(K_LAST_STEP, 0);
    const streak = await storage.getItem<number>(K_STREAK, 0);
    return { date: date ?? "", step: step ?? 0, streak: streak ?? 0 };
  },
  async setLastStep(step: number) {
    return storage.setItem(K_LAST_STEP, step);
  },
  async markSessionComplete() {
    const today = new Date().toISOString().slice(0, 10);
    const { date, streak } = await prefs.getLastSession();
    let newStreak = 1;
    if (date) {
      const last = new Date(date);
      const diff = Math.floor((Date.now() - last.getTime()) / 86400000);
      if (diff === 0) newStreak = streak ?? 1;
      else if (diff === 1) newStreak = (streak ?? 0) + 1;
      else newStreak = 1;
    }
    await storage.setItem(K_LAST_SESSION_DATE, today);
    await storage.setItem(K_STREAK, newStreak);
    await storage.setItem(K_LAST_STEP, 0);
  },
};

// Encrypted journal helpers
async function secureList<T>(key: string): Promise<T[]> {
  const raw = await storage.secureGet<string>(key, "");
  if (!raw) return [];
  try {
    return JSON.parse(raw) as T[];
  } catch {
    return [];
  }
}
async function secureSave<T>(key: string, list: T[]) {
  return storage.secureSet(key, JSON.stringify(list));
}

export const journal = {
  async list(): Promise<JournalEntry[]> {
    return secureList<JournalEntry>(K_JOURNAL);
  },
  async add(text: string, prompt?: string) {
    const list = await journal.list();
    const entry: JournalEntry = { id: uid(), ts: Date.now(), text, prompt };
    list.unshift(entry);
    await secureSave(K_JOURNAL, list);
    return entry;
  },
  async remove(id: string) {
    const list = (await journal.list()).filter((e) => e.id !== id);
    return secureSave(K_JOURNAL, list);
  },
  async clear() {
    return storage.secureRemove(K_JOURNAL);
  },
};

export const beliefs = {
  async list(): Promise<BeliefEntry[]> {
    return secureList<BeliefEntry>(K_BELIEFS);
  },
  async add(limiting: string, reframe: string) {
    const list = await beliefs.list();
    list.unshift({ id: uid(), ts: Date.now(), limiting, reframe });
    return secureSave(K_BELIEFS, list);
  },
  async clear() {
    return storage.secureRemove(K_BELIEFS);
  },
};

export const mood = {
  async list(): Promise<MoodEntry[]> {
    return secureList<MoodEntry>(K_MOOD);
  },
  async add(entry: MoodEntry) {
    const list = await mood.list();
    list.unshift(entry);
    return secureSave(K_MOOD, list);
  },
  async clear() {
    return storage.secureRemove(K_MOOD);
  },
};

export const customAffirmations = {
  async list(): Promise<string[]> {
    return secureList<string>(K_CUSTOM_AFFIRMATIONS);
  },
  async add(text: string) {
    const list = await customAffirmations.list();
    list.unshift(text);
    return secureSave(K_CUSTOM_AFFIRMATIONS, list);
  },
  async remove(text: string) {
    const list = (await customAffirmations.list()).filter((t) => t !== text);
    return secureSave(K_CUSTOM_AFFIRMATIONS, list);
  },
  async clear() {
    return storage.secureRemove(K_CUSTOM_AFFIRMATIONS);
  },
};

export const clarityNotes = {
  async list(): Promise<ClarityEntry[]> {
    return secureList<ClarityEntry>(K_CLARITY);
  },
  async add(text: string) {
    const list = await clarityNotes.list();
    list.unshift({ id: uid(), ts: Date.now(), text });
    return secureSave(K_CLARITY, list);
  },
  async clear() {
    return storage.secureRemove(K_CLARITY);
  },
};

export async function wipeAllPrivateData() {
  await journal.clear();
  await beliefs.clear();
  await mood.clear();
  await customAffirmations.clear();
  await clarityNotes.clear();
}

export async function exportAllData() {
  return {
    exportedAt: new Date().toISOString(),
    journal: await journal.list(),
    beliefs: await beliefs.list(),
    mood: await mood.list(),
    affirmations: await customAffirmations.list(),
    clarity: await clarityNotes.list(),
  };
}
