import { useLocalSearchParams, useRouter } from "expo-router";
import { Check, RefreshCw } from "lucide-react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import ReanimatedAnimated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import BreathingCircle from "@/src/components/BreathingCircle";
import Button from "@/src/components/Button";
import Card from "@/src/components/Card";
import Chip from "@/src/components/Chip";
import FadeInView from "@/src/components/FadeInView";
import Header from "@/src/components/Header";
import ProgressDots from "@/src/components/ProgressDots";
import {
  AFFIRMATIONS,
  BELIEF_EXAMPLES,
  CLARITY_PROMPTS,
  EMOTIONS,
  HOOPONOPONO,
  INNER_CHILD_PROMPTS,
  JOURNAL_PROMPTS,
  MIRROR_PROMPTS,
  POST_SESSION_MESSAGES,
  PROMPT_CATEGORIES,
  STEPS,
  StepKey,
} from "@/src/lib/healingContent";
import {
  beliefs,
  clarityNotes,
  customAffirmations,
  journal,
  mood,
  prefs,
} from "@/src/lib/healingStore";
import { haptic } from "@/src/lib/haptics";
import { IMAGES } from "@/src/lib/images";
import { voice } from "@/src/lib/voice";
import { colors, radius, spacing, typography } from "@/src/theme";

export default function FlowStep() {
  const { step } = useLocalSearchParams<{ step: string }>();
  const router = useRouter();
  const idx = useMemo(() => STEPS.findIndex((s) => s.key === step), [step]);
  const current = idx >= 0 ? STEPS[idx] : STEPS[0];

  useEffect(() => {
    if (idx >= 0) prefs.setLastStep(idx);
  }, [idx]);

  const goNext = async () => {
    const next = idx + 1;
    if (next >= STEPS.length) {
      haptic.success();
      await prefs.markSessionComplete();
      router.replace("/flow/complete");
    } else {
      haptic.light();
      router.replace(`/flow/${STEPS[next].key}`);
    }
  };

  return (
    <SafeAreaView style={styles.safe} testID={`flow-${current.key}`}>
      <Header title={current.title} />
      <View style={styles.dotsWrap}>
        <ProgressDots total={STEPS.length} current={idx} testID="flow-progress" />
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <FadeInView style={{ flex: 1 }} delay={50}>
          <StepBody stepKey={current.key as StepKey} onComplete={goNext} />
        </FadeInView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function StepBody({ stepKey, onComplete }: { stepKey: StepKey; onComplete: () => void }) {
  switch (stepKey) {
    case "breathwork":
      return <Breathwork onComplete={onComplete} />;
    case "awareness":
      return <Awareness onComplete={onComplete} />;
    case "journaling":
      return <Journaling onComplete={onComplete} />;
    case "belief":
      return <Belief onComplete={onComplete} />;
    case "hooponopono":
      return <Hooponopono onComplete={onComplete} />;
    case "affirmations":
      return <Affirmations onComplete={onComplete} />;
    case "stillness":
      return <Stillness onComplete={onComplete} />;
    case "clarity":
      return <Clarity onComplete={onComplete} />;
  }
}

/* -------------------- 1. Breathwork -------------------- */
function Breathwork({ onComplete }: { onComplete: () => void }) {
  return (
    <View style={styles.center}>
      <Text style={styles.subtitle}>Body first. Let's arrive.</Text>
      <View style={{ height: spacing.lg }} />
      <BreathingCircle testID="breath-circle" onComplete={onComplete} />
      <View style={{ height: spacing.md }} />
      <Text style={styles.hint}>
        Soften your shoulders. Feel your feet. You are safely here.
      </Text>
      <View style={styles.footer}>
        <Button label="Skip to next step" variant="ghost" onPress={onComplete} testID="breath-skip" />
      </View>
    </View>
  );
}

/* -------------------- 2. Awareness -------------------- */
function Awareness({ onComplete }: { onComplete: () => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [intensity, setIntensity] = useState(3);
  const [note, setNote] = useState("");

  const toggle = (e: string) => {
    haptic.select();
    setSelected((cur) => (cur.includes(e) ? cur.filter((x) => x !== e) : [...cur, e]));
  };

  const save = async () => {
    if (selected.length > 0 || note.trim()) {
      await mood.add({
        ts: Date.now(),
        emotions: selected,
        intensity,
        note: note.trim() || undefined,
      });
    }
    onComplete();
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Text style={styles.subtitle}>How are you, really?</Text>
      <Text style={styles.body}>Pick any that feel true right now. No judgment.</Text>
      <View style={styles.chipsWrap}>
        {EMOTIONS.map((e) => (
          <Chip
            key={e}
            label={e}
            selected={selected.includes(e)}
            onPress={() => toggle(e)}
            testID={`emotion-chip-${e.toLowerCase()}`}
          />
        ))}
      </View>

      <Text style={[styles.label, { marginTop: spacing.lg }]}>Intensity</Text>
      <View style={styles.intensityRow}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            style={[styles.dot, intensity >= n && styles.dotOn]}
            onPress={() => setIntensity(n)}
            testID={`intensity-${n}`}
          />
        ))}
        <Text style={styles.intensityLabel}>{["Gentle", "Soft", "Present", "Strong", "Big"][intensity - 1]}</Text>
      </View>

      <Text style={[styles.label, { marginTop: spacing.lg }]}>Note to yourself (optional)</Text>
      <TextInput
        value={note}
        onChangeText={setNote}
        multiline
        placeholder="What is asking to be felt?"
        placeholderTextColor={colors.textPlaceholder}
        style={styles.textArea}
        testID="awareness-note"
      />

      <View style={styles.footerInline}>
        <Button label="Hold this gently" onPress={save} testID="awareness-save" />
      </View>
    </ScrollView>
  );
}

