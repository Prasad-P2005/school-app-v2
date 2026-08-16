import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

import { api, ApiError } from '@/lib/api';
import { loadDraft, resolveStartStep, STEP_ROUTES } from '@/lib/onboarding-draft';

interface OnboardingGate {
  ready: boolean;
  complete: boolean;
  /** Non-null when the profile fetch failed and the caller should show an error. */
  error: string | null;
  /** Re-runs the gate. Wire this to the error view's retry. */
  retry: () => void;
}

/**
 * Runs when the tabs mount: fetches the profile, and if onboarding is not
 * complete, redirects into the (onboarding) group at the resolved step.
 *
 * Reports `error` as well as `{ ready, complete }`, because the caller gates on
 * BOTH ready and complete — so a failed fetch that only flipped `ready` still
 * left the tabs on an infinite "Loading…" (exactly what an unreachable backend
 * used to do). A failure has to be reportable, not merely "no longer pending".
 */
export function useOnboardingGate(): OnboardingGate {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setReady(false);
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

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
        // An admin is only ever incomplete for one reason: no standard. The
        // backend skips the parent and OTP steps for them (a staff account has
        // no parent to verify), so the wizard would ask for a child's details
        // and then strand them on an OTP screen that can never send a code.
        if (me.isAdmin) {
          router.replace('/choose-standard');
          setReady(true);
          return;
        }
        // A verified student who is only missing a standard — the admin removed
        // the one they had, or content was reseeded — needs the standard
        // picker, NOT the sign-up wizard. The wizard would walk them through
        // parent details into the OTP screen, where the backend refuses to send
        // a code to an already-verified parent: a dead end with no way out.
        if (me.parent?.verified && !me.standardId) {
          router.replace('/choose-standard');
          setReady(true);
          return;
        }
        const step = resolveStartStep(me, loadDraft());
        router.replace(STEP_ROUTES[step] as never);
        setReady(true);
      } catch (err) {
        // Unmounted mid-flight: not a failure, and setting state here would
        // clobber the run that replaces this one. Matched on `name`, not on
        // `instanceof DOMException` — React Native's abort is a plain Error, so
        // the DOMException check silently misses it (see the same test in api.ts).
        if (err instanceof Error && err.name === 'AbortError') return;
        // 401 is handled inside api (clears the session → root gate → login), so
        // an error view here would flash over a redirect that is already running.
        if (err instanceof ApiError && err.isAuthExpired) {
          setReady(true);
          return;
        }
        setError(err instanceof Error ? err.message : 'Could not load your profile.');
        setReady(true);
      }
    })();
    return () => controller.abort();
  }, [router, attempt]);

  return { ready, complete, error, retry };
}
