import { Pressable } from 'react-native';

import { Text } from '@/components/ui/text';
import { radius, spacing } from '@/constants/theme';
import { makeStyles } from '@/providers/theme-provider';

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

/** Toggleable pill used for filters. */
export function Chip({ label, selected, onPress }: ChipProps) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected ? styles.selected : styles.idle]}>
      <Text variant="label" color={selected ? 'accentText' : 'text'}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  idle: { backgroundColor: colors.surface, borderColor: colors.border },
  selected: { backgroundColor: colors.highlight, borderColor: colors.highlight },
}));
