import { useVideoPlayer, VideoView } from 'expo-video';
import { StyleSheet } from 'react-native';

import { Radius } from '@/constants/theme';
import type { TopicVideo } from '@/lib/local-videos';

interface TopicVideoPlayerProps {
  video: TopicVideo;
  background: string;
}

/**
 * Plays a topic's clip inline with the platform's own controls.
 *
 * Its own component so `useVideoPlayer` runs only when there is something to
 * play — creating a player for every topic would be wasteful, and the hook
 * cannot live above a screen's early loading returns.
 */
export function TopicVideoPlayer({ video, background }: TopicVideoPlayerProps) {
  const player = useVideoPlayer(video.source, (instance) => {
    instance.loop = false;
  });

  return (
    <VideoView
      player={player}
      style={[styles.player, { backgroundColor: background }]}
      contentFit="contain"
      nativeControls
      allowsFullscreen
      allowsPictureInPicture={false}
    />
  );
}

const styles = StyleSheet.create({
  player: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
