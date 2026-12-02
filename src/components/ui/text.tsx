import { StyleSheet, Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { colors, fontSize, type ColorName } from '@/constants/theme';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'label' | 'caption';

export type TextProps = RNTextProps & {
  variant?: Variant;
  color?: ColorName;
};

/** Text with the typography variants and colors from the theme. */
export function Text({ variant = 'body', color, style, ...rest }: TextProps) {
  const defaultColor: ColorName = variant === 'caption' ? 'textMuted' : 'text';
  return <RNText style={[styles[variant], { color: colors[color ?? defaultColor] }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  display: { fontSize: fontSize.display, fontWeight: '700', fontVariant: ['tabular-nums'] },
  title: { fontSize: fontSize.title, fontWeight: '700' },
  heading: { fontSize: fontSize.heading, fontWeight: '600' },
  body: { fontSize: fontSize.body, lineHeight: 22 },
  label: { fontSize: fontSize.label, fontWeight: '500' },
  caption: { fontSize: fontSize.caption },
});
