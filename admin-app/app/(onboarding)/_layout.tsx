import { Stack } from 'expo-router';

import { Colors, Fonts } from '@/constants/theme';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerTintColor: Colors.light.tint,
        headerTitleStyle: { fontFamily: Fonts.semibold },
        headerStyle: { backgroundColor: Colors.light.background },
        contentStyle: { backgroundColor: Colors.light.background },
      }}>
      {/* Every step draws its own hero / centred title and its own back
          control, so the nav header is suppressed throughout. */}
      <Stack.Screen name="student-details" options={{ headerShown: false }} />
      <Stack.Screen name="parent-details" options={{ headerShown: false }} />
      <Stack.Screen name="verify-otp" options={{ headerShown: false }} />
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
    </Stack>
  );
}
