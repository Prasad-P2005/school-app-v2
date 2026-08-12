import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { subjectVisual } from '@/lib/subject-visuals';
import type { Subject } from '@/lib/types';
import { PressableScale } from './pressable-scale';

/** Height of a subject tile, measured off the mockup's 360pt frame. */
export const SUBJECT_CARD_HEIGHT = 134;
/** Width of a tile in the home screen's horizontal row. */
export const SUBJECT_CARD_WIDTH = 122;

interface SubjectCardProps {
  subject: Subject;
  onPress: () => void;
  /** Sizing comes from the parent — a fixed width in the row, flex in the grid. */
  style?: StyleProp<ViewStyle>;
}

/**
 * A subject tile: pastel wash, the subject's illustration, its English name and
 * its local-language name. Artwork and palette come from `subjectVisual`; a
 * subject with no artwork yet shows its initial rather than borrowing another
 * subject's picture.
 */
export function SubjectCard({ subject, onPress, style }: SubjectCardProps) {
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const card = useThemeColor({}, 'card');

  const visual = subjectVisual(subject);
  const Art = visual.art;

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.97}
      accessibilityRole="button"
      accessibilityLabel={subject.name}
      accessibilityHint="Opens chapters for this subject"
      style={[styles.card, style]}>
      <LinearGradient colors={visual.fill} style={styles.fill}>
        <View style={styles.art}>
          {Art ? (
            <Art width={64} height={65} />
          ) : (
            <View style={[styles.initial, { backgroundColor: card }]}>
              <Text style={[styles.initialText, { color: visual.accent }]}>
                {subject.name.trim().charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        <Text style={[styles.name, { color: text }]} numberOfLines={1}>
          {subject.name}
        </Text>
        {visual.nativeName ? (
          <Text style={[styles.native, { color: muted }]} numberOfLines={1}>
            {visual.nativeName}
          </Text>
        ) : null}
      </LinearGradient>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    height: SUBJECT_CARD_HEIGHT,
    borderRadius: Radius.lg,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
  },
  fill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  art: {
    flex: 1,
    justifyContent: 'center',
  },
  initial: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialText: {
    fontSize: FontSizes.display,
    fontFamily: Fonts.bold,
  },
  name: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.bold,
    marginTop: Spacing.sm,
  },
  native: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
    marginTop: 2,
  },
});
