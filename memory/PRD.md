# Heal and Love Yourself — PRD

## Overview
A private, calming, emotionally safe Expo mobile app that guides users through a daily 8-step healing ritual. Designed to feel like a sanctuary — warm, uncluttered, trauma-informed.

## Privacy Architecture
- **Local-only by default.** All sensitive entries (journal, beliefs, moods, affirmations, clarity reflections) are persisted to encrypted on-device storage via `expo-secure-store` (`storage.secureSet/get`).
- **Backend ready** but unused for personal data. No PII ever leaves the device by default. Export available manually via system Share sheet.
- Privacy promise shown in onboarding step 2 and Settings → Privacy.

## Tech Stack
- Expo SDK 54, expo-router (file-based routing)
- React Native 0.81, TypeScript
- `react-native-reanimated` for breathing animation
- `lucide-react-native` (+ `react-native-svg`) for icons (no emojis)
- `expo-notifications` for daily reminders
- `expo-secure-store` + `AsyncStorage` via `@/src/utils/storage`

## Screen Map
- `/` → splash redirect (onboarded? → tabs/home : onboarding)
- `/onboarding` → 3 pages: Welcome → Privacy + Disclaimer → Reminder time + toggle
- `/(tabs)/home` → progress ring, "Begin Today's Practice", streak, daily quote, quick mood, 8-step list
- `/(tabs)/journal` → list of private journal entries with delete
- `/(tabs)/settings` → privacy card, reminder switch + time picker modal, export, delete-all, reset-onboarding
- `/flow/[step]` → dynamic 8-step ritual:
  1. **Breathwork** – animated breathing circle (4-4-4-4 inhale/hold/exhale/hold)
  2. **Awareness** – emotion chips + intensity dots + optional note
  3. **Journaling** – Self / Inner Child toggle, randomized prompts, save privately
  4. **Belief Work** – limiting → reframe pairs with examples
  5. **Ho'oponopono** – 4-phrase guided release with fade-in transitions
  6. **Affirmations** – curated list + custom additions
  7. **Stillness** – 1/2/3 min timer + mirror prompt
  8. **Clarity** – gratitude/vision reflection with "Finish Practice"
- `/flow/complete` → completion screen, marks session done + advances streak

## Design Tokens (`/src/theme`)
Cream `#FAF9F6`, sage `#A3B18A`, blush `#E2D4D0`, lavender `#D1D1E9`, warm text `#3A3937`. Soft shadows, 24px radius cards, pill buttons.

## Healing Philosophy (Updated)

The app reframes journaling around **release, not storage**:

- **"Release it" vs "Keep gently"** — at the end of every journal entry, users choose. Writing moves pain from body to paper; sometimes the healing is in letting it go. The app honors both.
- **"Forgive. One thing at a time."** — Ho'oponopono is framed around forgiving a specific wound, memory, or person, one at a time. The four phrases become a release ritual.
- **"Rewire, gently"** — Belief Work explains that by age 7 most beliefs are formed, but can be rewritten through repetition, feeling, and self-compassion. Each belief reframe is part of cumulative rewiring.
- **"Healing is cumulative, not linear"** — surfaced in Belief Work and at the end of Clarity. The promise: one day you'll meet the memory or the person, and it won't hurt the way it used to.
- **"Fill your cup, to fill others"** — closing message after Clarity. Self-love is not selfishness; it's how you become safe enough to love others.

## Audio (Updated)

- `expo-speech` TTS for guided voice on Breathwork (per-phase prompts), Ho'oponopono (each phrase spoken aloud), and tap-to-hear on every affirmation card.
- Silent fallback on web.

## Breathwork (Updated)

- 3-second phases (inhale → hold → exhale → hold)
- Auto-completes after exactly **3 cycles** (~36 seconds)
- Visual ring + voice cues each phase + final "Beautiful. You're here."

## Onboarding (Updated)

Now 6 pages with philosophy interlude:
1. Welcome home
2. The truth about healing — "This isn't about fixing you."
3. The truth about the subconscious — "Most of life runs on autopilot."
4. The truth about love — "Self-love isn't a feeling. It's a practice."
5. Privacy promise + disclaimer
6. Daily reminder time picker

## Affirmations (Updated)

24 curated affirmations across 6 themes (Safety/body, Worthiness, Self-compassion, Feelings, Becoming, Boundaries). Tap any card to hear it spoken aloud.


