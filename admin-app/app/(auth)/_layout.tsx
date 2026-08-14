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
      {/* Login draws its own centred header / hero — no nav header. */}
      <Stack.Screen name="login" options={{ headerShown: false }} />
      {/* Admin accounts are seeded/migrated only — no self-serve signup. The
          route is kept unlinked (no screen navigates to it) rather than hidden
          with `href`, which is a Tabs-only option and invalid on a Stack. */}
      <Stack.Screen name="signup" options={{ headerShown: false }} />
      {/*
        The reset screens are top-aligned, so they must NOT use `headerTransparent`:
        a transparent header overlays the content and the screen title renders under
        the back button. The header is already the page background with no shadow,
        so an opaque header is visually identical and lets content start below it.
      */}
      <Stack.Screen name="forgot-password" options={{ title: '', headerBackTitle: 'Back' }} />
      {/* Bleeds the OTP hero to the top edge and draws its own back control. */}
      <Stack.Screen name="verify-reset-code" options={{ headerShown: false }} />
      <Stack.Screen name="new-password" options={{ title: '', headerBackTitle: 'Back' }} />
    </Stack>
  );
}
