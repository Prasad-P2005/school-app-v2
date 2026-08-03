import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Appear } from '@/components/ui/appear';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { PressableScale } from '@/components/ui/pressable-scale';
import { MIN_TOUCH_TARGET, Radius, Sizes, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

const SLIDES: { key: string; image: number; title: string; body: string }[] = [
  {
    key: 'visual-learning',
    image: require('@/assets/images/intro-visual-learning.png'),
    title: 'Visual Learning\nMade Simple',
    body: 'Understand every concept with images, short animations, and easy explanations.',
  },
  {
    key: 'animations',
    image: require('@/assets/images/intro-animations.png'),
    title: 'Learn Better\nWith Animations',
    body: 'Short videos that explain difficult topics in the easiest way.',
  },
];

/**
 * Gutter for the intro's copy and controls. Wider than `Spacing.screen` (20) —
 * the mockup insets this screen's text and buttons well past the form gutter so
 * the illustration reads as full-bleed by contrast.
 */
const GUTTER = Spacing.xxl;

/** Copy column width, so the headline and body wrap as drawn. */
const COPY_WIDTH = 280;

/** Circular "next" control. Drawn at 34 in the mockup; hit-slop covers the gap
 *  to `MIN_TOUCH_TARGET`. */
const NEXT_SIZE = 40;
const NEXT_HIT_SLOP = (MIN_TOUCH_TARGET - NEXT_SIZE) / 2 + Spacing.sm;

export default function IntroScreen() {
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  const isReplay = replay === '1';
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const introTop = useThemeColor({}, 'introTop');
  const introBottom = useThemeColor({}, 'introBottom');
  const introTitle = useThemeColor({}, 'introTitle');
  const introAccent = useThemeColor({}, 'introAccent');
  const onIntro = useThemeColor({}, 'onIntro');

  const scrollRef = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  const scrollX = useSharedValue(0);
  const [index, setIndex] = useState(0);

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.value = event.contentOffset.x;
  });

  function handleMomentumEnd(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  }

  function finish() {
    if (isReplay && router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(auth)/login');
  }

  const isLast = index === SLIDES.length - 1;

  /**
   * The arrow advances a page; only the last slide's CTA leaves the carousel.
   *
   * `index` is set optimistically rather than waiting on `onMomentumScrollEnd`:
   * on Android the programmatic `scrollTo` view command never emits a
   * momentum-end event (that only fires from the touch/fling path), so a
   * tap-only user would never see `index` advance. Swiping still updates
   * `index` via `handleMomentumEnd`, which reads the actual settled offset and
   * so always wins as the source of truth once a drag finishes.
   */
  function next() {
    const to = index + 1;
    setIndex(to);
    scrollRef.current?.scrollTo({ x: to * width, animated: true });
  }

  // The footer swaps controls on the final slide: dots + arrow cross-fade out,
  // the full-width CTA fades in, both driven by the same scroll offset so the
  // swap tracks a drag rather than popping at the end of it.
  const lastSpan = [(SLIDES.length - 2) * width, (SLIDES.length - 1) * width];
  const navStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollX.value, lastSpan, [1, 0], Extrapolation.CLAMP),
  }));
  const ctaStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollX.value, lastSpan, [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <LinearGradient
      // Flat mauve across the top ~13%, then a long ramp into the brand plum —
      // measured off the mockup, which holds the top colour before it turns.
      colors={[introTop, introTop, introBottom, introBottom] as const}
      locations={[0, 0.13, 0.95, 1] as const}
      style={styles.flex}>
      <StatusBar style="light" />

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        onMomentumScrollEnd={handleMomentumEnd}
        scrollEventThrottle={16}
        style={styles.flex}>
        {SLIDES.map((slide) => (
          <View key={slide.key} style={[styles.slide, { width, paddingTop: insets.top }]}>
            <Appear delay={80} style={styles.art}>
              <Image source={slide.image} contentFit="contain" style={styles.image} />
            </Appear>

            <Appear delay={160} style={styles.copy}>
              <ThemedText
                type="display"
                lightColor={introTitle}
                darkColor={introTitle}
                style={styles.title}>
                {slide.title}
              </ThemedText>
              <ThemedText lightColor={onIntro} darkColor={onIntro} style={styles.body}>
                {slide.body}
              </ThemedText>
            </Appear>

            <View style={styles.spacer} />
          </View>
        ))}
      </Animated.ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <View style={styles.footerSlot}>
          <Animated.View
            pointerEvents={isLast ? 'none' : 'auto'}
            style={[styles.footerLayer, styles.navRow, navStyle]}>
            <View style={styles.dots}>
              {SLIDES.map((slide, i) => (
                <Dot key={slide.key} index={i} scrollX={scrollX} width={width} color={onIntro} />
              ))}
            </View>
            <PressableScale
              onPress={next}
              hitSlop={NEXT_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel="Next"
              style={[styles.next, { backgroundColor: introAccent }]}>
              <Icon name="arrow-right" size={20} color={onIntro} strokeWidth={2.4} />
            </PressableScale>
          </Animated.View>

          <Animated.View
            pointerEvents={isLast ? 'auto' : 'none'}
            style={[styles.footerLayer, ctaStyle]}>
            <Button
              title={isReplay ? 'Done' : 'Get Started'}
              variant="light"
              size="lg"
              fullWidth
              onPress={finish}
            />
          </Animated.View>
        </View>
      </View>
    </LinearGradient>
  );
}

/** Page indicator that widens into a pill as its slide comes into view. */
function Dot({
  index,
  scrollX,
  width,
  color,
}: {
  index: number;
  scrollX: SharedValue<number>;
  width: number;
  color: string;
}) {
  const animatedStyle = useAnimatedStyle(() => {
    const range = [(index - 1) * width, index * width, (index + 1) * width];
    return {
      width: interpolate(scrollX.value, range, [8, 24, 8], Extrapolation.CLAMP),
      opacity: interpolate(scrollX.value, range, [0.32, 1, 0.32], Extrapolation.CLAMP),
    };
  });

  // `overflow: 'hidden'` is required for Android to actually clip the radius.
  return (
    <Animated.View
      style={[
        { height: 5, borderRadius: Radius.pill, overflow: 'hidden', backgroundColor: color },
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  slide: { flex: 1 },
  art: { flex: 1, justifyContent: 'flex-end' },
  image: { flex: 1, width: '100%' },
  copy: {
    width: COPY_WIDTH,
    maxWidth: '100%',
    alignSelf: 'center',
    paddingHorizontal: Spacing.sm,
    paddingTop: Spacing.xxl,
  },
  title: { textAlign: 'center' },
  body: { textAlign: 'center', marginTop: Spacing.xxl, lineHeight: 24 },
  /** Holds the copy off the footer at roughly the mockup's proportion. */
  spacer: { flex: 0.3 },
  footer: { paddingHorizontal: GUTTER },
  footerSlot: { height: Sizes.button },
  // Both control sets occupy the same slot so the cross-fade can't shift layout.
  footerLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: Sizes.button,
    justifyContent: 'center',
  },
  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  next: {
    width: NEXT_SIZE,
    height: NEXT_SIZE,
    borderRadius: Radius.pill,
    // Android needs this for borderRadius to actually clip the fill.
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
