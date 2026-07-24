import { Image as ExpoImage } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RichContent } from '@/components/rich-content';
import { ThemedText } from '@/components/themed-text';
import { Badge } from '@/components/ui/badge';
import { ErrorView } from '@/components/ui/error-view';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { Loading } from '@/components/ui/loading';
import { PlayButton } from '@/components/ui/play-button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { accentFor, Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import { API_BASE_URL } from '@/lib/config';
import { formatDuration } from '@/lib/format';
import type { TopicDetail } from '@/lib/types';

export default function TopicDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const background = useThemeColor({}, 'background');
  const card = useThemeColor({}, 'card');
  const iconColor = useThemeColor({}, 'icon');
  const surface = useThemeColor({}, 'surface');

  const fetcher = useCallback((signal: AbortSignal) => api.getTopicDetail(id, { signal }), [id]);
  const { data: topic, loading, error, refetch } = useApi<TopicDetail>(fetcher, { enabled: !!id });

  // Record the visit for the Continue-learning card and the analytics tab.
  // Deliberately fire-and-forget: this must never block the render or surface an
  // error to the student — a dropped view costs one cell in the activity heatmap
  // and nothing else. The server de-duplicates repeat views of the same topic
  // within a short window, so re-mounting this screen won't inflate the stats.
  useEffect(() => {
    if (!id) return;
    api.recordTopicView(id).catch(() => {});
  }, [id]);

  if (loading) return <Loading label="Loading topic…" />;
  if (error || !topic) return <ErrorView message={error ?? 'Topic unavailable.'} onRetry={() => refetch()} />;

  const resolveUrl = (url: string) => (url.startsWith('http') ? url : `${API_BASE_URL}${url}`);

  // Each topic gets its own colour from the palette, so headers are multicoloured
  // across topics and match the card the student tapped to get here.
  const accent = accentFor(topic.id);
  const heroFg = accent.onSolid;
  // Colour to place on the white chrome (back/share buttons, the badge): the
  // accent itself, or its dark on-colour for a light accent like yellow.
  const isLightAccent = accent.onSolid.toLowerCase() !== '#ffffff';
  const onWhite = isLightAccent ? accent.onSolid : accent.solid;
  const statusBarStyle = isLightAccent ? 'dark' : 'light';

  return (
    <View style={[styles.root, { backgroundColor: background }]}>
      <StatusBar style={statusBarStyle} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxl }}>
        {/* Per-topic solid-colour header on a white page — flat, no transparency. */}
        <View style={[styles.hero, { backgroundColor: accent.solid, paddingTop: insets.top + Spacing.sm }]}>
          <View style={styles.topBar}>
            <IconButton
              name="arrow-left"
              onPress={() => router.back()}
              background="#ffffff"
              color={onWhite}
              elevated={false}
              accessibilityLabel="Go back"
            />
            {topic.videoUrl ? (
              <IconButton
                name="share"
                onPress={() => Linking.openURL(topic.videoUrl!)}
                background="#ffffff"
                color={onWhite}
                elevated={false}
                accessibilityLabel="Open video link"
              />
            ) : null}
          </View>

          <View style={styles.heroText}>
            <Badge label="Topic" icon="book" background="#ffffff" color={onWhite} />
            <Text style={[styles.title, { color: heroFg }]}>{topic.title}</Text>
            <View style={styles.metaRow}>
              <Icon name="clock" size={15} color={heroFg} strokeWidth={2.2} />
              <Text style={[styles.meta, { color: heroFg }]}>{formatDuration(topic.estimatedDuration)}</Text>
            </View>
          </View>
        </View>

        {/* White content sheet lifts over the header via its rounded top corners. */}
        <View style={[styles.sheet, { backgroundColor: card }]}>
          {topic.videoUrl ? (
            <PressableScale
              onPress={() => Linking.openURL(topic.videoUrl!)}
              scaleTo={0.98}
              accessibilityRole="button"
              accessibilityLabel="Watch the video lesson"
              style={[styles.videoRow, { backgroundColor: surface }]}>
              <PlayButton
                size={44}
                ring={accent.solid}
                onPress={() => Linking.openURL(topic.videoUrl!)}
                accessibilityLabel="Play video"
              />
              <View style={styles.videoText}>
                <ThemedText type="defaultSemiBold">Watch the lesson</ThemedText>
                <ThemedText type="small" style={styles.videoHint}>
                  Video walkthrough for this topic
                </ThemedText>
              </View>
              <Icon name="chevron-right" size={20} color={iconColor} />
            </PressableScale>
          ) : null}

          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Overview
          </ThemedText>
          {/* Explanation supports Markdown + LaTeX, rendered in an inline WebView. */}
          <RichContent content={topic.explanation} style={styles.explanation} />

          {topic.images.length > 0 ? (
            <View style={styles.imagesSection}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Illustrations
              </ThemedText>
              {topic.images.map((image) => (
                <View key={image.id} style={styles.imageWrap}>
                  <ExpoImage
                    source={{ uri: resolveUrl(image.imageUrl) }}
                    style={[styles.image, { backgroundColor: surface }]}
                    contentFit="cover"
                    transition={200}
                    accessibilityLabel={image.caption ?? 'Topic image'}
                  />
                  {image.caption ? <ThemedText style={styles.caption}>{image.caption}</ThemedText> : null}
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  hero: {
    paddingHorizontal: Spacing.lg,
    // Extra bottom padding so the header colour extends behind the full sweep of
    // the sheet's rounded corners (which overlap upward by Spacing.xxl below).
    paddingBottom: Spacing.xxl + Spacing.lg,
    gap: Spacing.xl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroText: {
    gap: Spacing.sm,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: FontSizes.title,
    lineHeight: 40,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  meta: {
    fontFamily: Fonts.medium,
    fontSize: FontSizes.small,
  },
  sheet: {
    // Overlap the header by more than the corner radius (Radius.xxl = 28) so the
    // rounded corners always sit on the header colour, never cutting to white.
    marginTop: -Spacing.xxl,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    padding: Spacing.xl,
    minHeight: 400,
    gap: Spacing.sm,
  },
  videoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
  },
  videoText: {
    flex: 1,
    gap: 2,
  },
  videoHint: {
    opacity: 0.7,
  },
  sectionTitle: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  explanation: {
    // Nudge the rendered content up so it hugs the "Overview" heading; the
    // WebView carries its own top margin via the HTML body reset.
    marginTop: Spacing.xs,
  },
  imagesSection: {
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  imageWrap: {
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  image: {
    width: '100%',
    height: 220,
    borderRadius: Radius.lg,
  },
  caption: {
    opacity: 0.7,
    fontSize: FontSizes.small,
    textAlign: 'center',
  },
});
