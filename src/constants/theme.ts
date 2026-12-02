import { DarkTheme, type Theme } from 'expo-router';

/**
 * Design tokens. The app is dark-only (see `userInterfaceStyle` in app.json),
 * so there is a single palette. Every color/spacing value in the UI should come
 * from here — no hard-coded hex values in screens.
 */
export const colors = {
  /** Near-black base with neutral dark greys layered on top. */
  background: '#0B0B0F',
  surface: '#17171C',
  surfaceRaised: '#222228',
  border: '#2E2E36',
  text: '#F4F4F5',
  textMuted: '#A1A1AA',
  /** Green: actions and progress (primary buttons, active tab, completed work). */
  accent: '#4ADE80',
  /** Purple: selection and focus (selected chips and cards, focused inputs, current item). */
  highlight: '#A78BFA',
  /** Text on top of accent or highlight; both are light enough to need dark text. */
  accentText: '#0B0B0F',
  success: '#4ADE80',
  danger: '#F87171',
  /** Cycle phases in the calendar and the by-phase stats. */
  phaseMenstrual: '#F472B6',
  phaseFollicular: '#38BDF8',
  phaseOvulation: '#A78BFA',
  phaseLuteal: '#FBBF24',
} as const;

export type ColorName = keyof typeof colors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  pill: 999,
} as const;

export const fontSize = {
  caption: 12,
  label: 14,
  body: 16,
  heading: 20,
  title: 28,
  display: 48,
} as const;

/** React Navigation theme so native headers/tabs match the palette. */
export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
    notification: colors.accent,
  },
};