/* -------------------- 3. Journaling -------------------- */
type JournalPhase = "intro" | "writing" | "releasing" | "released" | "kept";

function Journaling({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<JournalPhase>("intro");
  const [catIndex, setCatIndex] = useState(0);
  const [prompt, setPrompt] = useState(PROMPT_CATEGORIES[0].prompts[0]);
  const [text, setText] = useState("");
  const [reassurance, setReassurance] = useState(POST_SESSION_MESSAGES[0]);
  const releaseOpacity = useSharedValue(1);

  const setCategory = (i: number) => {
    setCatIndex(i);
    const pool = PROMPT_CATEGORIES[i].prompts;
    setPrompt(pool[Math.floor(Math.random() * pool.length)]);
  };

  const newPrompt = () => {
    const pool = PROMPT_CATEGORIES[catIndex].prompts;
    let p = prompt;
    while (p === prompt && pool.length > 1) p = pool[Math.floor(Math.random() * pool.length)];
    setPrompt(p);
  };

  const beginWriting = () => {
    setPhase("writing");
  };

  const keep = async () => {
    if (text.trim()) await journal.add(text.trim(), prompt);
    const msg = POST_SESSION_MESSAGES[Math.floor(Math.random() * POST_SESSION_MESSAGES.length)];
    setReassurance(msg);
    voice.speak("Your thoughts have been gently held here.");
    setPhase("kept");
    setTimeout(() => onComplete(), 4200);
  };

  const release = () => {
    if (!text.trim()) {
      onComplete();
      return;
    }
    setPhase("releasing");
    voice.speak("Letting it go… you don't have to carry this anymore.");
    releaseOpacity.value = withTiming(0, { duration: 1800 });
    setTimeout(() => {
      setText("");
      const msg = POST_SESSION_MESSAGES[Math.floor(Math.random() * POST_SESSION_MESSAGES.length)];
      setReassurance(msg);
      setPhase("released");
      voice.speak("It is released. Breathe softly.");
    }, 1900);
    setTimeout(() => onComplete(), 5800);
  };

  const inputAStyle = useAnimatedStyle(() => ({ opacity: releaseOpacity.value }));

  // INTRO PHASE
  if (phase === "intro") {
    return (
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.subtitle}>Before we begin</Text>
        <View style={styles.introCard}>
          <Text style={styles.introBig}>
            What you don't express{"\n"}stays inside the body.
          </Text>
          <Text style={styles.introBody}>
            Journaling helps emotions move{"\n"}instead of staying trapped.{"\n\n"}
            This is your safe space to release, understand, forgive, and slowly heal.
          </Text>
        </View>

        <View style={styles.introCardSoft}>
          <Text style={styles.introCardLabel}>Why this helps</Text>
          <View style={{ marginTop: spacing.sm }}>
            {[
              "Reduces emotional overwhelm",
              "Reveals patterns you've been carrying",
              "Calms the nervous system",
              "Rewires subconscious beliefs over time",
            ].map((b) => (
              <Text key={b} style={styles.introBullet}>
                — {b}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.oneThingCard}>
          <Text style={styles.oneThingTitle}>One thing at a time</Text>
          <Text style={styles.oneThingBody}>
            Choose just one memory, feeling, or wound today. You do not need to heal everything
            at once. Healing happens one gentle layer at a time.
          </Text>
        </View>

        <Text style={[styles.label, { marginTop: spacing.lg }]}>Where would you like to begin?</Text>
        <View style={styles.catGrid}>
          {PROMPT_CATEGORIES.map((c, i) => (
            <Pressable
              key={c.key}
              onPress={() => setCategory(i)}
              style={[styles.catChip, catIndex === i && styles.catChipOn]}
              testID={`journal-cat-${c.key}`}
            >
              <Text
                style={[
                  styles.catText,
                  catIndex === i && { color: colors.textInverse, fontWeight: "600" },
                ]}
              >
                {c.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Card style={[styles.promptCard, { marginTop: spacing.lg }]}>
          <View style={styles.promptHead}>
            <Text style={styles.label}>Today's prompt</Text>
            <Pressable onPress={newPrompt} testID="new-prompt" hitSlop={10}>
              <RefreshCw size={16} color={colors.textSecondary} strokeWidth={1.5} />
            </Pressable>
          </View>
          <Text style={styles.promptText} testID="journal-prompt">
            {prompt}
          </Text>
        </Card>

        <View style={styles.footerInline}>
          <Button label="Begin softly" onPress={beginWriting} testID="journal-begin" />
        </View>
      </ScrollView>
    );
  }

  // KEPT PHASE
  if (phase === "kept") {
    return (
      <View style={styles.releasedWrap} testID="journal-kept">
        <View style={styles.releasedBubble}>
          <Text style={styles.releasedIcon}>♥</Text>
        </View>
        <Text style={styles.releasedTitle}>Held gently</Text>
        <Text style={styles.releasedBody}>{reassurance}</Text>
        <Text style={styles.releasedHint}>Continuing in a moment…</Text>
      </View>
    );
  }

  // RELEASED PHASE
  if (phase === "released") {
    return (
      <View style={styles.releasedWrap} testID="journal-released">
        <View style={styles.releasedBubble}>
          <Text style={styles.releasedIcon}>✦</Text>
        </View>
        <Text style={styles.releasedTitle}>It is released</Text>
        <Text style={styles.releasedBody}>{reassurance}</Text>
        <Text style={styles.releasedHint}>Continuing in a moment…</Text>
      </View>
    );
  }

  // WRITING / RELEASING PHASE
  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Card style={styles.promptCard}>
        <View style={styles.promptHead}>
          <Text style={styles.label}>{PROMPT_CATEGORIES[catIndex].label}</Text>
          <Pressable onPress={newPrompt} testID="new-prompt" hitSlop={10}>
            <RefreshCw size={16} color={colors.textSecondary} strokeWidth={1.5} />
          </Pressable>
        </View>
        <Text style={styles.promptText} testID="journal-prompt">
          {prompt}
        </Text>
      </Card>

      <Text style={styles.oneThingHint}>One feeling. One memory. One layer.</Text>

      <ReanimatedAnimated.View style={inputAStyle}>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          autoFocus
          editable={phase === "writing"}
          placeholder="Pour it out. Anything that comes. You don't have to keep this."
          placeholderTextColor={colors.textPlaceholder}
          style={[styles.textArea, { minHeight: 220 }]}
          testID="journal-input"
        />
      </ReanimatedAnimated.View>

      <View style={styles.releaseHintCard}>
        <Text style={styles.releaseHintTitle}>What is this page for?</Text>
        <Text style={styles.releaseHintText}>
          Writing moves pain from your body onto paper. Your mind learns through repetition —
          every loving thought you repeat slowly becomes a new belief. You don't have to keep
          what you wrote. Choose what serves you today.
        </Text>
      </View>

      <View style={styles.journalActions}>
        <Button
          label={phase === "releasing" ? "Letting go…" : "Gently release"}
          onPress={release}
          variant="secondary"
          disabled={phase !== "writing"}
          testID="journal-release"
          style={{ flex: 1 }}
        />
        <Button
          label="Keep gently"
          onPress={keep}
          disabled={phase !== "writing"}
          testID="journal-keep"
          style={{ flex: 1 }}
        />
      </View>
    </ScrollView>
  );
}

/* -------------------- 4. Belief Work -------------------- */
function Belief({ onComplete }: { onComplete: () => void }) {
  const [limiting, setLimiting] = useState("");
  const [reframe, setReframe] = useState("");

  const save = async () => {
    if (limiting.trim() && reframe.trim()) {
      await beliefs.add(limiting.trim(), reframe.trim());
    }
    onComplete();
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Text style={styles.subtitle}>Rewire, gently.</Text>
      <Text style={styles.body}>
        By age 7, most of your beliefs were already written. The kind news: you can rewrite them.
        Not by force — by repetition, feeling, and self-compassion. One belief at a time. Day by
        day, this rewires your subconscious.
      </Text>

      <Text style={[styles.label, { marginTop: spacing.md }]}>A belief I notice</Text>
      <TextInput
        value={limiting}
        onChangeText={setLimiting}
        multiline
        placeholder="e.g. I have to earn love."
        placeholderTextColor={colors.textPlaceholder}
        style={styles.textArea}
        testID="belief-limiting"
      />

      <Text style={[styles.label, { marginTop: spacing.md }]}>A kinder, truer version</Text>
      <TextInput
        value={reframe}
        onChangeText={setReframe}
        multiline
        placeholder="e.g. I am already worthy of love."
        placeholderTextColor={colors.textPlaceholder}
        style={styles.textArea}
        testID="belief-reframe"
      />

      <Text style={[styles.label, { marginTop: spacing.lg }]}>Examples</Text>
      {BELIEF_EXAMPLES.map((ex, i) => (
        <Card key={i} style={styles.exampleCard}>
          <Text style={styles.exLimiting}>"{ex.limiting}"</Text>
          <Text style={styles.exReframe}>→ {ex.reframe}</Text>
        </Card>
      ))}

      <View style={styles.cumulativeCard}>
        <Text style={styles.cumulativeText}>
          Healing is cumulative, not linear. One day you'll meet the memory, or the person, and
          it simply won't hurt the way it used to. That is the work.
        </Text>
      </View>

      <View style={styles.footerInline}>
        <Button label="Keep this rewrite" onPress={save} testID="belief-save" />
      </View>
    </ScrollView>
  );
}

/* -------------------- 5. Ho'oponopono -------------------- */
function Hooponopono({ onComplete }: { onComplete: () => void }) {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 800, useNativeDriver: true }).start();
    voice.speak(HOOPONOPONO[phaseIdx]);
  }, [phaseIdx, fade]);

  const next = () => {
    haptic.light();
    if (phaseIdx < HOOPONOPONO.length - 1) setPhaseIdx(phaseIdx + 1);
    else onComplete();
  };

  return (
    <View style={styles.center}>
      <Text style={styles.subtitle}>Forgive. One thing at a time.</Text>
      <Text style={[styles.body, { textAlign: "center" }]}>
        Bring to mind a wound, a person, a moment — even yourself. Let these four phrases wash
        over it. You don't have to mean them perfectly.
      </Text>
      <View style={{ flex: 1, justifyContent: "center" }}>
        <Animated.View style={{ opacity: fade }}>
          <Text style={styles.hoopono} testID={`hoopono-phrase-${phaseIdx}`}>
            "{HOOPONOPONO[phaseIdx]}"
          </Text>
        </Animated.View>
        <View style={styles.hooponoDots}>
          {HOOPONOPONO.map((_, i) => (
            <View
              key={i}
              style={[styles.hoopDot, i <= phaseIdx && styles.hoopDotOn]}
            />
          ))}
        </View>
      </View>
      <View style={styles.footer}>
        <Button
          label={phaseIdx < HOOPONOPONO.length - 1 ? "Next phrase" : "It is released"}
          onPress={next}
          testID="hoopono-next"
        />
      </View>
    </View>
  );
}

/* -------------------- 6. Affirmations -------------------- */
function Affirmations({ onComplete }: { onComplete: () => void }) {
  const [list, setList] = useState<string[]>(AFFIRMATIONS);
  const [adding, setAdding] = useState("");

  useEffect(() => {
    (async () => {
      const custom = await customAffirmations.list();
      setList([...custom, ...AFFIRMATIONS]);
    })();
  }, []);

  const add = async () => {
    const t = adding.trim();
    if (!t) return;
    await customAffirmations.add(t);
    setList([t, ...list]);
    setAdding("");
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Text style={styles.subtitle}>Speak love over yourself.</Text>
      <Text style={styles.body}>Read each one slowly. Let it land.</Text>

      <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
        {list.map((a, i) => (
          <ImageBackground
            key={`${a}-${i}`}
            source={{ uri: IMAGES.sageLeaves }}
            imageStyle={styles.affirmBgImg}
            style={styles.affirmCard}
            testID={`affirmation-${i}`}
          >
            <View style={styles.affirmOverlay} />
            <Text style={styles.affirmText}>{a}</Text>
          </ImageBackground>
        ))}
      </View>

      <Text style={[styles.label, { marginTop: spacing.lg }]}>Add your own</Text>
      <View style={styles.affirmRow}>
        <TextInput
          value={adding}
          onChangeText={setAdding}
          placeholder="I am..."
          placeholderTextColor={colors.textPlaceholder}
          style={[styles.textArea, { flex: 1, minHeight: 52 }]}
          testID="affirmation-input"
        />
        <Pressable style={styles.addBtn} onPress={add} testID="affirmation-add">
          <Check size={20} color={colors.textInverse} strokeWidth={2} />
        </Pressable>
      </View>

      <View style={styles.footerInline}>
        <Button label="Gently continue" onPress={onComplete} testID="affirmations-continue" />
      </View>
    </ScrollView>
  );
}

/* -------------------- 7. Stillness -------------------- */
function Stillness({ onComplete }: { onComplete: () => void }) {
  const [seconds, setSeconds] = useState(60);
  const [remaining, setRemaining] = useState(60);
  const [running, setRunning] = useState(false);
  const [mirror, setMirror] = useState(MIRROR_PROMPTS[0]);

  useEffect(() => {
    if (!running) return;
    if (remaining <= 0) {
      setRunning(false);
      return;
    }
    const t = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [running, remaining]);

  useEffect(() => {
    setMirror(MIRROR_PROMPTS[Math.floor(Math.random() * MIRROR_PROMPTS.length)]);
  }, []);

  const toggle = () => {
    if (!running && remaining === 0) setRemaining(seconds);
    setRunning((r) => !r);
  };

  const pickDuration = (s: number) => {
    setSeconds(s);
    setRemaining(s);
    setRunning(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.subtitle}>Just be.</Text>
      <Text style={styles.body}>A short silence. Then look at yourself with kindness.</Text>

      <Card style={styles.timerCard}>
        <Text style={styles.timerText} testID="stillness-timer">
          {formatTime(remaining)}
        </Text>
        <View style={styles.durationRow}>
          {[60, 120, 180].map((s) => (
            <Pressable
              key={s}
              onPress={() => pickDuration(s)}
              style={[styles.durBtn, seconds === s && styles.durBtnOn]}
              testID={`duration-${s}`}
            >
              <Text style={[styles.durText, seconds === s && styles.durTextOn]}>
                {s / 60} min
              </Text>
            </Pressable>
          ))}
        </View>
        <Button
          label={running ? "Pause" : remaining === 0 ? "Done" : "Begin"}
          onPress={toggle}
          variant={running ? "secondary" : "primary"}
          testID="stillness-toggle"
        />
      </Card>

      <Card style={styles.mirrorCard}>
        <Text style={styles.label}>Mirror work</Text>
        <Text style={styles.mirrorText}>{mirror}</Text>
      </Card>

      <View style={styles.footerInline}>
        <Button label="Continue" onPress={onComplete} testID="stillness-continue" />
      </View>
    </ScrollView>
  );
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

/* -------------------- 8. Clarity -------------------- */
function Clarity({ onComplete }: { onComplete: () => void }) {
  const [prompt] = useState(CLARITY_PROMPTS[Math.floor(Math.random() * CLARITY_PROMPTS.length)]);
  const [text, setText] = useState("");

  const finish = async () => {
    if (text.trim()) await clarityNotes.add(text.trim());
    onComplete();
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Text style={styles.subtitle}>What's becoming clear?</Text>
      <Card style={styles.promptCard}>
        <Text style={styles.label}>Reflection</Text>
        <Text style={styles.promptText}>{prompt}</Text>
      </Card>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        placeholder="A few words is enough."
        placeholderTextColor={colors.textPlaceholder}
        style={[styles.textArea, { minHeight: 160 }]}
        testID="clarity-input"
      />
      <View style={styles.footerInline}>
        <Button label="Finish Practice" onPress={finish} testID="finish-practice-button" />
      </View>
      <View style={styles.cupCard}>
        <Text style={styles.cupTitle}>Fill your cup, to fill others.</Text>
        <Text style={styles.cupBody}>
          Healing is cumulative, not linear. The more you come back here, the more the
          subconscious mind rewires. One day you'll meet a memory, or a person, and it simply
          won't hurt the way it used to. That's how you'll know.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  dotsWrap: { paddingVertical: spacing.sm },
  scroll: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl, paddingTop: spacing.md },
  center: {
    flex: 1,
    paddingHorizontal: spacing.screen,
    alignItems: "center",
    paddingTop: spacing.xl,
  },
  subtitle: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.sm, textAlign: "center" },
  body: { ...typography.body, color: colors.textSecondary, lineHeight: 22, marginBottom: spacing.md, textAlign: "left" },
  hint: { ...typography.body, color: colors.textSecondary, textAlign: "center", paddingHorizontal: spacing.lg },
  label: { ...typography.label, color: colors.textSecondary, marginBottom: spacing.sm },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  intensityRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.inactive,
  },
  dotOn: { backgroundColor: colors.sage },
  intensityLabel: { ...typography.body, color: colors.textSecondary, marginLeft: spacing.sm },
  textArea: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.inactive,
    padding: spacing.md,
    minHeight: 100,
    color: colors.textPrimary,
    ...typography.body,
    textAlignVertical: "top",
  },
  privacyHint: { ...typography.small, color: colors.sageDeep, marginTop: spacing.sm, textAlign: "center" },
  footer: { paddingHorizontal: spacing.screen, paddingTop: spacing.md, width: "100%" },
  footerInline: { marginTop: spacing.lg },
  toggleGroup: {
    flexDirection: "row",
    backgroundColor: colors.bgSoft,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: spacing.md,
  },
  toggleBtn: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: radius.pill },
  toggleBtnOn: { backgroundColor: colors.card },
  toggleBtnText: { ...typography.body, color: colors.textSecondary },
  toggleBtnTextOn: { color: colors.textPrimary, fontWeight: "600" },
  promptCard: { backgroundColor: colors.bgSoft, marginBottom: spacing.md },
  promptHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  promptText: { ...typography.h3, color: colors.textPrimary, marginTop: 4, fontStyle: "italic", lineHeight: 28 },
  exampleCard: { backgroundColor: colors.bgSoft, padding: spacing.md, marginBottom: spacing.sm },
  exLimiting: { ...typography.body, color: colors.textSecondary, fontStyle: "italic" },
  exReframe: { ...typography.body, color: colors.sageDeep, marginTop: 4 },
  hoopono: {
    ...typography.h1,
    fontSize: 38,
    color: colors.textPrimary,
    textAlign: "center",
    fontStyle: "italic",
    paddingHorizontal: spacing.xl,
  },
  hooponoDots: { flexDirection: "row", justifyContent: "center", gap: 8, marginTop: spacing.xl },
  hoopDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.inactive },
  hoopDotOn: { backgroundColor: colors.sage },
  affirmCard: {
    backgroundColor: colors.bgSoft,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  affirmBgImg: { opacity: 0.22, borderRadius: radius.lg },
  affirmOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.bgSoft,
    opacity: 0.5,
  },
  affirmText: {
    ...typography.h3,
    color: colors.textPrimary,
    textAlign: "center",
    lineHeight: 28,
    position: "relative",
  },
  affirmTapHint: {
    ...typography.label,
    color: colors.sageDeep,
    textAlign: "center",
    marginTop: 8,
    opacity: 0.7,
  },
  releaseHintCard: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.bgSoft,
    borderLeftWidth: 3,
    borderLeftColor: colors.sage,
  },
  releaseHintTitle: {
    ...typography.label,
    color: colors.sageDeep,
    marginBottom: 6,
  },
  releaseHintText: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  journalActions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  cumulativeCard: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.sageDeep + "10",
    borderLeftWidth: 3,
    borderLeftColor: colors.sageDeep,
  },
  cumulativeText: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 22,
    fontStyle: "italic",
  },
  cupCard: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.bgSoft,
    alignItems: "center",
  },
  cupTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    fontStyle: "italic",
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  cupBody: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  releasedWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  releasedBubble: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.bgSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  releasedIcon: {
    fontSize: 36,
    color: colors.sage,
  },
  releasedTitle: {
    ...typography.h1,
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: spacing.md,
    fontStyle: "italic",
  },
  releasedBody: {
    ...typography.bodyLarge,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 28,
    marginBottom: spacing.xl,
  },
  releasedHint: {
    ...typography.label,
    color: colors.textPlaceholder,
  },
  introCard: {
    backgroundColor: colors.bgSoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  introBig: {
    ...typography.h2,
    color: colors.textPrimary,
    fontStyle: "italic",
    textAlign: "center",
    lineHeight: 34,
    marginBottom: spacing.md,
  },
  introBody: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  introCardSoft: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  introCardLabel: {
    ...typography.label,
    color: colors.sageDeep,
  },
  introBullet: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  oneThingCard: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.sageDeep + "12",
    borderLeftWidth: 3,
    borderLeftColor: colors.sageDeep,
  },
  oneThingTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    fontStyle: "italic",
    marginBottom: 6,
  },
  oneThingBody: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  oneThingHint: {
    ...typography.label,
    color: colors.sageDeep,
    textAlign: "center",
    marginVertical: spacing.sm,
  },
  catGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: spacing.sm,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.inactive,
  },
  catChipOn: { backgroundColor: colors.sage, borderColor: colors.sage },
  catText: { ...typography.body, color: colors.textPrimary },
  affirmRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  addBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.sage,
    alignItems: "center",
    justifyContent: "center",
  },
  timerCard: { alignItems: "center", marginTop: spacing.md, gap: spacing.md },
  timerText: { ...typography.h1, fontSize: 56, color: colors.textPrimary },
  durationRow: { flexDirection: "row", gap: spacing.sm },
  durBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.bgSoft,
  },
  durBtnOn: { backgroundColor: colors.sage },
  durText: { ...typography.body, color: colors.textSecondary },
  durTextOn: { color: colors.textInverse, fontWeight: "600" },
  mirrorCard: { backgroundColor: colors.bgSoft, marginTop: spacing.md },
  mirrorText: { ...typography.bodyLarge, color: colors.textPrimary, marginTop: 4, lineHeight: 26 },
});
