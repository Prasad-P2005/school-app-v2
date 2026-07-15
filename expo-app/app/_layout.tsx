import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { Loading } from '@/components/ui/loading';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { authClient } from '@/lib/auth';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { data: session, isPending } = authClient.useSession();
  const segments = useSegments();
  const router = useRouter();

  // Auth gate: redirect between the (auth) group and the authenticated app
  // based on the presence of a Better Auth session. The `choose-standard`
  // onboarding route is intentionally left accessible while signed in.
  useEffect(() => {
    if (isPending) return;
    const inAuthGroup = segments[0] === '(auth)';
    if (!session && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (session && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [session, isPending, segments, router]);

  if (isPending) {
    return (
      <ThemedView style={{ flex: 1 }}>
        <Loading label="Starting up…" />
      </ThemedView>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="choose-standard" options={{ title: 'Choose Standard', headerBackTitle: 'Back' }} />
        <Stack.Screen name="standard/[id]" options={{ title: 'Subjects' }} />
        <Stack.Screen name="subject/[id]" options={{ title: 'Chapters' }} />
        <Stack.Screen name="chapter/[id]" options={{ title: 'Chapter' }} />
        <Stack.Screen name="topic/[id]" options={{ title: 'Topic' }} />
        <Stack.Screen name="test/[id]" options={{ title: 'Test' }} />
        <Stack.Screen name="practice/[id]" options={{ title: 'Practice' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

