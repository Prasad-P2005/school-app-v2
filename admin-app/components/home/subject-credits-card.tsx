import { StyleSheet, Text, View } from 'react-native';

import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { subjectVisual } from '@/lib/subject-visuals';
import type { Subject } from '@/lib/types';
import { HexBadge } from '@/components/ui/hex-badge';

export interface SubjectCredit {
  subject: Subject;
  /** Whole number shown in the disc. */
  value: number;
}

interface SubjectCreditsCardProps {
  items: SubjectCredit[];
}

/**
 * The credits strip: one coloured disc per subject over its English and
 * local-language name. Each subject keeps the accent it carries everywhere else
 * on the screen, so the strip reads as a summary of the grid below it.
 */
export function SubjectCreditsCard({ items }: SubjectCreditsCardProps) {
  const cream = useThemeColor({}, 'cream');
  const creamEdge = useThemeColor({}, 'creamEdge');
  const text = useThemeColor({}, 'text');

  if (items.length === 0) return null;

  return (
    <View style={[styles.card, { backgroundColor: cream, borderColor: creamEdge }]}>
      <Text style={[styles.title, { color: text }]}>Subjects Credits</Text>

      <View style={styles.row}>
        {items.map(({ subject, value }) => {
          const visual = subjectVisual(subject);
          return (
            <View key={subject.id} style={styles.item}>
              <HexBadge label={String(value).padStart(2, '0')} color={visual.accent} />
              <Text style={[styles.name, { color: visual.accent }]} numberOfLines={1}>
                {subject.name}
              </Text>
              {visual.nativeName ? (
                <Text style={[styles.native, { color: visual.accent }]} numberOfLines={1}>
                  {visual.nativeName}
                </Text>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: Sizes.fieldBorder,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  title: {
    fontSize: FontSizes.body,
    fontFamily: Fonts.bold,
  },
  row: {
    flexDirection: 'row',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  name: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.semibold,
  },
  native: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
    opacity: 0.8,
    marginTop: -4,
  },
});
