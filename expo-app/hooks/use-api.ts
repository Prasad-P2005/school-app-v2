import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError } from '@/lib/api';

/** A fetcher receives an AbortSignal and returns the requested data. */
export type Fetcher<T> = (signal: AbortSignal) => Promise<T>;

export interface UseApiOptions {
  /**
   * When false, the hook does not fetch and stays idle (loading=false). Use for
   * `[id]` screens where the param may be missing on the first render.
   */
  enabled?: boolean;
  /** Number of automatic retries on failure (network/5xx). Default 1. */
  retries?: number;
  /** Delay between retries in ms. Default 600. */
  retryDelay?: number;
}

export interface UseApiResult<T> {
  data: T | null;
  loading: boolean;
  /** Human-readable error message, or null. */
  error: string | null;
  /** True when the failure was an expired/invalid session (HTTP 401). */
  authExpired: boolean;
  /** True while a pull-to-refresh (re-fetch of already-loaded data) is running. */
  refreshing: boolean;
  /** Re-run the fetch. Pass `true` to flag it as a pull-to-refresh. */
  refetch: (isRefresh?: boolean) => void;
  /** Imperatively replace the current data (e.g. after a mutation). */
  setData: (updater: T | ((prev: T | null) => T)) => void;
}

function isAbort(err: unknown): boolean {
  return err instanceof Error && err.name === 'AbortError';
}

function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message;
  return fallback;
}

/**
 * Small data-fetching hook: cancels in-flight requests on unmount / when the
 * fetcher changes, ignores stale results, supports refetch + pull-to-refresh
 * and simple retry. Intentionally lightweight — no external query library.
 *
 * Pass a stable `fetcher` (wrap it in `useCallback`) so it only re-runs when its
 * inputs (e.g. an id) actually change.
 */
export function useApi<T>(fetcher: Fetcher<T>, options: UseApiOptions = {}): UseApiResult<T> {
  const { enabled = true, retries = 1, retryDelay = 600 } = options;

  const [data, setDataState] = useState<T | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const [authExpired, setAuthExpired] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const mountedRef = useRef(true);
  const abortRef = useRef<AbortController | null>(null);
  // Increments on every run so late-resolving stale runs can be ignored.
  const runIdRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const run = useCallback(
    async (isRefresh: boolean) => {
      if (!enabled) {
        setLoading(false);
        return;
      }

      // Cancel any previous in-flight request and supersede its result.
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const runId = ++runIdRef.current;

      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);
      setAuthExpired(false);

      // One initial attempt plus `retries` retries for network/5xx failures.
      for (let attempt = 0; attempt <= retries; attempt += 1) {
        try {
          const result = await fetcher(controller.signal);
          if (!mountedRef.current || runId !== runIdRef.current) return;
          setDataState(result);
          setLoading(false);
          setRefreshing(false);
          return;
        } catch (err) {
          if (isAbort(err) || controller.signal.aborted) return;
          if (!mountedRef.current || runId !== runIdRef.current) return;

          const status = err instanceof ApiError ? err.status : 0;
          const retryable = status === 0 || status >= 500;
          if (retryable && attempt < retries) {
            await new Promise((resolve) => setTimeout(resolve, retryDelay));
            if (!mountedRef.current || runId !== runIdRef.current) return;
            continue;
          }

          setAuthExpired(err instanceof ApiError && err.isAuthExpired);
          setError(messageFor(err, 'Something went wrong. Please try again.'));
          setLoading(false);
          setRefreshing(false);
          return;
        }
      }
    },
    [enabled, fetcher, retries, retryDelay],
  );

  useEffect(() => {
    if (enabled) run(false);
    else setLoading(false);
  }, [enabled, run]);

  const refetch = useCallback((isRefresh = false) => void run(isRefresh), [run]);

  const setData = useCallback((updater: T | ((prev: T | null) => T)) => {
    setDataState((prev) => (typeof updater === 'function' ? (updater as (p: T | null) => T)(prev) : updater));
  }, []);

  return { data, loading, error, authExpired, refreshing, refetch, setData };
}
