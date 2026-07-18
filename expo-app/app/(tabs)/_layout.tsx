import { Tabs } from 'expo-router';

import { AppTabBar } from '@/components/ui/app-tab-bar';
import { Loading } from '@/components/ui/loading';
import { useOnboardingGate } from '@/hooks/use-onboarding-gate';

export default function TabLayout() {
  const { ready, complete } = useOnboardingGate();

  // Until onboarding resolves (or while redirecting into the wizard), hold a
  // loading state so content never flashes before verification.
  if (!ready || !complete) return <Loading label="Loading…" />;

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Learn' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
