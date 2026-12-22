import type { ReactNode } from 'react';
import { Text as RNText, type StyleProp, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { colors, typography, type TypographyVariant } from '../theme';

const tones = { text: colors.text, soft: colors.textSoft, muted: colors.muted, primary: colors.primary };
export type TextTone = keyof typeof tones;

export interface TextProps extends Omit<RNTextProps, 'style'> {
  variant?: TypographyVariant;
  tone?: TextTone;
  /** Overrides `tone`, e.g. a season accent. */
  color?: string;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
  children?: ReactNode;
}

export function Text({ variant = 'body', tone = 'text', color, align, style, ...rest }: TextProps) {
  return <RNText style={[typography[variant], { color: color ?? tones[tone], textAlign: align }, style]} {...rest} />;
}
