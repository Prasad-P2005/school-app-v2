import { expoClient } from '@better-auth/expo/client';
import { emailOTPClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import * as SecureStore from 'expo-secure-store';

import { API_BASE_URL } from './config';

const BEARER_KEY = 'studentapp.bearer_token';

const webStorage = typeof globalThis.localStorage === 'undefined' ? null : globalThis.localStorage;

const authStorage = {
  getItem(key: string): string | null {
    try {
      if (webStorage) return webStorage.getItem(key);
      return SecureStore.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      if (webStorage) {
        webStorage.setItem(key, value);
        return;
      }
      SecureStore.setItem(key, value);
    } catch {
      // Persistence is best-effort; auth requests can still complete in memory.
    }
  },
  async deleteItem(key: string): Promise<void> {
    try {
      if (webStorage) {
        webStorage.removeItem(key);
        return;
      }
      await SecureStore.deleteItemAsync(key);
    } catch {
      // Ignore storage cleanup failures during sign-out.
    }
  },
};

/**
 * Better Auth client for the student app.
 *
 * The Expo plugin persists Better Auth cookies in platform storage. Native uses
 * expo-secure-store; web uses localStorage because expo-secure-store has no web
 * implementation. For calls to our own /api/student/* endpoints we additionally
 * capture the session token as a Bearer token so it can be attached to fetch.
 */
export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  plugins: [
    expoClient({
      scheme: 'studentapp',
      storagePrefix: 'studentapp',
      storage: authStorage,
    }),
    emailOTPClient(),
  ],
  fetchOptions: {
    onSuccess: async (ctx) => {
      const token = ctx.response.headers.get('set-auth-token');
      if (token) {
        bearerTokenCache = token;
        authStorage.setItem(BEARER_KEY, token);
      }
    },
  },
});

let bearerTokenCache: string | null = null;

export async function getBearerToken(): Promise<string | null> {
  if (bearerTokenCache) return bearerTokenCache;

  const stored = authStorage.getItem(BEARER_KEY);
  if (stored) {
    bearerTokenCache = stored;
    return stored;
  }

  try {
    const { data } = await authClient.getSession();
    const token = data?.session?.token;
    if (token) {
      bearerTokenCache = token;
      authStorage.setItem(BEARER_KEY, token);
      return token;
    }
  } catch {
    // No active session; callers will receive a null token and the server
    // will reject protected requests with 401.
  }

  return null;
}

export async function clearBearerToken(): Promise<void> {
  bearerTokenCache = null;
  await authStorage.deleteItem(BEARER_KEY);
}

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  emailVerified: boolean;
};
