import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Text } from '@/components/ui/text';
import { colors, radius, spacing, type ColorName } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

export type ButtonProps = Omit<PressableProps, 'style' | 'children'> & {
  title: string;
  variant?: Variant;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

const variantStyles: Record<Variant, { bg: string; fg: ColorName; border?: string }> = {
  primary: { bg: colors.accent, fg: 'accentText' },
  secondary: { bg: colors.surface, fg: 'text', border: colors.border },
  ghost: { bg: 'transparent', fg: 'text' },
  danger: { bg: 'transparent', fg: 'danger' },
};

/** Pill-shaped pressable with primary, secondary, ghost and danger variants and a loading state. */
export function Button({ title, variant = 'primary', loading = false, disabled, style, ...rest }: ButtonProps) {
  const v = variantStyles[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: v.bg, borderColor: v.border ?? 'transparent' },
        (pressed || isDisabled) && { opacity: isDisabled ? 0.5 : 0.8 },
        style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={colors[v.fg]} />
      ) : (
        <Text variant="label" color={v.fg} style={styles.label}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontWeight: '600', fontSize: 16 },
});
