import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { fontSize, radius, spacing } from '@/constants/theme';
import { makeStyles, useTheme } from '@/providers/theme-provider';

type StepperProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
  /** Extra control inside the row, after the + button (e.g. a unit toggle); size it like the buttons. */
  accessory?: ReactNode;
};

/** Numeric input with − / + buttons. The number itself is also directly editable. */
export function Stepper({ label, value, onChange, step = 1, min = 0, max = 9999, suffix, accessory }: StepperProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  // Raw text while typing, so in-between input like "20," or "2." stays on screen.
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  // Avoid float noise like 22.499999 when stepping by 2.5.
  const round = (n: number) => Math.round(n * 100) / 100;

  // Every valid keystroke updates the value right away: a button tapped while the
  // field still has focus (e.g. "complete set") must see the typed number, and on
  // native the field may not blur before that tap is handled.
  const handleChangeText = (text: string) => {
    setDraft(text);
    const parsed = Number(text.replace(',', '.'));
    if (text.trim() !== '' && Number.isFinite(parsed)) onChange(clamp(round(parsed)));
  };

  // Leaving the field shows the stored value again (clamped and rounded).
  const clearDraft = () => setDraft(null);

  return (
    <View style={styles.wrapper}>
      <Text variant="caption">{label}</Text>
      <View style={styles.row}>
        <StepButton
          icon="remove"
          label={`Restar ${label}`}
          disabled={value <= min}
          onPress={() => {
            clearDraft();
            onChange(clamp(round(value - step)));
          }}
        />
        <View style={styles.valueBox}>
          <TextInput
            value={draft ?? String(value)}
            onChangeText={handleChangeText}
            onBlur={clearDraft}
            onSubmitEditing={clearDraft}
            keyboardType="decimal-pad"
            selectTextOnFocus
            selectionColor={colors.highlight}
            accessibilityLabel={label}
            style={styles.value}
          />
          {suffix ? <Text variant="caption">{suffix}</Text> : null}
        </View>
        <StepButton
          icon="add"
          label={`Sumar ${label}`}
          disabled={value >= max}
          onPress={() => {
            clearDraft();
            onChange(clamp(round(value + step)));
          }}
        />
        {accessory}
      </View>
    </View>
  );
}

/** Square − / + button of the stepper. */
function StepButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: 'add' | 'remove';
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && { opacity: 0.5 }]}>
      <Ionicons name={icon} size={20} color={colors.text} />
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  wrapper: { gap: spacing.xs, flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
  },
  valueBox: { flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 2 },
  value: {
    color: colors.text,
    fontSize: fontSize.heading,
    fontWeight: '600',
    textAlign: 'center',
    minWidth: 40,
    padding: 0,
    fontVariant: ['tabular-nums'],
  },
}));
