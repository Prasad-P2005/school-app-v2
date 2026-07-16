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
    </Stack>
  );
}
