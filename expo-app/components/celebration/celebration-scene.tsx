import { useEffect } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import CloudsBlue from '@/assets/images/celebration-clouds-blue.svg';
import CloudWhite from '@/assets/images/celebration-cloud-white.svg';
import Sky from '@/assets/images/celebration-sky.svg';
import { useThemeColor } from '@/hooks/use-theme-color';

const HAZE = require('@/assets/images/celebration-haze.png');

/** Intrinsic aspect ratios of the artwork, so every layer scales by width. */
const SKY = { w: 360, h: 314 };
const BLUE = { w: 360, h: 205 };
const WHITE = { w: 704, h: 115 };
const HAZE_RATIO = 1155 / 1068;

/**
 * How much wider than the screen each cloud layer is drawn. The overhang is
 * what the pan slides through — a layer exactly screen-wide would expose the
 * background at the edge the moment it moved.
 */
const BLUE_OVERSCAN = 1.2;
const WHITE_OVERSCAN = 1.95;

/** Fraction of the blue layer's overhang used by its drift. */
const BLUE_DRIFT = 0.35;

/**
 * The "Welcome Aboard" backdrop: a navy night sky with fireworks, a slow haze,
 * and two cloud banks that rise into frame and then pan across it.
 *
 * Every layer moves at its own speed and the two cloud banks pan in opposite
 * directions, which is what sells the depth — the panorama is parallax, not one
 * sliding picture. All of it is imperative (shared values + `withTiming`) per
 * `AGENTS.md`: declarative `entering=` animations glitch on Android's New
 * Architecture. With "reduce motion" on, every layer renders in its final
 * position and nothing loops.
 */
export function CelebrationScene() {
  const { width } = useWindowDimensions();
  const navy = useThemeColor({}, 'navy');
  const reduceMotion = useReducedMotion();

  const skyWidth = width;
  const skyHeight = (skyWidth * SKY.h) / SKY.w;
  const hazeWidth = width * 1.3;
  const hazeHeight = hazeWidth * HAZE_RATIO;
  const blueWidth = width * BLUE_OVERSCAN;
  const blueHeight = (blueWidth * BLUE.h) / BLUE.w;
  const whiteWidth = width * WHITE_OVERSCAN;
  const whiteHeight = (whiteWidth * WHITE.h) / WHITE.w;

  const blueOverhang = blueWidth - width;
  const whiteOverhang = whiteWidth - width;

  // Entrances: 0 = off-stage, 1 = settled.
  const skyIn = useSharedValue(0);
  const blueIn = useSharedValue(0);
  const whiteIn = useSharedValue(0);
  // Loops: 0..1, each mapped to its own travel below.
  const bob = useSharedValue(0);
  const hazeDrift = useSharedValue(0);
  const blueDrift = useSharedValue(0);
  const whitePan = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      skyIn.value = 1;
      blueIn.value = 1;
      whiteIn.value = 1;
      // Park every drift mid-travel so the still frame is the composed one.
      bob.value = 0.5;
      hazeDrift.value = 0.5;
      blueDrift.value = 0.5;
      whitePan.value = 0.5;
      return;
    }

    skyIn.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) });
    // The banks arrive after the sky and stagger against each other, so the
    // front cloud reads as catching up rather than moving in lockstep.
    blueIn.value = withDelay(120, withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) }));
    whiteIn.value = withDelay(320, withTiming(1, { duration: 1100, easing: Easing.out(Easing.cubic) }));

    // Sine easing on the loops: linear travel makes the turn at each end look
    // like a bounce off a wall.
    const loop = (duration: number) =>
      withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true);

    bob.value = loop(6000);
    hazeDrift.value = loop(38000);
    blueDrift.value = loop(24000);
    whitePan.value = loop(32000);
  }, [reduceMotion, skyIn, blueIn, whiteIn, bob, hazeDrift, blueDrift, whitePan]);

  const skyStyle = useAnimatedStyle(() => ({
    opacity: skyIn.value,
    transform: [
      { scale: 0.96 + 0.04 * skyIn.value },
      // A few pixels of drift keeps the fireworks from looking pasted on.
      { translateY: -4 + 8 * bob.value },
    ],
  }));

  const hazeStyle = useAnimatedStyle(() => ({
    opacity: 0.1 * skyIn.value,
    transform: [{ translateX: -0.2 * hazeWidth * hazeDrift.value }],
  }));

  const blueStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: blueHeight * (1 - blueIn.value) },
      // Centred in its overhang, then drifting left as the white bank goes right.
      {
        translateX:
          -blueOverhang / 2 + blueOverhang * BLUE_DRIFT * (0.5 - blueDrift.value),
      },
    ],
  }));

  const whiteStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: whiteHeight * (1 - whiteIn.value) },
      // Sweeps the full overhang — the panorama. Both ends still cover the
      // screen edge to edge, so there is never a gap.
      { translateX: -whiteOverhang * whitePan.value },
    ],
  }));

  return (
    <View style={[styles.fill, { backgroundColor: navy }]} pointerEvents="none">
      <Animated.View style={[styles.top, hazeStyle]}>
        <Image
          source={HAZE}
          style={{ width: hazeWidth, height: hazeHeight }}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
      </Animated.View>

      <Animated.View style={[styles.top, skyStyle]}>
        <Sky width={skyWidth} height={skyHeight} />
      </Animated.View>

      <Animated.View style={[styles.bank, blueStyle]}>
        <CloudsBlue width={blueWidth} height={blueHeight} />
      </Animated.View>

      <Animated.View style={[styles.bank, whiteStyle]}>
        <CloudWhite width={whiteWidth} height={whiteHeight} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFillObject,
    // The banks are drawn wider than the screen; clip the overhang.
    overflow: 'hidden',
  },
  top: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  bank: {
    position: 'absolute',
    bottom: 0,
    left: 0,
  },
});
