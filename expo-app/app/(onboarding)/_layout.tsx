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
      <Stack.Screen name="student-details" options={{ title: 'Student details' }} />
      <Stack.Screen name="parent-details" options={{ title: 'Parent details' }} />
      <Stack.Screen name="verify-otp" options={{ title: 'Verify account' }} />
    </Stack>
  );
}
