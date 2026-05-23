// Static content for the healing flow. All prompts are gentle, trauma-informed.

export const STEPS = [
  { key: "breathwork", title: "Breathwork", subtitle: "Body first. Let's arrive.", index: 1 },
  { key: "awareness", title: "Awareness", subtitle: "How are you, really?", index: 2 },
  { key: "journaling", title: "Journaling", subtitle: "Let it move through you.", index: 3 },
  { key: "belief", title: "Belief Work", subtitle: "Notice. Soften. Rewrite.", index: 4 },
  { key: "hooponopono", title: "Release", subtitle: "Ho'oponopono.", index: 5 },
  { key: "affirmations", title: "Affirmations", subtitle: "Speak love over yourself.", index: 6 },
  { key: "stillness", title: "Stillness", subtitle: "Just be.", index: 7 },
  { key: "clarity", title: "Clarity", subtitle: "What is becoming clear?", index: 8 },
] as const;

export type StepKey = (typeof STEPS)[number]["key"];

export const QUOTES = [
  "You are allowed to take up space.",
  "Healing is not linear. Be gentle with yourself today.",
  "The same hands that built the walls can soften them.",
  "Your nervous system deserves safety.",
  "Coming home to yourself is the work of a lifetime.",
  "You are not behind. You are exactly where you need to be.",
  "Small, soft steps are still steps.",
];

export const EMOTIONS = [
  "Calm", "Tender", "Tired", "Anxious", "Sad",
  "Numb", "Hopeful", "Grateful", "Lonely", "Frustrated",
  "Overwhelmed", "Loved", "Curious", "Scared", "Peaceful",
];

export const JOURNAL_PROMPTS = [
  "What is asking to be felt right now?",
  "What would the most loving version of me say today?",
  "Where in my body am I holding something?",
  "What am I ready to release, even a little?",
  "What part of me needs softness today?",
];

// Categorized prompt library — gentle, trauma-informed, one at a time.
export const PROMPT_CATEGORIES: {
  key: string;
  label: string;
  prompts: string[];
}[] = [
  {
    key: "body",
    label: "Body",
    prompts: [
      "Where do you feel heaviness in your body today?",
      "What emotion is asking for attention right now?",
      "What would help your body feel safe today?",
      "If your body could speak, what would it ask for?",
    ],
  },
  {
    key: "innerChild",
    label: "Inner Child",
    prompts: [
      "What younger version of you needed love today?",
      "What did you need to hear growing up?",
      "What would you tell your younger self now?",
      "What were they not allowed to feel, that you can feel for them now?",
    ],
  },
  {
    key: "release",
    label: "Release",
    prompts: [
      "What pain are you ready to slowly release?",
      "What memory still feels heavy?",
      "What emotion have you been carrying alone?",
      "What does your body want to set down today?",
    ],
  },
  {
    key: "forgiveness",
    label: "Forgiveness",
    prompts: [
      "What are you ready to stop blaming yourself for?",
      "What would peace look like for this situation?",
      "Can you allow yourself to soften today?",
      "Who or what is ready, just a little, to be released?",
    ],
  },
  {
    key: "belief",
    label: "Belief",
    prompts: [
      "What belief keeps hurting you?",
      "Who taught you that belief?",
      "What healthier belief feels safer and kinder?",
      "What truth do you want your mind to learn now?",
    ],
  },
  {
    key: "worth",
    label: "Self-Worth",
    prompts: [
      "Where have you settled for less than you deserve?",
      "What would self-love choose today?",
      "What boundaries would protect your peace?",
      "What would it feel like to never settle again?",
    ],
  },
  {
    key: "future",
    label: "Future",
    prompts: [
      "What would a healed version of you feel like?",
      "What does emotional safety mean to you?",
      "What kind of love feels peaceful instead of painful?",
      "What is the life that is quietly forming as you heal?",
    ],
  },
];

