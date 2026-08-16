import { Image, StyleSheet, Text, View } from 'react-native';

import { accentSurface, Fonts, FontSizes, Radius, Sizes, Spacing, type Accent } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

const STAR = require('@/assets/images/unit-star.png');

interface UnitCardProps {
  /** 1-based unit number shown on the tile and the chip. */
  number: number;
  title: string;
  /** e.g. "6 topics" — what the unit contains. */
  meta: string;
  /**
   * The unit's own accent, from `accentFor(chapter.id)`.
   *
   * This card used to cycle five pastels by list position, which meant a unit
   * wore one colour here and a different one on its path inside. Colour is the
   * unit's identity — a child recognises "the orange one" — so it has to be the
   * same in both places, and it has to follow the unit if the list is reordered.
   */
  accent: Accent;
  onPress: () => void;
}

/** One row in a subject's unit list: numbered tile, unit chip, title, contents. */
export function UnitCard({ number, title, meta, accent, onPress }: UnitCardProps) {
  const scheme = useColorScheme() ?? 'light';
  const card = useThemeColor({}, 'card');
  const border = useThemeColor({}, 'border');
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const iconColor = useThemeColor({}, 'icon');

  const wash = accentSurface(accent, scheme);

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityLabel={`Unit ${number}: ${title}`}
      accessibilityHint="Opens this unit"
      style={[styles.card, { backgroundColor: card, borderColor: border }]}>
      {/* The tile takes the solid accent rather than the wash: it is the one
          block of colour that has to carry across the whole screen. */}
      <View style={[styles.tile, { backgroundColor: accent.solid }]}>
        <Text style={[styles.tileNumber, { color: accent.onSolid }]}>{number}</Text>
      </View>

      <View style={styles.body}>
        <View style={[styles.chip, { backgroundColor: wash }]}>
          <Text style={[styles.chipLabel, { color: accent.solid }]}>Unit {number}</Text>
        </View>
        <Text style={[styles.title, { color: text }]} numberOfLines={2}>
          {title}
        </Text>
        <Text style={[styles.meta, { color: muted }]} numberOfLines={1}>
          {meta}
        </Text>
      </View>

      <Icon name="chevron-right" size={20} color={iconColor} />
    </PressableScale>
  );
}

interface UnitStarProps {
  /** Unit number printed on the star. */
  number: number;
  size?: number;
}

/** The gold star badge that marks which unit a topic belongs to. */
export function UnitStar({ number, size = 60 }: UnitStarProps) {
  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityLabel={`Unit ${number}`}>
      <Image
        source={STAR}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
      <View style={[StyleSheet.absoluteFill, styles.starCenter]} pointerEvents="none">
        <Text style={styles.starLabel} numberOfLines={1}>
          Unit {number}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: Sizes.fieldBorder,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
  },
  tile: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileNumber: {
    fontSize: FontSizes.title,
    fontFamily: Fonts.bold,
  },
  body: {
    flex: 1,
    gap: Spacing.xs,
  },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    overflow: 'hidden',
  },
  chipLabel: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
  },
  title: {
    fontSize: FontSizes.small,
    lineHeight: 20,
    fontFamily: Fonts.semibold,
  },
  meta: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
  },
  starCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    // The star's optical centre sits below its geometric one (the top point is
    // empty), so the label is nudged down to sit in the body of the star.
    paddingTop: '14%',
  },
  starLabel: {
    color: '#3d2c00',
    fontSize: FontSizes.caption,
    fontFamily: Fonts.bold,
  },
});
