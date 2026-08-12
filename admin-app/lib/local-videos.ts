/**
 * Topic videos that ship inside the app bundle.
 *
 * A topic's `videoUrl` is either an ordinary URL or `local:<key>`, where the key
 * names an entry below. Bundled clips play offline and cost nothing to host,
 * which is the right trade for the handful of short lesson videos we ship; long
 * or frequently-changed videos should stay remote so they don't bloat the
 * download. Same idea as `subject-visuals.ts`: the mapping lives in the app
 * because the API only carries a string.
 */
const LOCAL_VIDEOS: Record<string, number> = {
  'my-first-day': require('@/assets/videos/my-first-day.mp4'),
};

const LOCAL_PREFIX = 'local:';

export type TopicVideo =
  /** A `require()`d asset in the bundle. */
  | { kind: 'local'; source: number }
  /** A remote URL, played over the network. */
  | { kind: 'remote'; source: string };

/**
 * Resolve a topic's `videoUrl` to something playable, or `null` when there is no
 * video — including the case of a `local:` key with no matching asset, so a
 * content typo hides the tab instead of showing a player that never loads.
 */
export function resolveTopicVideo(videoUrl: string | null | undefined): TopicVideo | null {
  const value = videoUrl?.trim();
  if (!value) return null;

  if (value.startsWith(LOCAL_PREFIX)) {
    const asset = LOCAL_VIDEOS[value.slice(LOCAL_PREFIX.length)];
    return asset ? { kind: 'local', source: asset } : null;
  }

  return { kind: 'remote', source: value };
}
