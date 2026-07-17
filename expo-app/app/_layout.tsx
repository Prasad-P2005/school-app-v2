import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from '@expo-google-fonts/poppins';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppSplash } from '@/components/ui/app-splash';
import { Button } from '@/components/ui/button';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { authClient } from '@/lib/auth';

export const unstable_settings = {
  anchor: '(tabs)',
};

// Keep the native splash visible until the Poppins fonts have loaded so text
// never flashes in a fallback system font. Fade it out (rather than cut) so the
// hand-off to the matching blue <AppSplash> is seamless.
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ fade: true, duration: 250 });

/**
 * Root error boundary. Expo Router wraps the whole route tree with this when
 * exported from the root layout, so a render-time exception shows a recovery
 * screen instead of a blank white screen in production.
 */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <ThemedView style={styles.errorContainer}>
      <ThemedText type="subtitle">Something went wrong</ThemedText>
      <ThemedText style={styles.errorMessage}>{error.message}</ThemedText>
      <Button title="Try again" variant="secondary" icon="refresh" onPress={retry} />
    </ThemedView>
  );
}

export default function RootLayout() {
  // App is locked to light mode (see hooks/use-color-scheme).
  const palette = Colors.light;
  const { data: session, isPending } = authClient.useSession();
  const segments = useSegments();
  const router = useRouter();

  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const fontsReady = fontsLoaded || !!fontError;

  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync().catch(() => {});
  }, [fontsReady]);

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

  // Hold on the native (blue) splash until fonts are ready.
  if (!fontsReady) return null;

  // Then show the branded splash — same blue — while the auth session resolves.
  if (isPending) return <AppSplash />;

  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: palette.text,
          headerTitleStyle: { fontFamily: Fonts.semibold },
          headerStyle: { backgroundColor: palette.background },
          contentStyle: { backgroundColor: palette.background },
        }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="choose-standard" options={{ title: 'Choose Standard', headerBackTitle: 'Back' }} />
        <Stack.Screen name="subject/[id]" options={{ title: 'Chapters' }} />
        <Stack.Screen name="chapter/[id]" options={{ title: 'Chapter' }} />
        <Stack.Screen name="topic/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="test/[id]" options={{ title: 'Test' }} />
        <Stack.Screen name="practice/[id]" options={{ title: 'Practice' }} />
      </Stack>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    padding: Spacing.xl,
  },
  errorMessage: {
    textAlign: 'center',
    opacity: 0.7,
  },
});
