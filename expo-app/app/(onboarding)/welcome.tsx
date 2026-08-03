import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CelebrationScene } from '@/components/celebration/celebration-scene';
import { Appear } from '@/components/ui/appear';
import { Button } from '@/components/ui/button';
import { Fonts, FontSizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

/**
 * Where the CTA sits above the bottom edge on the 360pt reference frame
 * (button bottom measured at y=653 of 800). Derived from the width because the
 * cloud art it has to clear is width-scaled too — a fixed inset would let a
 * narrow screen's clouds swallow the button.
 */
const CTA_BOTTOM_RATIO = 147 / 360;

export default function WelcomeScreen() {
  const { width } = useWindowDimensions();
  const onNavy = useThemeColor({}, 'onNavy');
  const navy = useThemeColor({}, 'navy');

  return (
    <View style={[styles.flex, { backgroundColor: navy }]}>
      <StatusBar style="light" />
      <CelebrationScene />

      <View style={[styles.content, { paddingBottom: width * CTA_BOTTOM_RATIO }]}>
        {/* Lands after the cloud banks have risen, so the copy arrives on a
            settled scene rather than competing with it. */}
        <Appear delay={700}>
          <Text style={[styles.title, { color: onNavy }]}>Welcome Aboard!</Text>
        </Appear>

        <Appear delay={820}>
          <Text style={[styles.body, { color: onNavy }]}>
            Your account has been created successfully.
          </Text>
        </Appear>

        <Appear delay={960} style={styles.cta}>
          <Button
            title="Go to Dashboard"
            variant="light"
            size="lg"
            fullWidth
            onPress={() => router.replace('/(tabs)')}
          />
        </Appear>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  title: {
    fontSize: FontSizes.display,
    lineHeight: 30,
    fontFamily: Fonts.bold,
    textAlign: 'center',
  },
  body: {
    fontSize: FontSizes.body,
    lineHeight: 24,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    // Holds the mockup's narrow three-line wrap instead of running the full width.
    maxWidth: 230,
    marginTop: Spacing.lg,
  },
  cta: {
    alignSelf: 'stretch',
    marginTop: Spacing.xxl,
  },
});
