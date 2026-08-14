import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/ui/avatar';
import { BrandHeader } from '@/components/ui/brand-header';
import { ClassPicker } from '@/components/ui/class-picker';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { SearchBar } from '@/components/ui/search-bar';
import { Select } from '@/components/ui/select';
import { Fonts, FontSizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useClassRoster } from '@/lib/class-roster';
import type { AdminStudent } from '@/lib/types';

type SortKey = 'name' | 'rollNumber' | 'section' | 'standardOrder';
type SortDirection = 'asc' | 'desc';

const SORT_OPTIONS: { label: string; value: string }[] = [
  { label: 'Name A–Z', value: 'name:asc' },
  { label: 'Name Z–A', value: 'name:desc' },
  { label: 'Roll No (low–high)', value: 'rollNumber:asc' },
  { label: 'Roll No (high–low)', value: 'rollNumber:desc' },
  { label: 'Division A–Z', value: 'section:asc' },
  { label: 'Division Z–A', value: 'section:desc' },
  { label: 'Class (asc)', value: 'standardOrder:asc' },
  { label: 'Class (desc)', value: 'standardOrder:desc' },
];

function sortValue(student: AdminStudent, key: SortKey): string | number | null {
  switch (key) {
    case 'name':
      return (student.fullName ?? student.name ?? '').toLowerCase();
    case 'rollNumber':
      return student.rollNumber?.trim() || null;
    case 'section':
      return student.section?.trim() || null;
    case 'standardOrder':
      return student.standardOrder;
  }
}

function matchesSearch(student: AdminStudent, query: string): boolean {
  const needle = query.toLowerCase();
  const haystack = [
    student.name,
    student.fullName,
    student.email,
    student.rollNumber,
    student.section,
    student.schoolName,
    student.standardName,
    student.parent?.name,
    student.parent?.email,
    student.parent?.mobile,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(needle);
}

function metaLine(student: AdminStudent): string {
  const parts: string[] = [];
  if (student.rollNumber) parts.push(`Roll ${student.rollNumber}`);
  if (student.section) parts.push(`Div ${student.section}`);
  if (student.standardName) parts.push(student.standardName);
  return parts.join(' · ');
}

export default function StudentsScreen() {
  const {
    standards,
    students,
    loading,
    error,
    refetch,
    selectedStandardId,
    setSelectedStandardId,
  } = useClassRoster();

  const [query, setQuery] = useState('');
  const [sortValueText, setSortValueText] = useState('name:asc');

  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');
  const border = useThemeColor({}, 'border');

  const filtered = useMemo(() => {
    const [sortKey, sortDirection] = sortValueText.split(':') as [SortKey, SortDirection];

    return students
      .filter((student) => !selectedStandardId || student.standardId === selectedStandardId)
      .filter((student) => !query.trim() || matchesSearch(student, query))
      .sort((a, b) => {
        const aValue = sortValue(a, sortKey);
        const bValue = sortValue(b, sortKey);

        if (aValue === null && bValue === null) return 0;
        if (aValue === null) return 1;
        if (bValue === null) return -1;

        let result: number;
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          result = aValue - bValue;
        } else {
          result = String(aValue).localeCompare(String(bValue));
        }

        return sortDirection === 'asc' ? result : -result;
      });
  }, [students, query, selectedStandardId, sortValueText]);

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <BrandHeader
        title="Students"
        subtitle="All students across the school"
        trailing={
          <ClassPicker
            standards={standards}
            value={selectedStandardId}
            onChange={setSelectedStandardId}
          />
        }
      />

      <View style={styles.body}>
        {loading ? (
          <Loading label="Loading students…" />
        ) : error ? (
          <ErrorView message={error} onRetry={() => refetch()} />
        ) : (
          <>
            <SearchBar value={query} onChangeText={setQuery} placeholder="Search students" />
            <Select
              label="Sort by"
              sheetTitle="Sort students"
              value={sortValueText}
              onChange={setSortValueText}
              options={SORT_OPTIONS}
            />

            <Panel
              flush
              title="Students"
              subtitle={`${filtered.length} of ${students.length}`}>
              {filtered.length === 0 ? (
                <EmptyState
                  icon="user"
                  title="No students found"
                  hint="Try another class or clear your search."
                />
              ) : (
                filtered.map((student, index) => (
                  <View
                    key={student.id}
                    style={[
                      styles.row,
                      index > 0 ? styles.rowDivider : null,
                      { borderColor: border },
                    ]}>
                    <Avatar name={student.fullName ?? student.name} uri={student.image} size={44} />
                    <View style={styles.rowBody}>
                      <Text style={[styles.name, { color: text }]} numberOfLines={1}>
                        {student.fullName ?? student.name}
                      </Text>
                      <Text style={[styles.meta, { color: muted }]} numberOfLines={1}>
                        {metaLine(student)}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </Panel>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: Spacing.xxl },
  body: { padding: Spacing.screen, gap: Spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  rowDivider: { borderTopWidth: 1 },
  rowBody: { flex: 1 },
  name: { fontFamily: Fonts.semibold, fontSize: FontSizes.body },
  meta: { fontFamily: Fonts.regular, fontSize: FontSizes.small, marginTop: 2 },
});