export const POST_SESSION_MESSAGES = [
  "You released something important today.",
  "Healing is happening quietly.",
  "Your mind is learning safety.",
  "You are allowed to heal slowly.",
  "Come back tomorrow, and continue gently.",
  "Small healing moments become deep transformation.",
  "Your nervous system is learning that it is safe.",
];

export const ONE_THING_REMINDERS = [
  "One feeling at a time.",
  "One wound at a time.",
  "You do not need to carry everything today.",
  "Small steps are the path.",
  "Come back gently tomorrow.",
];

export const INNER_CHILD_PROMPTS = [
  "If a younger me were here, what would they need to hear?",
  "What did I need at that age that I didn't receive?",
  "How can I give that to myself today, in a small way?",
];

export const BELIEF_EXAMPLES = [
  { limiting: "I am too much.", reframe: "I am whole, and the right people can hold me." },
  { limiting: "I have to earn love.", reframe: "I am already worthy of love, simply for being." },
  { limiting: "I'm always behind.", reframe: "My pace is sacred and enough." },
];

export const HOOPONOPONO = [
  "I'm sorry",
  "Please forgive me",
  "Thank you",
  "I love you",
];

export const AFFIRMATIONS = [
  "I am safe in my body.",
  "I am allowed to rest.",
  "I am learning to love myself, gently.",
  "I am worthy of softness.",
  "My feelings make sense.",
  "I am becoming.",
  "I trust the unfolding.",
];

export const MOOD_REFLECTIONS: Record<string, string> = {
  Calm: "Calm is a quiet kind of strength. Let's stay here with it.",
  Tender: "Tenderness means you're awake. We'll move slowly today.",
  Tired: "Tired is honest. There's no need to push. Rest is part of healing.",
  Anxious: "Anxiety is a signal, not a flaw. Your nervous system is trying to protect you. We'll work with it gently.",
  Sad: "Sadness is allowed here. You don't have to perform okay-ness.",
  Numb: "Numbness is often a layer of protection. We'll go gently — no forcing.",
  Hopeful: "Hope is a brave thing to feel. Let's nurture it.",
  Grateful: "Gratitude widens the heart. Let it land slowly.",
  Lonely: "Loneliness is hard, and also human. You are not alone in this space.",
  Frustrated: "Frustration often points to a deeper need. We'll listen for it.",
  Overwhelmed: "When everything feels like too much, one breath is enough.",
  Loved: "Receiving love is its own practice. You're allowed.",
  Curious: "Curiosity is the doorway. Walk through gently.",
  Scared: "Fear means something matters. You are safe in this moment.",
  Peaceful: "Peaceful is sacred. Linger here.",
};

export const PHILOSOPHY_PAGES = [
  {
    tag: "The truth about healing",
    title: "This isn't about fixing you.",
    body: "You are not broken. You never were.\n\nWhat brought you here are patterns — ways of thinking, feeling, and protecting yourself that once made sense, and may no longer serve you.\n\nThis practice exists to help you see those patterns, feel them safely, and — over time — choose differently.",
  },
  {
    tag: "The truth about the subconscious",
    title: "Most of life runs on autopilot.",
    body: "By age 7, your subconscious had already absorbed most of its core beliefs — about safety, love, worth, and belonging.\n\nYou didn't choose those beliefs. But you can update them.\n\nNot through force. Through repetition, feeling, and self-compassion.",
  },
  {
    tag: "The truth about love",
    title: "Self-love isn't a feeling. It's a practice.",
    body: "You won't wake up one day and suddenly love yourself.\n\nIt happens in small moments — when you stay with a feeling instead of running, when you speak kindly to yourself after a mistake, when you show up here, again and again.\n\nThat's what this is.",
  },
];

export const CLARITY_PROMPTS = [
  "What is one thing I am grateful for in this moment?",
  "What is becoming clear as I heal?",
  "Describe a version of your life that feels gentle and free.",
];
