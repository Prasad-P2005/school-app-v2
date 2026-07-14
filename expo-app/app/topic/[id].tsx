import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { Image as ExpoImage } from 'expo-image';

import { Card } from '@/components/ui/card';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { Button } from '@/components/ui/button';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, ApiError } from '@/lib/api';
import { API_BASE_URL } from '@/lib/config';
import type { TopicDetail } from '@/lib/types';

export default function TopicDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const icon = useThemeColor({}, 'icon');
  const tint = useThemeColor({}, 'tint');

  const [topic, setTopic] = useState<TopicDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      setTopic(await api.getTopicDetail(id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load topic.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <Loading label="Loading topic…" />;
  if (error || !topic) return <ErrorView message={error ?? 'Topic unavailable.'} onRetry={load} />;

  // Resolve uploaded image URLs against the backend base URL.
  const resolveUrl = (url: string) => (url.startsWith('http') ? url : `${API_BASE_URL}${url}`);

  return (
    <Screen>
      <View style={styles.header}>
        <ThemedText type="title">{topic.title}</ThemedText>
        <View style={styles.metaRow}>
          <IconSymbol size={14} name="clock.fill" color={icon} />
          <ThemedText style={styles.meta}>{formatDuration(topic.estimatedDuration)}</ThemedText>
        </View>
      </View>

      {topic.videoUrl ? (
        <Card>
          <View style={styles.videoHeader}>
            <IconSymbol size={20} name="play.circle.fill" color={tint} />
            <ThemedText type="defaultSemiBold">Video</ThemedText>
          </View>
          <ThemedText style={styles.videoUrl} numberOfLines={1}>
            {topic.videoUrl}
          </ThemedText>
          <Button title="Open video" variant="secondary" onPress={() => Linking.openURL(topic.videoUrl!)} style={styles.videoBtn} />
        </Card>
      ) : null}

      <ThemedText style={styles.explanation}>{topic.explanation}</ThemedText>

      {topic.images.length > 0 ? (
        <View style={styles.imagesSection}>
          <ThemedText type="subtitle">Images</ThemedText>
          {topic.images.map((image) => (
            <View key={image.id} style={styles.imageWrap}>
              <ExpoImage
                source={{ uri: resolveUrl(image.imageUrl) }}
                style={styles.image}
                contentFit="contain"
              />
              {image.caption ? <ThemedText style={styles.caption}>{image.caption}</ThemedText> : null}
            </View>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

const styles = StyleSheet.create({
  header: { marginBottom: 16, gap: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { opacity: 0.6, fontSize: 13 },
  videoHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  videoUrl: { opacity: 0.6, fontSize: 12, marginBottom: 8 },
  videoBtn: { width: 160 },
  explanation: { fontSize: 16, lineHeight: 24, marginBottom: 16 },
  imagesSection: { gap: 8, marginTop: 8 },
  imageWrap: { gap: 6, marginBottom: 12 },
  image: { width: '100%', height: 220, borderRadius: 12, backgroundColor: '#0001' },
  caption: { opacity: 0.7, fontSize: 13, textAlign: 'center' },
});
