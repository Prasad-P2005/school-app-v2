import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ErrorView } from '@/components/ui/error-view';
import { Loading } from '@/components/ui/loading';
import { Screen } from '@/components/ui/screen';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { authClient, clearBearerToken } from '@/lib/auth';
import { api, ApiError } from '@/lib/api';
import { API_BASE_URL } from '@/lib/config';
import type { StudentProfile } from '@/lib/types';

export default function ProfileScreen() {
  const tint = useThemeColor({}, 'tint');
  const icon = useThemeColor({}, 'icon');
  const { data: session } = authClient.useSession();

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setProfile(await api.getMe());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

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
  if (error || !profile) return <ErrorView message={error ?? 'Profile unavailable.'} onRetry={load} />;

  const initials = (profile.name || profile.email).slice(0, 1).toUpperCase();

  return (
    <Screen>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: `${tint}22` }]}>
          {profile.image ? (
            <Image source={{ uri: profile.image }} style={styles.avatarImage} />
          ) : (
            <ThemedText style={[styles.avatarText, { color: tint }]}>{initials}</ThemedText>
          )}
        </View>
        <ThemedText type="title">{profile.name}</ThemedText>
        <ThemedText style={styles.email}>{profile.email}</ThemedText>
      </View>

      <Card>
        <Row label="Email verified" icon={icon} value={profile.emailVerified ? 'Yes' : 'No'} />
        <Row label="Standard" icon={icon} value={profile.standardName ?? 'Not set'} />
        <Row label="Joined" icon={icon} value={new Date(profile.createdAt).toLocaleDateString()} />
        <Row label="User ID" icon={icon} value={profile.id} mono />
      </Card>

      <Card>
        <ThemedText type="subtitle" style={styles.sectionTitle}>
          Session
        </ThemedText>
        <ThemedText style={styles.hint}>
          {session?.session
            ? 'You are signed in with a Better Auth session.'
            : 'No active session.'}
        </ThemedText>
      </Card>

      <Button title="Sign out" variant="danger" loading={signingOut} onPress={handleSignOut} style={styles.signOut} />

      <ThemedText style={styles.apiHint} numberOfLines={1}>
        Backend: {API_BASE_URL}
      </ThemedText>
    </Screen>
  );
}

function Row({ label, value, icon, mono }: { label: string; value: string; icon: string; mono?: boolean }) {
  return (
    <View style={styles.row}>
      <ThemedText style={styles.rowLabel}>{label}</ThemedText>
      <ThemedText style={[styles.rowValue, mono ? { fontFamily: 'monospace', fontSize: 12 } : undefined]} numberOfLines={1}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
    marginTop: 8,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatarImage: {
    width: 84,
    height: 84,
    borderRadius: 42,
  },
  avatarText: {
    fontSize: 34,
    fontWeight: '700',
  },
  email: {
    opacity: 0.7,
  },
  sectionTitle: {
    marginBottom: 8,
  },
  hint: {
    opacity: 0.7,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  rowLabel: {
    opacity: 0.7,
  },
  rowValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  signOut: {
    marginTop: 12,
  },
  apiHint: {
    textAlign: 'center',
    fontSize: 12,
    opacity: 0.5,
    marginTop: 16,
  },
});
