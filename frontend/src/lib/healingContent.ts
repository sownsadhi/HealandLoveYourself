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

export const MIRROR_PROMPTS = [
  "Look into your own eyes for a moment. Whisper: 'I see you.'",
  "Place a hand on your heart. Say: 'You're safe with me.'",
  "Breathe softly and offer yourself one kind word.",
];

export const CLARITY_PROMPTS = [
  "What is one thing I am grateful for in this moment?",
  "What is becoming clear as I heal?",
  "Describe a version of your life that feels gentle and free.",
];
