import { Pressable, View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { Text } from '@/components/ui/text';
import { palettes, radius, spacing, type Colors } from '@/constants/theme';
import { makeStyles, useTheme, type ModePreference } from '@/providers/theme-provider';

const MODES: { value: ModePreference; label: string }[] = [
  { value: 'dark', label: 'Oscuro' },
  { value: 'light', label: 'Claro' },
  { value: 'system', label: 'Automático' },
];

/** Palette and light/dark choice. Applies instantly and is remembered on this device. */
export function AppearanceSettings() {
  const styles = useStyles();
  const { mode, paletteId, modePreference, setPalette, setModePreference } = useTheme();

  return (
    <View style={styles.section}>
      <Text variant="heading">Apariencia</Text>

      <View style={styles.palettes} accessibilityRole="radiogroup">
        {palettes.map((palette) => {
          const selected = palette.id === paletteId;
          // Each option previews its colors in the mode in use.
          const preview = palette[mode];
          return (
            <Pressable
              key={palette.id}
              accessibilityRole="radio"
              accessibilityLabel={palette.name}
              accessibilityState={{ selected }}
              onPress={() => setPalette(palette.id)}
              style={({ pressed }) => [
                styles.palette,
                { backgroundColor: preview.background, borderColor: selected ? preview.highlight : preview.border },
                selected && styles.paletteSelected,
                pressed && { opacity: 0.7 },
              ]}>
              <Swatches colors={preview} />
              <Text variant="label" style={[styles.paletteName, { color: preview.text }]} numberOfLines={1}>
                {palette.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.modes}>
        {MODES.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={modePreference === option.value}
            onPress={() => setModePreference(option.value)}
          />
        ))}
      </View>
    </View>
  );
}

/** The palette's surface, action and selection colors as three dots. */
function Swatches({ colors }: { colors: Colors }) {
  const styles = useStyles();
  return (
    <View style={styles.swatches}>
      {[colors.surfaceRaised, colors.accent, colors.highlight].map((color, i) => (
        <View key={i} style={[styles.swatch, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  section: { gap: spacing.md },
  palettes: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  palette: {
    flexBasis: '46%',
    flexGrow: 1,
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  paletteSelected: { borderWidth: 2 },
  paletteName: { fontWeight: '600' },
  swatches: { flexDirection: 'row', gap: spacing.xs },
  swatch: { width: 20, height: 20, borderRadius: radius.pill },
  modes: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
}));
