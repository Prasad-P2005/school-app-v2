import { Tabs } from 'expo-router';

import { AppTabBar } from '@/components/ui/app-tab-bar';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { useOnboardingGate } from '@/hooks/use-onboarding-gate';

export default function TabLayout() {
  const { ready, complete, error, retry } = useOnboardingGate();

  // A failed profile fetch (backend down, no network) must be reported. This
  // gate requires BOTH ready and complete, so without this branch an error left
  // the app on "Loading…" forever rather than offering a way out.
  if (error) return <ErrorView message={error} onRetry={retry} />;

  // Until onboarding resolves (or while redirecting into the wizard), hold a
  // loading state so content never flashes before verification.
  if (!ready || !complete) return <Loading label="Loading…" />;

  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Learn' }} />
      <Tabs.Screen name="analytics" options={{ title: 'Analytics' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
