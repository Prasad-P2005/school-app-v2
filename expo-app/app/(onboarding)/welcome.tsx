import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';

import { CelebrationScene } from '@/components/celebration/celebration-scene';
import { MASCOT_ASPECT, MascotRobot } from '@/components/celebration/mascot-robot';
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

/** Caps the mascot on tablets, where a full-width canvas would dwarf the copy. */
const MASCOT_MAX_WIDTH = 420;

export default function WelcomeScreen() {
  // Reached from the Profile tab as well as from the end of onboarding; the
  // replay must not replace the user's tab stack on its way out.
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  const isReplay = replay === '1';
  const { width } = useWindowDimensions();
  const onNavy = useThemeColor({}, 'onNavy');
  const navy = useThemeColor({}, 'navy');

  // Measured rather than assumed: the mascot fills the band left between the
  // fireworks and the copy, and on a short screen that band is the binding
  // constraint, not the width.
  const [bandHeight, setBandHeight] = useState(0);
  const mascotWidth = Math.min(width, bandHeight * MASCOT_ASPECT, MASCOT_MAX_WIDTH);

  function handleBandLayout(event: LayoutChangeEvent) {
    setBandHeight(event.nativeEvent.layout.height);
  }

  function finish() {
    if (isReplay && router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(tabs)');
  }

  return (
    <View style={[styles.flex, { backgroundColor: navy }]}>
      <StatusBar style="light" />
      <CelebrationScene />

      <View style={[styles.content, { paddingBottom: width * CTA_BOTTOM_RATIO }]}>
        <View style={styles.mascotBand} onLayout={handleBandLayout}>
          {/* No <Appear> here, unlike the copy below: the mascot carries its own
              entrance — it flies in and lands — and a fade laid over that just
              softened the first beat of it. */}
          {bandHeight > 0 ? <MascotRobot width={mascotWidth} /> : null}
        </View>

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
            title={isReplay ? 'Done' : 'Go to Dashboard'}
            variant="light"
            size="lg"
            fullWidth
            onPress={finish}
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
  mascotBand: {
    flex: 1,
    // The canvas is wider than the copy column, so the band opts out of the
    // screen gutter instead of squeezing the robot into it.
    alignSelf: 'stretch',
    marginHorizontal: -Spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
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
