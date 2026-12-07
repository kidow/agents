// One set of tokens for the frame (CSS) and the chart (ztd-charts theme), so every chart type looks the same.
export const tokens = {
  bg: "#0E1014",
  ink: "#F3F1EA",
  muted: "#A3A7AE",
  dim: "#5C616A",
  line: "#262A31",
  neutral: "#4A4F57",
  accent: "#FFD43B", // rubber duck yellow
  accent2: "#4CB3FF", // pool blue
  onAccent: "#14161A",
  // shortcut: relies on fonts installed on the machine, bundle a webfont if renders must match across machines
  font: "Inter, system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
};

export const chartTheme = {
  bg: tokens.bg,
  panel: tokens.bg,
  ink: tokens.ink,
  muted: tokens.muted,
  dim: tokens.dim,
  accent: tokens.accent,
  accentText: tokens.accent,
  onAccent: tokens.onAccent,
  accent2: tokens.accent2,
  line: tokens.line,
  line2: tokens.line,
  neutral: tokens.neutral,
  fontFamily: tokens.font,
};
