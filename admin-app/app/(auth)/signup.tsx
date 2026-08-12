import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Fonts, FontSizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

const HERO = require('@/assets/images/hero-onboarding.png');

/**
 * Admin accounts are created only via backend seed/migration.
 * Keep this route as a dead-end so deep links to /signup cannot self-register.
 */
export default function SignupScreen() {
  const muted = useThemeColor({}, 'muted');
  const link = useThemeColor({}, 'link');

  return (
    <Screen bleed>
      <ScreenHeader
        image={HERO}
        title="Request access"
        subtitle="Administrator accounts are provisioned by an operator — self-serve signup is disabled."
      />
      <View style={styles.body}>
        <Text style={[styles.helper, { color: muted }]}>
          If you need admin access, ask an operator to add your email to the allowlist and run the
          admin seed.
        </Text>
        <Link href="/(auth)/login" dismissTo style={styles.linkWrap}>
          <Text style={[styles.link, { color: link }]}>Back to Log In</Text>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: Spacing.screen,
    marginTop: Spacing.xxl,
    gap: Spacing.lg,
  },
  helper: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    textAlign: 'center',
  },
  linkWrap: {
    alignSelf: 'center',
    marginTop: Spacing.md,
  },
  link: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.semibold,
  },
});
