import { type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

/** Route name → icon mapping for the tab bar. */
const TAB_ICONS: Record<string, IconName> = {
  index: 'home',
  students: 'list',
  content: 'book',
  profile: 'user',
};

/** Underline that marks the active tab. */
const INDICATOR = { width: 28, height: 3 };

/**
 * Flat bottom tab bar: a white bar with a hairline top edge, each tab an icon
 * over its label, the active one in the brand tint with a short underline.
 */
export function AppTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const card = useThemeColor({}, 'card');
  const border = useThemeColor({}, 'border');
  const tint = useThemeColor({}, 'tint');
  const inactive = useThemeColor({}, 'tabIconDefault');

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: card,
          borderTopColor: border,
          paddingBottom: Math.max(insets.bottom, Spacing.sm),
        },
      ]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key];
        const label =
          typeof options.tabBarLabel === 'string' ? options.tabBarLabel : (options.title ?? route.name);

        const onPress = () => {
          if (Platform.OS !== 'web') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          }
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <PressableScale
            key={route.key}
            haptic={false}
            onPress={onPress}
            scaleTo={0.94}
            accessibilityRole="button"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={String(label)}
            style={styles.tab}>
            <Icon
              name={TAB_ICONS[route.name] ?? 'book'}
              size={24}
              color={focused ? tint : inactive}
              strokeWidth={focused ? 2.4 : 1.9}
            />
            <Text style={[styles.label, { color: focused ? tint : inactive }]}>{String(label)}</Text>
            <View
              style={[
                styles.indicator,
                { backgroundColor: focused ? tint : 'transparent' },
              ]}
            />
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderTopWidth: Sizes.fieldBorder,
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
    paddingTop: Spacing.xs,
  },
  label: {
    fontFamily: Fonts.semibold,
    fontSize: FontSizes.caption,
  },
  indicator: {
    width: INDICATOR.width,
    height: INDICATOR.height,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    marginTop: Spacing.xs,
  },
});
