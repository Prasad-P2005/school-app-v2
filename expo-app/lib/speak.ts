import * as Speech from 'expo-speech';

import type { LessonLanguage } from './lesson-language';

/**
 * Says a line of lesson text in the chosen language.
 *
 * Every lesson call site goes through here rather than calling `Speech.speak`
 * directly, so the voice-resolution rule and the future recorded-audio swap
 * live in one place.
 *
 * The Marathi fallback matters. Many Android devices ship no Marathi voice at
 * all. Marathi is written in Devanagari and a Hindi voice reads Devanagari
 * intelligibly, so `hi-IN` is a usable last resort — far better than silence.
 */
const VOICE_ORDER: Record<LessonLanguage, string[]> = {
  en: ['en-IN', 'en-US', 'en'],
  mr: ['mr-IN', 'mr', 'hi-IN'],
};

/** Slower than conversation. These are six-year-olds meeting a word for the first time. */
const RATE = 0.85;

/**
 * The seam for the client's recorded audio.
 *
 * Empty today, and deliberately so: a recorded phrase is better than any device
 * voice, but recordings do not exist yet and playing one would also need an
 * audio module this app does not install. When they arrive, map the phrase to a
 * bundled asset here and play it before falling through to the device voice.
 */
const RECORDINGS: Record<string, never> = {};

let voicesPromise: Promise<Speech.Voice[]> | null = null;

function loadVoices(): Promise<Speech.Voice[]> {
  // Read once per launch: the list does not change, and the call is not cheap.
  voicesPromise ??= Speech.getAvailableVoicesAsync().catch(() => []);
  return voicesPromise;
}

/** The best available BCP-47 tag for this language, or null if none matches. */
async function resolveVoice(language: LessonLanguage): Promise<string | null> {
  const wanted = VOICE_ORDER[language];
  const voices = await loadVoices();

  // Web and some older devices report no voices at all while still speaking.
  // Handing the platform the preferred tag is better than refusing to try.
  if (voices.length === 0) return wanted[0];

  for (const tag of wanted) {
    // `Voice.language` is a non-optional string in SDK 54. Android reports
    // `mr_IN`, iOS reports `mr-IN`, so normalise the separator before matching.
    const match = voices.some((voice) =>
      voice.language.toLowerCase().replace('_', '-').startsWith(tag.toLowerCase()),
    );
    if (match) return tag;
  }
  return null;
}

/** Told when the voice finishes, stops or fails, so a caller can show a state. */
interface SpeakHandlers {
  onDone?: () => void;
}

/**
 * `Speech.speak()` returns `void` — it resolves nothing and finishes through
 * callbacks. So this takes `onDone` rather than returning a promise that ends
 * with the sentence: awaiting the call would report "finished" the moment the
 * voice STARTED. `onDone` fires once for done, stopped and error alike, because
 * every one of those means the same thing to a caller: stop showing "speaking".
 */
export async function speak(
  text: string,
  language: LessonLanguage,
  handlers: SpeakHandlers = {},
): Promise<void> {
  const settle = () => handlers.onDone?.();

  const trimmed = text.trim();
  // `Object.hasOwn`, not `in` — `in` walks the prototype chain, so a phrase
  // that happens to equal "constructor" or "toString" would silently match
  // `Object.prototype` and mute itself.
  if (!trimmed || Object.hasOwn(RECORDINGS, trimmed)) {
    settle();
    return;
  }

  const voice = await resolveVoice(language);
  // No voice for this language on this device. Say nothing rather than read
  // Devanagari with an English voice, which produces noise, not words. The text
  // stays on the screen either way.
  if (!voice) {
    settle();
    return;
  }

  await Speech.stop();
  Speech.speak(trimmed.slice(0, Speech.maxSpeechInputLength), {
    language: voice,
    rate: RATE,
    onDone: settle,
    onStopped: settle,
    // Android and iOS only. On web a failure still reaches `onDone`.
    onError: settle,
  });
}

export function stopSpeaking(): void {
  void Speech.stop();
}
