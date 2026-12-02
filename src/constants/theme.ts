import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';

/**
 * Design tokens. Colors come from the selected theme, a palette in light or dark mode
 * (see `useTheme` in src/providers/theme-provider.tsx); spacing, radius and type are fixed.
 * Every color/spacing value in the UI should come from here — no hard-coded hex values in screens.
 */
export type Colors = {
  background: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  text: string;
  textMuted: string;
  /** Actions and progress (primary buttons, active tab, completed work). */
  accent: string;
  /** Selection and focus (selected chips and cards, focused inputs, current item). */
  highlight: string;
  /** Text on top of accent or highlight. */
  accentText: string;
  success: string;
  danger: string;
  /** Cycle phases in the calendar and the by-phase stats. */
  phaseMenstrual: string;
  phaseFollicular: string;
  phaseOvulation: string;
  phaseLuteal: string;
  /** Text on a day filled with a phase color (a marked period day). */
  onPhase: string;
};

export type ColorName = keyof Colors;

export type ColorMode = 'dark' | 'light';

/** Phase colors: the same hues everywhere, deeper in light mode so they hold up on white. */
const phases: Record<
  ColorMode,
  Pick<Colors, 'phaseMenstrual' | 'phaseFollicular' | 'phaseOvulation' | 'phaseLuteal' | 'onPhase'>
> = {
  dark: {
    phaseMenstrual: '#F472B6',
    phaseFollicular: '#38BDF8',
    phaseOvulation: '#A78BFA',
    phaseLuteal: '#FBBF24',
    onPhase: '#0B0B0F',
  },
  light: {
    phaseMenstrual: '#DB2777',
    phaseFollicular: '#0284C7',
    phaseOvulation: '#7C3AED',
    phaseLuteal: '#D97706',
    onPhase: '#FFFFFF',
  },
};

export type PaletteId = 'original' | 'rosa' | 'agua' | 'terracota';

type Palette = { id: PaletteId; name: string } & Record<ColorMode, Colors>;

/**
 * The palettes users can choose from in Perfil, each in dark and light mode. Every pair of
 * text and background colors meets WCAG AA contrast (4.5:1).
 */
export const palettes: Palette[] = [
  {
    id: 'original',
    name: 'Verde y violeta',
    dark: {
      background: '#0B0B0F',
      surface: '#17171C',
      surfaceRaised: '#222228',
      border: '#2E2E36',
      text: '#F4F4F5',
      textMuted: '#A1A1AA',
      accent: '#4ADE80',
      highlight: '#A78BFA',
      accentText: '#0B0B0F',
      success: '#4ADE80',
      danger: '#F87171',
      ...phases.dark,
    },
    light: {
      background: '#F6F6F9',
      surface: '#FFFFFF',
      surfaceRaised: '#ECECF1',
      border: '#DCDCE4',
      text: '#18181B',
      textMuted: '#5B5B66',
      accent: '#15803D',
      highlight: '#6D28D9',
      accentText: '#FFFFFF',
      success: '#15803D',
      danger: '#B91C1C',
      ...phases.light,
    },
  },
  {
    id: 'rosa',
    name: 'Rosa',
    dark: {
      background: '#120A0F',
      surface: '#1E141A',
      surfaceRaised: '#2A1C25',
      border: '#3A2832',
      text: '#FDF2F8',
      textMuted: '#C9A9BC',
      accent: '#F472B6',
      highlight: '#C4B5FD',
      accentText: '#1A0A13',
      success: '#4ADE80',
      danger: '#FCA5A5',
      ...phases.dark,
    },
    light: {
      background: '#FFF6FA',
      surface: '#FFFFFF',
      surfaceRaised: '#FCE7F1',
      border: '#F3D3E3',
      text: '#2A1320',
      textMuted: '#76506A',
      accent: '#BE185D',
      highlight: '#7E22CE',
      accentText: '#FFFFFF',
      success: '#15803D',
      danger: '#B91C1C',
      ...phases.light,
    },
  },
  {
    id: 'agua',
    name: 'Verde agua',
    dark: {
      background: '#071112',
      surface: '#0E1B1D',
      surfaceRaised: '#162729',
      border: '#223638',
      text: '#ECFEFF',
      textMuted: '#9DBABC',
      accent: '#2DD4BF',
      highlight: '#93C5FD',
      accentText: '#03201C',
      success: '#2DD4BF',
      danger: '#F87171',
      ...phases.dark,
    },
    light: {
      background: '#F2FBFA',
      surface: '#FFFFFF',
      surfaceRaised: '#DDF3EF',
      border: '#C3E5DF',
      text: '#0B2A2A',
      textMuted: '#466666',
      accent: '#0F766E',
      highlight: '#1D4ED8',
      accentText: '#FFFFFF',
      success: '#0F766E',
      danger: '#B91C1C',
      ...phases.light,
    },
  },
  {
    id: 'terracota',
    name: 'Terracota',
    dark: {
      background: '#130E0B',
      surface: '#1F1712',
      surfaceRaised: '#2B2019',
      border: '#3D2E24',
      text: '#FAF3EE',
      textMuted: '#BFA898',
      accent: '#E07A5F',
      highlight: '#E9C46A',
      accentText: '#1A100B',
      success: '#86C17A',
      danger: '#F87171',
      ...phases.dark,
    },
    light: {
      background: '#FBF6F1',
      surface: '#FFFFFF',
      surfaceRaised: '#F3E8DE',
      border: '#E6D5C6',
      text: '#2B1D14',
      textMuted: '#6F5646',
      accent: '#A8462A',
      highlight: '#5E7339',
      accentText: '#FFFFFF',
      success: '#5E7339',
      danger: '#B91C1C',
      ...phases.light,
    },
  },
];

export const DEFAULT_PALETTE: PaletteId = 'original';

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
export function navigationTheme(colors: Colors, mode: ColorMode): Theme {
  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.background,
      card: colors.background,
      text: colors.text,
      border: colors.border,
      notification: colors.accent,
    },
  };
}
