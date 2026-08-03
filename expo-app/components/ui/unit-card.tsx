import { Image, StyleSheet, Text, View } from 'react-native';

import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

const STAR = require('@/assets/images/unit-star.png');

/**
 * Pastel tones cycled across the unit list, in the mockup's order. A unit keeps
 * its colour from its position, so the list reads the same on every visit.
 */
const TONES = [
  { fill: '#e4effd', ink: '#2f6fd0' },
  { fill: '#fde7e7', ink: '#e5595c' },
  { fill: '#fbf3d5', ink: '#d9b036' },
  { fill: '#e3f7e4', ink: '#4fae59' },
  { fill: '#dff5f2', ink: '#35b0a7' },
] as const;

export function unitTone(index: number) {
  return TONES[index % TONES.length];
}

interface UnitCardProps {
  /** 1-based unit number shown on the tile and the chip. */
  number: number;
  title: string;
  /** e.g. "6 topics" — what the unit contains. */
  meta: string;
  onPress: () => void;
}

/** One row in a subject's unit list: numbered tile, unit chip, title, contents. */
export function UnitCard({ number, title, meta, onPress }: UnitCardProps) {
  const card = useThemeColor({}, 'card');
  const border = useThemeColor({}, 'border');
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const iconColor = useThemeColor({}, 'icon');

  const tone = unitTone(number - 1);

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityLabel={`Unit ${number}: ${title}`}
      accessibilityHint="Opens this unit"
      style={[styles.card, { backgroundColor: card, borderColor: border }]}>
      <View style={[styles.tile, { backgroundColor: tone.fill }]}>
        <Text style={[styles.tileNumber, { color: tone.ink }]}>{number}</Text>
      </View>

      <View style={styles.body}>
        <View style={[styles.chip, { backgroundColor: tone.fill }]}>
          <Text style={[styles.chipLabel, { color: tone.ink }]}>Unit {number}</Text>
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
