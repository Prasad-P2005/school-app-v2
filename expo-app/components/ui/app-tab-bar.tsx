import { type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fonts, FontSizes, Radius, Shadows, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

/** Route name → icon mapping for the tab bar. */
const TAB_ICONS: Record<string, IconName> = {
  index: 'book',
  analytics: 'chart',
  profile: 'user',
};

/** Floating, rounded bottom tab bar with an active-tab pill highlight. */
export function AppTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const card = useThemeColor({}, 'card');
  const tint = useThemeColor({}, 'tint');
  const inactive = useThemeColor({}, 'tabIconDefault');
  const surface = useThemeColor({}, 'surface');
  const shadow = useThemeColor({}, 'shadow');

  return (
    <View
      style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, Spacing.md) }]}
      pointerEvents="box-none">
      <View style={[styles.bar, { backgroundColor: card }, Shadows.floating, { shadowColor: shadow }]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : (options.title ?? route.name);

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
              <View style={[styles.tabInner, focused ? { backgroundColor: surface } : null]}>
                <Icon
                  name={TAB_ICONS[route.name] ?? 'book'}
                  size={22}
                  color={focused ? tint : inactive}
                  strokeWidth={focused ? 2.5 : 2}
                />
                {focused ? (
                  <Text style={[styles.label, { color: tint }]}>{String(label)}</Text>
                ) : null}
              </View>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    borderRadius: Radius.pill,
    padding: Spacing.xs,
  },
  tab: {
    borderRadius: Radius.pill,
    // Android clips rounded corners only when overflow is hidden; without it
    // the active-tab pill renders with square corners (web clips natively).
    overflow: 'hidden',
  },
  tabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    height: 48,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  label: {
    fontFamily: Fonts.semibold,
    fontSize: FontSizes.small,
  },
});
