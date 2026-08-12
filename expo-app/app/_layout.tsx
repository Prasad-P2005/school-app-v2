import {
  Poppins_400Regular,
  Poppins_400Regular_Italic,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from '@expo-google-fonts/poppins';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import 'react-native-reanimated';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppSplash } from '@/components/ui/app-splash';
import { SPLASH_MARK_DURATION_MS } from '@/components/ui/splash-mark';
import { Button } from '@/components/ui/button';
import { Colors, Fonts, Spacing } from '@/constants/theme';
import { authClient } from '@/lib/auth';
import { getPendingOAuthSignup } from '@/lib/pending-oauth-signup';
import { getPendingPassword } from '@/lib/pending-password';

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
    Poppins_400Regular_Italic,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const fontsReady = fontsLoaded || !!fontError;

  // Once the native splash hands off (fonts ready), hold the branded <AppSplash>
  // for the mark's full draw length so the self-drawing animation always plays to
  // completion. Gating on `isPending` alone cut it off when a warm session
  // resolved faster than the ~1.14s draw.
  const [markPlayed, setMarkPlayed] = useState(false);

  useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync().catch(() => {});
  }, [fontsReady]);

  useEffect(() => {
    if (!fontsReady) return;
    const timer = setTimeout(() => setMarkPlayed(true), SPLASH_MARK_DURATION_MS);
    return () => clearTimeout(timer);
  }, [fontsReady]);

  // Auth gate: toggles between the (auth) group and the authenticated app
  // based on the presence of a Better Auth session. Onboarding routing is
  // handled separately by the gate inside the (tabs) layout.
  useEffect(() => {
    if (isPending) return;
    const inAuthGroup = segments[0] === '(auth)';
    const onIntro = segments[0] === 'intro';
    const onPassword = segments[0] === 'password';

    if (!session && !inAuthGroup && !onIntro) {
      router.replace('/intro');
      return;
    }

    if (!session || onPassword) return;

    if (getPendingOAuthSignup() || getPendingPassword()) {
      router.replace({ pathname: '/password', params: { mode: 'set' } });
    } else if (inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [session, isPending, segments, router]);

  // Hold on the native (blue) splash until fonts are ready.
  if (!fontsReady) return null;

  // Then show the branded splash — same blue — until BOTH the mark has finished
  // drawing and the auth session has resolved, so the animation is never cut off.
  if (isPending || !markPlayed) return <AppSplash />;

  return (
    <KeyboardProvider>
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
        <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
        <Stack.Screen name="intro" options={{ headerShown: false }} />
        {/* Draws its own header and back control. */}
        <Stack.Screen name="subjects" options={{ headerShown: false }} />
        <Stack.Screen name="choose-standard" options={{ headerShown: false }} />
        {/* Both draw their own header and back control. */}
        <Stack.Screen name="subject/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="chapter/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="topic/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="test/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="practice/[id]" options={{ headerShown: false }} />
        {/* Both draw their own header and back control. */}
        <Stack.Screen name="edit-student" options={{ headerShown: false }} />
        <Stack.Screen name="edit-parent" options={{ headerShown: false }} />
        {/* Draws its own header and back control. */}
        <Stack.Screen name="password" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="dark" />
      </ThemeProvider>
    </KeyboardProvider>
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
