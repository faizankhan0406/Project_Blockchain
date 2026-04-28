const palette = {
  bg: "#06070A",
  panel: "#11131A",
  panelBorder: "#23293A",
  textPrimary: "#F5F7FF",
  textMuted: "#98A0B3",
  accent: "#F5B301",
  accentDeep: "#CD9400",
  success: "#17C964",
  error: "#F31260",
  link: "#5DA9FF",
} as const;

export default {
  light: {
    text: palette.textPrimary,
    background: palette.bg,
    tint: palette.accent,
    tabIconDefault: "#6D7488",
    tabIconSelected: palette.accent,
  },
  lottery: palette,
};
