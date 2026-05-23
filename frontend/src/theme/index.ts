// Heal and Love Yourself — Design tokens
// Mirrors /app/design_guidelines.json. Use these tokens everywhere in the app.

export const colors = {
  bg: "#FAF9F6",
  bgSoft: "#F4F1EA",
  card: "#FFFFFF",
  sage: "#A3B18A",
  sageDeep: "#8A9A75",
  blush: "#E2D4D0",
  sand: "#D5CABD",
  lavender: "#D1D1E9",
  textPrimary: "#3A3937",
  textSecondary: "#7D7B77",
  textPlaceholder: "#A9A7A3",
  textInverse: "#FFFFFF",
  inactive: "#E5E3DF",
  error: "#D9938B",
  divider: "#EDEAE4",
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
  sm: 12,
  md: 16,
  lg: 24,
  pill: 999,
};

export const typography = {
  h1: { fontSize: 34, lineHeight: 42, fontWeight: "400" as const, letterSpacing: -0.5 },
  h2: { fontSize: 26, lineHeight: 34, fontWeight: "400" as const, letterSpacing: -0.3 },
  h3: { fontSize: 20, lineHeight: 28, fontWeight: "500" as const },
  bodyLarge: { fontSize: 17, lineHeight: 26, fontWeight: "400" as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: "400" as const },
  small: { fontSize: 13, lineHeight: 18, fontWeight: "400" as const },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "600" as const,
    letterSpacing: 1.2,
    textTransform: "uppercase" as const,
  },
};

export const shadow = {
  card: {
    shadowColor: "#3A3937",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  button: {
    shadowColor: "#A3B18A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
};
