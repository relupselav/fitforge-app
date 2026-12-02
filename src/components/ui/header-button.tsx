import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';

import { Text } from '@/components/ui/text';
import { useTheme } from '@/providers/theme-provider';

type HeaderButtonProps = {
  accessibilityLabel: string;
  onPress: () => void;
  icon?: ComponentProps<typeof Ionicons>['name'];
  /** Text label instead of an icon. */
  title?: string;
  disabled?: boolean;
};

/** Icon or text button sized for a navigation header. */
export function HeaderButton({ accessibilityLabel, onPress, icon, title, disabled }: HeaderButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      hitSlop={12}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed || disabled ? 0.5 : 1, paddingHorizontal: 4 })}>
      {icon ? (
        <Ionicons name={icon} size={24} color={colors.text} />
      ) : (
        <Text variant="body" color="accent" style={{ fontWeight: '600' }}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}
