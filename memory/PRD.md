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

## Smart Business Touch
**Streak + privacy = retention.** The daily streak counter (visible on home) creates gentle habit-forming pull, while the "your data never leaves this device" promise differentiates the app from journaling/wellness apps that monetize personal data — a strong word-of-mouth and trust-driven growth angle.

## Out of Scope (Future)
- Optional encrypted cloud backup (backend scaffolding kept)
- Audio for affirmations/breathwork (requires native build)
- PIN/biometric lock
