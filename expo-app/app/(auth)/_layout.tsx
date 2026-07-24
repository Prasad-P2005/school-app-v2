import { Stack } from 'expo-router';

import { Colors, Fonts } from '@/constants/theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerTintColor: Colors.light.tint,
        headerTitleStyle: { fontFamily: Fonts.semibold },
        headerStyle: { backgroundColor: Colors.light.background },
        contentStyle: { backgroundColor: Colors.light.background },
      }}>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="signup" options={{ title: '', headerTransparent: true, headerBackTitle: 'Back' }} />
      {/*
        The reset screens are top-aligned, so they must NOT use `headerTransparent`:
        a transparent header overlays the content and the screen title renders under
        the back button. `signup` can afford transparency because it centres its
        content vertically. The header is already the page background with no shadow,
        so an opaque header is visually identical and lets content start below it.
      */}
      <Stack.Screen name="forgot-password" options={{ title: '', headerBackTitle: 'Back' }} />
      <Stack.Screen name="verify-reset-code" options={{ title: '', headerBackTitle: 'Back' }} />
      <Stack.Screen name="new-password" options={{ title: '', headerBackTitle: 'Back' }} />
    </Stack>
  );
}
