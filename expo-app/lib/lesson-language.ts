import { useCallback, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

/** The two languages the lesson content is authored in. */
export type LessonLanguage = 'en' | 'mr';

/**
 * Which language a lesson plays in, stored on the device.
 *
 * Only lesson screens read this. The interface itself stays in English: the
 * client asked for two languages for lesson CONTENT, and translating the whole
 * app is a different, much larger job.
 */
const KEY = 'edzy.lessonLanguage';
const webStorage = typeof globalThis.localStorage === 'undefined' ? null : globalThis.localStorage;

export function loadLessonLanguage(): LessonLanguage {
  try {
    const raw = webStorage ? webStorage.getItem(KEY) : SecureStore.getItem(KEY);
    return raw === 'mr' ? 'mr' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLessonLanguage(language: LessonLanguage): void {
  try {
    if (webStorage) webStorage.setItem(KEY, language);
    else SecureStore.setItem(KEY, language);
  } catch {
    // Best-effort: the toggle still works for this session.
  }
}

/** Reads the stored language once on mount and writes every change through. */
export function useLessonLanguage() {
  const [language, setLanguageState] = useState<LessonLanguage>(loadLessonLanguage);

  const setLanguage = useCallback((next: LessonLanguage) => {
    setLanguageState(next);
    saveLessonLanguage(next);
  }, []);

  return { language, setLanguage };
}
