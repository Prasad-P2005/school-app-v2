import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Appear } from '@/components/ui/appear';
import { Avatar } from '@/components/ui/avatar';
import { BrandHeader } from '@/components/ui/brand-header';
import { Button } from '@/components/ui/button';
import { ErrorView } from '@/components/ui/error-view';
import { Icon, type IconName } from '@/components/ui/icon';
import { Loading } from '@/components/ui/loading';
import { Panel } from '@/components/ui/panel';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Fonts, FontSizes, Radius, Sizes, Spacing } from '@/constants/theme';
import { useApi } from '@/hooks/use-api';
import { useThemeColor } from '@/hooks/use-theme-color';
import { api, invalidateProfile } from '@/lib/api';
import { authClient, clearBearerToken } from '@/lib/auth';
import { clearPendingOAuthSignup } from '@/lib/pending-oauth-signup';
import { clearPendingPassword } from '@/lib/pending-password';
import { API_BASE_URL } from '@/lib/config';

/** Breathing room under the last panel. */
const BOTTOM_SPACE = Spacing.xxl;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const tint = useThemeColor({}, 'tint');
  const onTint = useThemeColor({}, 'onTint');
  const muted = useThemeColor({}, 'muted');
  const border = useThemeColor({}, 'border');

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
    // Never let the next account see this one's cached profile or a stale
    // password captured for a Google signup that never completed.
    invalidateProfile();
    clearPendingPassword();
    clearPendingOAuthSignup();
    setSigningOut(false);
    // The root auth gate observes the cleared session and redirects to login.
  }

  if (loading) return <Loading label="Loading profile…" />;
  if (error || !profile) {
    return <ErrorView message={error ?? 'Profile unavailable.'} onRetry={() => refetch()} />;
  }

  const name = profile.fullName ?? profile.name;

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={{ paddingBottom: insets.bottom + BOTTOM_SPACE }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            // A pull-to-refresh must bypass the cached profile.
            invalidateProfile();
            refetch(true);
          }}
          tintColor={tint}
          colors={[tint]}
        />
      }>
      <BrandHeader title="Profile">
        <View style={styles.identity}>
          <Avatar name={name} uri={profile.image} size={64} />
          <View style={styles.identityText}>
            <Text style={[styles.name, { color: onTint }]} numberOfLines={1}>
              {name}
            </Text>
            <Text style={[styles.email, { color: onTint }]} numberOfLines={1}>
              {profile.email}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/choose-standard')}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Change standard"
          style={styles.standard}>
          <Icon name="school" size={16} color={onTint} strokeWidth={2} />
          <Text style={[styles.standardLabel, { color: onTint }]}>
            {profile.standardName ?? 'Set standard'}
          </Text>
          <Icon name="chevron-right" size={16} color={onTint} strokeWidth={2} />
        </Pressable>
      </BrandHeader>

      <View style={styles.body}>
        <Appear delay={40}>
          <Panel title="Account">
            <Row label="Email verified" value={profile.emailVerified ? 'Yes' : 'No'} />
            <Row label="Standard" value={profile.standardName ?? 'Not set'} divider={border} />
            <Row label="Parent" value={profile.parent?.name ?? 'Not added'} divider={border} />
            <Row
              label="Parent verified"
              value={profile.parent?.verified ? 'Yes' : 'No'}
              divider={border}
            />
            <Row
              label="Joined"
              value={new Date(profile.createdAt).toLocaleDateString()}
              divider={border}
            />
          </Panel>
        </Appear>

        <Appear delay={100}>
          <Panel title="Manage" flush>
            <ActionRow
              icon="user"
              label="Edit student details"
              onPress={() => router.push('/edit-student')}
            />
            <ActionRow
              icon="mail"
              label="Edit parent details"
              onPress={() => router.push('/edit-parent')}
              divider={border}
            />
            <ActionRow
              icon="lock"
              label="Password"
              onPress={() => router.push('/password')}
              divider={border}
            />
            <ActionRow
              icon="chart"
              label="View analytics"
              onPress={() => router.push('/analytics')}
              divider={border}
            />
            <ActionRow
              icon="sparkles"
              label="Replay the intro"
              onPress={() => router.push('/intro?replay=1')}
              divider={border}
            />
            <ActionRow
              icon="sparkles"
              label="Replay the welcome"
              // Object form because typed routes will not accept a query string
              // appended to a group path.
              onPress={() =>
                router.push({ pathname: '/(onboarding)/welcome', params: { replay: '1' } })
              }
              divider={border}
            />
          </Panel>
        </Appear>

        <Appear delay={160}>
          <Button
            title="Sign out"
            variant="danger"
            size="lg"
            icon="logout"
            fullWidth
            loading={signingOut}
            onPress={handleSignOut}
          />
        </Appear>

        {__DEV__ ? (
          <Text style={[styles.hint, { color: muted }]} numberOfLines={1}>
            Backend: {API_BASE_URL}
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

/** A read-only label/value pair inside a panel. */
function Row({ label, value, divider }: { label: string; value: string; divider?: string }) {
  const muted = useThemeColor({}, 'muted');
  const text = useThemeColor({}, 'text');

  return (
    <View
      style={[styles.row, divider ? { borderTopColor: divider, borderTopWidth: Sizes.fieldBorder } : null]}>
      <Text style={[styles.rowLabel, { color: muted }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: text }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

/** A tappable row inside a panel: glyph, label, chevron. */
function ActionRow({
  icon,
  label,
  onPress,
  divider,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  divider?: string;
}) {
  const tint = useThemeColor({}, 'tint');
  const text = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');
  const surface = useThemeColor({}, 'surface');

  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.actionRow,
        divider ? { borderTopColor: divider, borderTopWidth: Sizes.fieldBorder } : null,
      ]}>
      <View style={[styles.actionIcon, { backgroundColor: surface }]}>
        <Icon name={icon} size={18} color={tint} strokeWidth={2} />
      </View>
      <Text style={[styles.actionLabel, { color: text }]} numberOfLines={1}>
        {label}
      </Text>
      <Icon name="chevron-right" size={18} color={iconColor} strokeWidth={2} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
  identityText: {
    flex: 1,
  },
  name: {
    fontSize: FontSizes.subtitle,
    lineHeight: 26,
    fontFamily: Fonts.bold,
  },
  email: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    opacity: 0.85,
  },
  standard: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    height: 36,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  standardLabel: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
  },
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  rowLabel: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
  },
  rowValue: {
    flexShrink: 1,
    textAlign: 'right',
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    flex: 1,
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
  },
  hint: {
    fontSize: FontSizes.caption,
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
});
