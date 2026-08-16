import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Radius } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { markdownToSpeech } from '@/lib/markdown-text';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

interface SpeakButtonProps {
  /** Raw Markdown. The button strips it to speech itself. */
  text: string;
  /** Glyph colour, normally the chapter's accent. */
  accent: string;
  /** Names what is being read, e.g. "the chapter description". */
  describes?: string;
}

/**
 * Reads a piece of lesson text aloud.
 *
 * Most Class 1 children cannot yet read the interface, let alone a page of a
 * lesson, so this is how a child reaches the content without an adult. It uses
 * the device voice through `expo-speech`: no recording to author, no audio to
 * store, and it works offline.
 *
 * Play and stop only. `Speech.pause()` exists but is iOS and web only, and a
 * control that pauses on one platform and stops on another is worse than one
 * that stops everywhere.
 */
export function SpeakButton({ text, accent, describes = 'this' }: SpeakButtonProps) {
  const surface = useThemeColor({}, 'surface');
  const [speaking, setSpeaking] = useState(false);

  // `onDone` can land after the screen is gone. Setting state then warns and
  // leaks, so every callback checks this first.
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      Speech.stop();
    };
  }, []);

  // New text means a new page. Whatever is mid-sentence describes the page the
  // child just left, so cut it off rather than talk over the new one.
  useEffect(() => {
    Speech.stop();
    setSpeaking(false);
  }, [text]);

  const toggle = useCallback(() => {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
      return;
    }

    const spoken = markdownToSpeech(text);
    if (!spoken) return;

    const settle = () => {
      if (mounted.current) setSpeaking(false);
    };

    setSpeaking(true);
    Speech.speak(spoken.slice(0, Speech.maxSpeechInputLength), {
      language: 'en-IN',
      rate: 0.85,
      onDone: settle,
      onStopped: settle,
      // Android and iOS only. On web a failure simply leaves the button idle
      // after `onDone`, which is the same end state.
      onError: settle,
    });
  }, [speaking, text]);

  return (
    <PressableScale
      onPress={toggle}
      scaleTo={0.92}
      hitSlop={SPEAK_HIT_SLOP}
      accessibilityRole="button"
      accessibilityState={{ selected: speaking }}
      accessibilityLabel={speaking ? `Stop reading ${describes}` : `Read ${describes} aloud`}
      style={[styles.button, { backgroundColor: surface, borderColor: accent }]}>
      <Icon name={speaking ? 'stop' : 'volume'} size={26} color={accent} strokeWidth={2.4} />
    </PressableScale>
  );
}

/**
 * 56, not `MIN_TOUCH_TARGET` (44).
 *
 * 44 is the accessibility floor for an adult index finger. This is the one
 * control a child who cannot yet read depends on to reach the lesson at all, and
 * it is pressed over and over, so it gets a bigger target than the minimum
 * rather than exactly the minimum. The hit-slop takes the real target to 72.
 */
const SPEAK_SIZE = 56;
const SPEAK_HIT_SLOP = 8;

const styles = StyleSheet.create({
  button: {
    width: SPEAK_SIZE,
    height: SPEAK_SIZE,
    borderRadius: Radius.pill,
    // A ring in the accent, so it reads as a button rather than a flat grey
    // circle sitting beside two filled ones.
    borderWidth: 2,
    // Android does not clip a background to a radius without this.
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
