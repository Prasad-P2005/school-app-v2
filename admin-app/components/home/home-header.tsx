import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HeaderBackdrop from '@/assets/images/home-header-bg.svg';
import { Avatar } from '@/components/ui/avatar';
import { Icon } from '@/components/ui/icon';
import { SearchBar } from '@/components/ui/search-bar';
import { Fonts, FontSizes, MIN_TOUCH_TARGET, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

/** The backdrop's own proportions, used to scale it across the band. */
const BACKDROP = { w: 360, h: 199 };

/**
 * Fraction of the frame width the search field occupies. The mockup insets its
 * right edge well short of the gutter (x=16..274 on a 360pt frame) so the band
 * doesn't read as a solid block of controls.
 */
const SEARCH_WIDTH = 258 / 360;

interface HomeHeaderProps {
  name: string | null;
  image?: string | null;
  query: string;
  onChangeQuery: (value: string) => void;
  onPressNotifications?: () => void;
}

/**
 * The plum band at the top of the Learn tab: avatar, greeting, notification
 * bell and search.
 *
 * The backdrop SVG carries its own plum fill plus the soft blob shapes, and is
 * pinned to the bottom of the band with `slice` — the blobs live in its lower
 * half, so cropping the top is what keeps them intact when a tall status bar
 * stretches the band.
 */
export function HomeHeader({
  name,
  image,
  query,
  onChangeQuery,
  onPressNotifications,
}: HomeHeaderProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');

  const firstName = (name ?? '').trim().split(/\s+/)[0];

  return (
    <View style={[styles.band, { backgroundColor: tint, paddingTop: insets.top + Spacing.md }]}>
      <HeaderBackdrop
        width={width}
        height={Math.max((width * BACKDROP.h) / BACKDROP.w, 1)}
        preserveAspectRatio="xMidYMax slice"
        style={styles.backdrop}
      />

      <View style={styles.row}>
        <Avatar name={name} uri={image} size={48} />
        <View style={styles.greeting}>
          <Text style={[styles.hello, { color: onTint }]} numberOfLines={1}>
            Hi {firstName || 'there'}
          </Text>
          <Text style={[styles.tagline, { color: onTint }]} numberOfLines={1}>
            Let’s learn something new today!
          </Text>
        </View>
        <Pressable
          onPress={onPressNotifications}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          style={styles.bell}>
          <Icon name="bell" size={24} color={onTint} strokeWidth={1.8} />
        </Pressable>
      </View>

      <SearchBar
        value={query}
        onChangeText={onChangeQuery}
        placeholder="Search"
        containerStyle={[styles.search, { width: width * SEARCH_WIDTH }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    // The backdrop is drawn to the band's edges; clip whatever it overshoots.
    overflow: 'hidden',
  },
  backdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  greeting: {
    flex: 1,
  },
  hello: {
    fontSize: FontSizes.subtitle,
    lineHeight: 26,
    fontFamily: Fonts.bold,
  },
  tagline: {
    fontSize: FontSizes.caption,
    lineHeight: 18,
    fontFamily: Fonts.italic,
    opacity: 0.9,
  },
  bell: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    marginTop: Spacing.xl,
  },
});
