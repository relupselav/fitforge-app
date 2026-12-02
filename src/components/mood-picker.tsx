import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { MOODS } from '@/constants/moods';
import { colors, radius, spacing } from '@/constants/theme';

type MoodPickerProps = {
  value: number | null;
  /** Tapping the selected face again clears it. */
  onChange: (value: number | null) => void;
};

/** Row of five faces to rate how a session felt; the chosen one is outlined and labelled. */
export function MoodPicker({ value, onChange }: MoodPickerProps) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {MOODS.map((mood) => {
        const selected = mood.value === value;
        return (
          <Pressable
            key={mood.value}
            accessibilityRole="radio"
            accessibilityLabel={mood.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(selected ? null : mood.value)}
            style={({ pressed }) => [styles.option, selected && styles.selected, pressed && { opacity: 0.6 }]}>
            <Text style={[styles.emoji, value !== null && !selected && styles.dimmed]}>{mood.emoji}</Text>
            <Text variant="caption" color={selected ? 'highlight' : 'textMuted'} numberOfLines={1}>
              {mood.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs, alignSelf: 'stretch' },
  option: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.highlight, backgroundColor: colors.surfaceRaised },
  emoji: { fontSize: 32, lineHeight: 40 },
  // Once one face is chosen, the others fade so the choice stands out.
  dimmed: { opacity: 0.4 },
});
