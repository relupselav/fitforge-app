import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { Platform, StyleSheet, useColorScheme } from 'react-native';

import { DEFAULT_PALETTE, palettes, type ColorMode, type Colors, type PaletteId } from '@/constants/theme';

/** Dark, light, or following the phone's setting. */
export type ModePreference = ColorMode | 'system';

type ThemeContextValue = {
  colors: Colors;
  /** The mode in effect (a 'system' preference resolved). */
  mode: ColorMode;
  paletteId: PaletteId;
  modePreference: ModePreference;
  setPalette: (id: PaletteId) => void;
  setModePreference: (mode: ModePreference) => void;
};

const STORAGE_KEY = 'fitforge.theme';

/** What StyleSheet.create accepts; reused so style values like 'row' keep their literal types. */
type StyleSheetInput = Parameters<typeof StyleSheet.create>[0];

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Holds the chosen palette and mode, saved on the device. Renders nothing until the saved
 * choice is read (a few milliseconds), so the app never flashes the default theme first.
 */
export function ThemeProvider({ children }: PropsWithChildren) {
  const systemMode = useColorScheme() === 'light' ? 'light' : 'dark';
  const [loaded, setLoaded] = useState(false);
  const [paletteId, setPaletteId] = useState<PaletteId>(DEFAULT_PALETTE);
  const [modePreference, setModePref] = useState<ModePreference>('dark');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const saved = raw ? (JSON.parse(raw) as { palette?: string; mode?: string }) : {};
        if (palettes.some((p) => p.id === saved.palette)) setPaletteId(saved.palette as PaletteId);
        if (saved.mode === 'dark' || saved.mode === 'light' || saved.mode === 'system') setModePref(saved.mode);
      })
      // A missing or unreadable choice just keeps the defaults.
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const mode = modePreference === 'system' ? systemMode : modePreference;
  const colors = palettes.find((p) => p.id === paletteId)![mode];

  // On the web, tint the browser bars (Safari on iPhone) and the page behind the app.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors.background);
    document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', mode);
    document.documentElement.style.backgroundColor = colors.background;
    document.body.style.backgroundColor = colors.background;
  }, [colors, mode]);

  const value = useMemo<ThemeContextValue>(() => {
    const save = (next: { palette: PaletteId; mode: ModePreference }) =>
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
    return {
      colors,
      mode,
      paletteId,
      modePreference,
      setPalette: (id) => {
        setPaletteId(id);
        save({ palette: id, mode: modePreference });
      },
      setModePreference: (next) => {
        setModePref(next);
        save({ palette: paletteId, mode: next });
      },
    };
  }, [colors, mode, paletteId, modePreference]);

  if (!loaded) return null;
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

/** The current theme: its colors and mode, and the setters used in Perfil. */
export function useTheme() {
  const theme = use(ThemeContext);
  if (!theme) throw new Error('useTheme must be used inside ThemeProvider');
  return theme;
}

/**
 * Styles that depend on the theme's colors. Defined once per file like StyleSheet.create, then
 * read in components with the returned hook; each theme's sheet is built once and reused.
 *
 *   const useStyles = makeStyles((colors) => ({ card: { backgroundColor: colors.surface } }));
 *   function Card() { const styles = useStyles(); … }
 */
export function makeStyles<S extends StyleSheetInput>(factory: (colors: Colors) => S & StyleSheetInput) {
  const cache = new WeakMap<Colors, Readonly<S>>();
  return function useStyles(): Readonly<S> {
    const { colors } = useTheme();
    const cached = cache.get(colors);
    if (cached) return cached;
    const styles = StyleSheet.create(factory(colors));
    cache.set(colors, styles);
    return styles;
  };
}
