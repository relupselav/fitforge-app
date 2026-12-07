import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { Text } from '@/components/ui/text';
import { fontSize, radius, spacing } from '@/constants/theme';
import { makeStyles, useTheme } from '@/providers/theme-provider';

export type TextFieldProps = TextInputProps & {
  label?: string;
  error?: string | null;
};

/** Text input with an optional label and error message; the border highlights on focus and on error. */
export function TextField({ label, error, style, onFocus, onBlur, ...rest }: TextFieldProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text variant="label" color="textMuted">
          {label}
        </Text>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.highlight}
        accessibilityLabel={label ?? rest.placeholder}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          rest.multiline && styles.multiline,
          { borderColor: error ? colors.danger : focused ? colors.highlight : colors.border },
          style,
        ]}
        {...rest}
      />
      {error ? (
        <Text variant="caption" color="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  wrapper: { gap: spacing.xs },
  input: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    // Vertical padding keeps text off the top edge (multiline inputs aren't centered).
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: fontSize.body,
  },
  /** Taller box for notes/descriptions; Android otherwise centers the text vertically. */
  multiline: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
}));
