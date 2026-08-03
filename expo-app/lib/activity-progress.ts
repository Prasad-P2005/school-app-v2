import * as SecureStore from 'expo-secure-store';

/**
 * Which activities a student has ticked off, stored on the device.
 *
 * Deliberately local: a tick is a private "where was I" marker, not an
 * assessment, so it needs no table, no endpoint and no network round trip on
 * every tap, and it keeps working on a bus with no signal. The cost is that
 * ticks don't follow a student to a second device — move this to the API if
 * teachers ever need to see it.
 *
 * One key per topic (a handful of ids, a few hundred bytes) rather than one
 * blob for everything: SecureStore warns past 2 KB per value on Android, and a
 * single key would grow without bound as the student works through the book.
 */
const PREFIX = 'studentapp.activities.';
const webStorage = typeof globalThis.localStorage === 'undefined' ? null : globalThis.localStorage;

const keyFor = (topicId: string): string => `${PREFIX}${topicId}`;

/** Ids of the activities ticked on this topic. Empty when nothing is stored. */
export function loadDoneActivities(topicId: string): Set<string> {
  try {
    const key = keyFor(topicId);
    const raw = webStorage ? webStorage.getItem(key) : SecureStore.getItem(key);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((id): id is string => typeof id === 'string')) : new Set();
  } catch {
    // Unreadable or corrupt storage just means "nothing ticked yet".
    return new Set();
  }
}

export function saveDoneActivities(topicId: string, done: Set<string>): void {
  try {
    const key = keyFor(topicId);
    if (done.size === 0) {
      if (webStorage) webStorage.removeItem(key);
      else void SecureStore.deleteItemAsync(key);
      return;
    }
    const value = JSON.stringify([...done]);
    if (webStorage) webStorage.setItem(key, value);
    else SecureStore.setItem(key, value);
  } catch {
    // Best-effort: the checklist still works from state for this session.
  }
}
