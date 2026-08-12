import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Base URL of the backend API.
 *
 * Resolution order:
 * - app.json extra.apiUrl, when set
 * - web: EXPO_PUBLIC_WEB_API_URL, then EXPO_PUBLIC_API_URL
 * - native: EXPO_PUBLIC_NATIVE_API_URL, then EXPO_PUBLIC_API_URL
 * - native dev fallback: derive http://<expo-host>:4000 from Expo's host URI
 *
 * This lets web use localhost while Android/iOS devices use a LAN-reachable
 * backend URL. If the native or shared URL is localhost, the dev fallback
 * replaces it because a device/emulator cannot reach the host machine through
 * its own localhost.
 */
const extra = Constants.expoConfig?.extra as
  | { apiUrl?: string; webApiUrl?: string; nativeApiUrl?: string }
  | undefined;

function normalizeApiUrl(value: string): string {
  return value.replace(/\/api\/auth\/?$/, '').replace(/\/$/, '');
}

function isLocalhostUrl(value: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(value);
}

function getExpoHostApiUrl(): string | undefined {
  const constants = Constants as typeof Constants & {
    expoGoConfig?: { debuggerHost?: string };
    manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } };
  };

  const hostUri =
    Constants.expoConfig?.hostUri ??
    constants.expoGoConfig?.debuggerHost ??
    constants.manifest2?.extra?.expoGo?.debuggerHost;

  const host = hostUri?.split(':')[0];
  return host ? 'http://' + host + ':4000' : undefined;
}

function resolveApiUrl(): string {
  if (extra?.apiUrl) return extra.apiUrl;

  if (Platform.OS === 'web') {
    return extra?.webApiUrl ?? process.env.EXPO_PUBLIC_WEB_API_URL ?? process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';
  }

  // Prefer an explicit native (then shared) URL, but a localhost value can't be
  // reached from a physical device or emulator — there localhost is the device
  // itself, not the dev machine — so skip it and derive a LAN-reachable URL from
  // Expo's Metro host instead. This is why a committed EXPO_PUBLIC_NATIVE_API_URL
  // of localhost still works on-device in Expo Go.
  const nativeUrl = extra?.nativeApiUrl ?? process.env.EXPO_PUBLIC_NATIVE_API_URL;
  if (nativeUrl && !isLocalhostUrl(nativeUrl)) return nativeUrl;

  const sharedUrl = process.env.EXPO_PUBLIC_API_URL;
  if (sharedUrl && !isLocalhostUrl(sharedUrl)) return sharedUrl;

  return getExpoHostApiUrl() ?? (Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000');
}

export const API_BASE_URL: string = normalizeApiUrl(resolveApiUrl());
