import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { radius, spacing } from '@/constants/theme';
import { makeStyles, useTheme } from '@/providers/theme-provider';

type ListItemProps = {
  title: string;
  subtitle?: string | null;
  /** Rendered on the right instead of the default chevron. */
  trailing?: ReactNode;
  /**
   * Rendered inside the card, below the title row and outside its pressable area,
   * so it may contain its own buttons (a button inside a button is invalid on web).
   * Add any bottom padding it needs itself, so it can collapse to nothing.
   */
  children?: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  selected?: boolean;
  expanded?: boolean;
  accessibilityHint?: string;
};

/** The card-like row used for plans, workouts and exercises. Only the title row is pressable. */
export function ListItem({
  title,
  subtitle,
  trailing,
  children,
  onPress,
  onLongPress,
  selected,
  expanded,
  accessibilityHint,
}: ListItemProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const row = (
    <>
      <View style={styles.text}>
        <Text variant="body" style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing ?? (onPress ? <Ionicons name="chevron-forward" size={20} color={colors.textMuted} /> : null)}
    </>
  );

  return (
    <View style={[styles.card, selected && { borderColor: colors.highlight }]}>
      {onPress || onLongPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected, expanded }}
          accessibilityHint={accessibilityHint}
          onPress={onPress}
          onLongPress={onLongPress}
          style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceRaised }]}>
          {row}
        </Pressable>
      ) : (
        <View style={styles.row}>{row}</View>
      )}
      {children ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  card: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: colors.surface,
    // Clips the pressed highlight of the title row to the rounded corners.
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  body: { paddingHorizontal: spacing.lg },
  text: { flex: 1, gap: 2 },
  title: { fontWeight: '600' },
}));
