import { MaterialIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { MOODS, moodOf } from '@/constants/moods';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/providers/theme-provider';

type MoodPickerProps = {
  value: number | null;
  /** Tapping the selected face again clears it. */
  onChange: (value: number | null) => void;
};

/** Five outline faces, from very bad to great; the chosen one takes the highlight color. */
export function MoodPicker({ value, onChange }: MoodPickerProps) {
  const { colors } = useTheme();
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
            hitSlop={8}
            onPress={() => onChange(selected ? null : mood.value)}
            style={({ pressed }) => pressed && { opacity: 0.6 }}>
            <MaterialIcons name={mood.icon} size={44} color={selected ? colors.highlight : colors.text} />
          </Pressable>
        );
      })}
    </View>
  );
}

/** A session's face, for lists and details; nothing when the session wasn't rated. */
export function MoodIcon({ value, size = 20 }: { value: number | null | undefined; size?: number }) {
  const { colors } = useTheme();
  const mood = moodOf(value);
  if (!mood) return null;
  return <MaterialIcons name={mood.icon} size={size} color={colors.highlight} accessibilityLabel={mood.label} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md },
});
