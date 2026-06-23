// Heal and Love Yourself — Premium wellness design tokens
// Inspired by Calm, Headspace, Reflectly, Apple Health.

export const colors = {
  // Base
  bg: "#FAF7F2",
  bgSoft: "#F1ECE3",
  bgDeep: "#E8E0D2",
  card: "#FFFFFF",
  cardSoft: "#FCFAF6",
  cardGlass: "rgba(255,255,255,0.55)",

  // Brand
  sage: "#A9BBA0",
  sageDeep: "#7E9472",
  sageLight: "#D2DCC8",
  blush: "#E8D5CF",
  blushDeep: "#D6B9B0",
  sand: "#E0CFB8",
  lavender: "#CBC5DC",
  lavenderDeep: "#9F98B8",
  cream: "#F6EBD7",

  // Text
  textPrimary: "#2E2C29",
  textSecondary: "#7A7670",
  textPlaceholder: "#A9A4A0",
  textInverse: "#FFFFFF",

  // Structural
  inactive: "#E8E3DA",
  divider: "#EDEAE4",
  error: "#C58A82",
  overlay: "rgba(46,44,41,0.45)",
};

// Premium gradient pairs used throughout the app.
export const gradients = {
  dawn: ["#F6EBD7", "#E8D5CF"] as const, // cream → blush
  sage: ["#D2DCC8", "#A9BBA0"] as const, // light sage → sage
  meadow: ["#E8D5CF", "#D2DCC8"] as const, // blush → sage
  twilight: ["#CBC5DC", "#E8D5CF"] as const, // lavender → blush
  hero: ["#FAF7F2", "#F1ECE3", "#E8D5CF"] as const, // bg → soft → blush
  glass: ["rgba(255,255,255,0.7)", "rgba(255,255,255,0.4)"] as const,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
  screen: 24,
};

export const radius = {
  sm: 14,
  md: 20,
  lg: 28,
  xl: 36,
  pill: 999,
};

export const typography = {
  display: {
    fontSize: 40,
    lineHeight: 46,
    fontWeight: "300" as const,
    letterSpacing: -1,
  },
  h1: { fontSize: 32, lineHeight: 40, fontWeight: "400" as const, letterSpacing: -0.6 },
  h2: { fontSize: 24, lineHeight: 32, fontWeight: "400" as const, letterSpacing: -0.3 },
  h3: { fontSize: 19, lineHeight: 26, fontWeight: "500" as const },
  bodyLarge: { fontSize: 17, lineHeight: 26, fontWeight: "400" as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: "400" as const },
  small: { fontSize: 13, lineHeight: 18, fontWeight: "400" as const },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "600" as const,
    letterSpacing: 1.4,
    textTransform: "uppercase" as const,
  },
};

export const shadow = {
  card: {
    shadowColor: "#2E2C29",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 5,
  },
  button: {
    shadowColor: "#7E9472",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  soft: {
    shadowColor: "#2E2C29",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
};
