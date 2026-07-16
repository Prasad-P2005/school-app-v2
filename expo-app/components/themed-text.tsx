import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, FontSizes } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedTextType =
  | 'default'
  | 'title'
  | 'display'
  | 'defaultSemiBold'
  | 'subtitle'
  | 'link'
  | 'caption'
  | 'small';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: ThemedTextType;
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: ThemedTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  const link = useThemeColor({}, 'link');

  return (
    <Text
      style={[
        { color },
        type === 'default' ? styles.default : undefined,
        type === 'title' ? styles.title : undefined,
        type === 'display' ? styles.display : undefined,
        type === 'defaultSemiBold' ? styles.defaultSemiBold : undefined,
        type === 'subtitle' ? styles.subtitle : undefined,
        type === 'caption' ? styles.caption : undefined,
        type === 'small' ? styles.small : undefined,
        type === 'link' ? [styles.link, { color: link }] : undefined,
        style,
      ]}
      {...rest}
    />
  );
}

// Custom fonts need the exact family per weight (Android ignores fontWeight on
// custom fonts), so weight is expressed through `fontFamily`, not `fontWeight`.
const styles = StyleSheet.create({
  default: {
    fontSize: FontSizes.body,
    lineHeight: 24,
    fontFamily: Fonts.regular,
  },
  defaultSemiBold: {
    fontSize: FontSizes.body,
    lineHeight: 24,
    fontFamily: Fonts.semibold,
  },
  title: {
    fontSize: FontSizes.title,
    // lineHeight must exceed fontSize (32) so descenders aren't clipped.
    lineHeight: 40,
    fontFamily: Fonts.bold,
  },
  display: {
    fontSize: FontSizes.display,
    lineHeight: 36,
    fontFamily: Fonts.bold,
  },
  subtitle: {
    fontSize: FontSizes.subtitle,
    lineHeight: 28,
    fontFamily: Fonts.semibold,
  },
  caption: {
    fontSize: FontSizes.caption,
    lineHeight: 16,
    fontFamily: Fonts.regular,
    opacity: 0.7,
  },
  small: {
    fontSize: FontSizes.small,
    lineHeight: 18,
    fontFamily: Fonts.regular,
  },
  link: {
    fontSize: FontSizes.body,
    lineHeight: 24,
    fontFamily: Fonts.semibold,
  },
});
