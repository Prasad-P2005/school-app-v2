import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

import { api } from '@/lib/api';
import { loadDraft, resolveStartStep, STEP_ROUTES } from '@/lib/onboarding-draft';

/**
 * Runs once when the tabs mount: fetches the profile, and if onboarding is not
 * complete, redirects into the (onboarding) group at the resolved step. Returns
 * `{ ready, complete }` so the caller can hold a loading state until resolved.
 */
export function useOnboardingGate(): { ready: boolean; complete: boolean } {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        const me = await api.getMe({ signal: controller.signal });
        if (me.onboarding.complete) {
          setComplete(true);
          setReady(true);
          return;
        }
        const step = resolveStartStep(me, loadDraft());
        router.replace(STEP_ROUTES[step] as never);
        setReady(true);
      } catch {
        // 401 is handled inside api (clears session → root gate → login).
        // Any other error: mark ready so we don't hang on a blank screen.
        setReady(true);
      }
    })();
    return () => controller.abort();
  }, [router]);

  return { ready, complete };
}
