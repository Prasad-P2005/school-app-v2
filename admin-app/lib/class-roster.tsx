import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { useApi } from '@/hooks/use-api';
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
 * Fetches the admin's class list and full student roster once and shares the
 * selected class between the Dashboard and Students tabs, so both stay in sync.
 */
export function ClassRosterProvider({ children }: { children: ReactNode }) {
  const [selectedStandardId, setSelectedStandardId] = useState<string | null>(null);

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

  const { data, loading, error, refreshing, refetch } = useApi<ClassRosterData>(fetcher);

  const value = useMemo<ClassRosterContextValue>(
    () => ({
      standards: data?.standards ?? [],
      students: data?.students ?? [],
      loading,
      error,
      refreshing,
      refetch,
      selectedStandardId,
      setSelectedStandardId,
    }),
    [data, loading, error, refreshing, refetch, selectedStandardId],
  );

  return <ClassRosterContext.Provider value={value}>{children}</ClassRosterContext.Provider>;
}

export function useClassRoster(): ClassRosterContextValue {
  const value = useContext(ClassRosterContext);
  if (!value) throw new Error('useClassRoster must be used within ClassRosterProvider');
  return value;
}
