import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useApi } from '@/hooks/use-api';
import { authClient } from '@/lib/auth';
import { api } from '@/lib/api';
import type { AdminStudent, Standard } from '@/lib/types';

interface ClassRosterData {
  standards: Standard[];
  students: AdminStudent[];
}

interface ClassRosterContextValue extends ClassRosterData {
  loading: boolean;
  error: string | null;
  refreshing: boolean;
  refetch: (isRefresh?: boolean) => void;
  selectedStandardId: string | null;
  setSelectedStandardId: (value: string | null) => void;
}

const ClassRosterContext = createContext<ClassRosterContextValue | null>(null);

/**
 * The admin's chosen class, kept on the device (never in the database) so it
 * survives app restarts and navigator remounts — an admin who works on Class 1
 * should not have to reselect it after every upload. Native uses
 * expo-secure-store; web uses localStorage (same split as `lib/auth.ts`).
 */
const SELECTED_STANDARD_KEY = 'edzy-admin.selected_standard';
const webStorage = typeof globalThis.localStorage === 'undefined' ? null : globalThis.localStorage;

function readSelectedStandardId(): string | null {
  try {
    return webStorage ? webStorage.getItem(SELECTED_STANDARD_KEY) : SecureStore.getItem(SELECTED_STANDARD_KEY);
  } catch {
    return null;
  }
}

function persistSelectedStandardId(id: string | null): void {
  try {
    if (webStorage) {
      if (id === null) webStorage.removeItem(SELECTED_STANDARD_KEY);
      else webStorage.setItem(SELECTED_STANDARD_KEY, id);
      return;
    }
    if (id === null) void SecureStore.deleteItemAsync(SELECTED_STANDARD_KEY);
    else SecureStore.setItem(SELECTED_STANDARD_KEY, id);
  } catch {
    // Best-effort; the picker still works from in-memory state this session.
  }
}

/**
 * Fetches the admin's class list and full student roster once and shares the
 * selected class between the Dashboard and Students tabs, so both stay in sync.
 */
export function ClassRosterProvider({ children }: { children: ReactNode }) {
  const [selectedStandardId, setSelectedStandardId] = useState<string | null>(readSelectedStandardId);
  // The provider sits in the ROOT layout (above the auth gate) so root-stack
  // screens like manage-classes can share the roster too — which means it must
  // not fetch until a session actually exists, or the login screen would
  // trigger an unauthenticated (401) roster request on every mount.
  const { data: session } = authClient.useSession();

  const fetcher = useCallback(
    (signal: AbortSignal) =>
      Promise.all([api.listAdminStandards({ signal }), api.listAdminStudents({ signal })]).then(
        ([standardsResult, studentsResult]) => ({
          standards: standardsResult.items,
          students: studentsResult.items,
        }),
      ),
    [],
  );

  const { data, loading, error, refreshing, refetch } = useApi<ClassRosterData>(fetcher, {
    enabled: !!session,
  });

  // A restored id can go stale — the class was deleted, or the device points at
  // a different backend. Drop it (back to "All classes") once the roster says so.
  useEffect(() => {
    if (!data) return;
    if (selectedStandardId && !data.standards.some((standard) => standard.id === selectedStandardId)) {
      setSelectedStandardId(null);
      persistSelectedStandardId(null);
    }
  }, [data, selectedStandardId]);

  /** Selects a class and persists it to device storage. */
  const selectStandard = useCallback((value: string | null) => {
    setSelectedStandardId(value);
    persistSelectedStandardId(value);
  }, []);

  const value = useMemo<ClassRosterContextValue>(
    () => ({
      standards: data?.standards ?? [],
      students: data?.students ?? [],
      loading,
      error,
      refreshing,
      refetch,
      selectedStandardId,
      setSelectedStandardId: selectStandard,
    }),
    [data, loading, error, refreshing, refetch, selectedStandardId, selectStandard],
  );

  return <ClassRosterContext.Provider value={value}>{children}</ClassRosterContext.Provider>;
}

export function useClassRoster(): ClassRosterContextValue {
  const value = useContext(ClassRosterContext);
  if (!value) throw new Error('useClassRoster must be used within ClassRosterProvider');
  return value;
}
