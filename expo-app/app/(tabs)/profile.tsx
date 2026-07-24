import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { Fonts, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api } from '@/lib/api';
import { authClient, clearBearerToken } from '@/lib/auth';
import { API_BASE_URL } from '@/lib/config';

export default function ProfileScreen() {
  const tint = useThemeColor({}, 'tint');
  const surface = useThemeColor({}, 'surface');

  const fetcher = useCallback((signal: AbortSignal) => api.getMe({ signal }), []);
  const { data: profile, loading, error, refreshing, refetch } = useApi(fetcher);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut();
    } catch {
      // Ignore — clearing the local token is enough to log out on the client.
    }
    await clearBearerToken();
    setSigningOut(false);
    // The root auth gate observes the cleared session and redirects to login.
  }

  if (loading) return <Loading label="Loading profile…" />;
  if (error || !profile) return <ErrorView message={error ?? 'Profile unavailable.'} onRetry={() => refetch()} />;

  return (
    <Screen edgeTop onRefresh={() => refetch(true)} refreshing={refreshing}>
      <View style={styles.header}>
        <Avatar name={profile.fullName ?? profile.name} uri={profile.image} size={92} online />
        <ThemedText type="title">{profile.fullName ?? profile.name}</ThemedText>
        <ThemedText style={styles.email}>{profile.email}</ThemedText>
        <Pressable
          onPress={() => router.push('/choose-standard')}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Change standard">
          <Badge label={profile.standardName ?? 'Set standard'} icon="school" color={tint} />
        </Pressable>
      </View>

      <Card>
        <Row label="Email verified" value={profile.emailVerified ? 'Yes' : 'No'} first />
        <Row label="Standard" value={profile.standardName ?? 'Not set'} divider={surface} />
        <Row label="Joined" value={new Date(profile.createdAt).toLocaleDateString()} divider={surface} />
        <Row label="User ID" value={profile.id} mono divider={surface} />
      </Card>

      <View style={styles.editButtons}>
        <Button
          title="Edit student details"
          variant="secondary"
          icon="user"
          onPress={() => router.push('/edit-student')}
        />
        <Button
          title="Edit parent details"
          variant="secondary"
          onPress={() => router.push('/edit-parent')}
        />
        <Button
          title="View intro"
          variant="secondary"
          icon="sparkles"
          onPress={() => router.push('/intro?replay=1')}
        />
        <Button
          title="View analytics"
          variant="secondary"
          icon="chart"
          onPress={() => router.push('/analytics')}
        />
      </View>

      <Button
        title="Sign out"
        variant="danger"
        icon="logout"
        loading={signingOut}
        onPress={handleSignOut}
        style={styles.signOut}
      />

      {__DEV__ ? (
        <ThemedText type="caption" style={styles.apiHint} numberOfLines={1}>
          Backend: {API_BASE_URL}
        </ThemedText>
      ) : null}

      <View style={styles.tabSpacer} />
    </Screen>
  );
}

function Row({
  label,
  value,
  mono,
  first,
  divider,
}: {
  label: string;
  value: string;
  mono?: boolean;
  first?: boolean;
  divider?: string;
}) {
  return (
    <View style={[styles.row, !first && divider ? { borderTopColor: divider, borderTopWidth: 1 } : null]}>
      <ThemedText style={styles.rowLabel}>{label}</ThemedText>
      <ThemedText style={[styles.rowValue, mono ? styles.mono : undefined]} numberOfLines={1}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xl,
    marginTop: Spacing.sm,
  },
  email: {
    opacity: 0.7,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  rowLabel: {
    opacity: 0.7,
  },
  rowValue: {
    flexShrink: 1,
    textAlign: 'right',
    fontFamily: Fonts.medium,
  },
  mono: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  editButtons: {
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  signOut: {
    marginTop: Spacing.md,
  },
  apiHint: {
    textAlign: 'center',
    opacity: 0.5,
    marginTop: Spacing.lg,
  },
  tabSpacer: {
    height: 72,
  },
});
