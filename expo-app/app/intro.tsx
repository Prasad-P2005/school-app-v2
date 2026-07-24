import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Pressable,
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
import { ThemedView } from '@/components/themed-view';
import { Appear } from '@/components/ui/appear';
import { Button } from '@/components/ui/button';
import { Icon, type IconName } from '@/components/ui/icon';
import { Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

const SLIDES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'book',
    title: 'Learn your syllabus',
    body: 'Every chapter and topic for your standard, in one place.',
  },
  {
    icon: 'flask',
    title: 'Practice and test yourself',
    body: 'Practice sets and tests for each chapter, with instant answers.',
  },
  {
    icon: 'sparkles',
    title: 'Track your progress',
    body: 'See how much you have covered and what is left to go.',
  },
];

export default function IntroScreen() {
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  const isReplay = replay === '1';
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const tint = useThemeColor({}, 'tint');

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
    if (isReplay) {
      if (router.canGoBack()) {
        router.back();
        return;
      }
      router.replace('/(auth)/login');
      return;
    }
    router.replace('/(auth)/login');
  }

  const isLast = index === SLIDES.length - 1;

  /**
   * "Next" advances a page; only the last slide's button leaves the carousel.
   *
   * `index` is set optimistically here rather than waiting on
   * `onMomentumScrollEnd`: on Android, the programmatic `scrollTo` view command
   * never emits a momentum-end event (that only fires from the touch/fling
   * path), so a tap-only user would never see `index` advance. Swiping still
   * updates `index` via `handleMomentumEnd`, which reads the actual settled
   * offset and so always wins as the source of truth once a drag finishes —
   * a tap immediately followed (or interrupted) by a swipe still ends up with
   * `index` matching the visible slide.
   */
  function handlePrimary() {
    if (!isLast) {
      const next = index + 1;
      setIndex(next);
      scrollRef.current?.scrollTo({ x: next * width, animated: true });
      return;
    }
    finish();
  }

  return (
    <ThemedView style={styles.flex}>
      <View style={[styles.topBar, { paddingTop: insets.top + Spacing.md }]}>
        {isReplay ? null : (
          <Pressable onPress={finish} hitSlop={12} accessibilityRole="button">
            <ThemedText type="link">Skip</ThemedText>
          </Pressable>
        )}
      </View>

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
          <View key={slide.title} style={[styles.slide, { width }]}>
            <Appear delay={80}>
              <View style={styles.slideInner}>
                <View style={[styles.iconCircle, { backgroundColor: tint + '14' }]}>
                  <Icon name={slide.icon} size={56} color={tint} strokeWidth={1.6} />
                </View>
                <ThemedText type="display" style={styles.title}>
                  {slide.title}
                </ThemedText>
                <ThemedText style={styles.body}>{slide.body}</ThemedText>
              </View>
            </Appear>
          </View>
        ))}
      </Animated.ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <View style={styles.dots}>
          {SLIDES.map((slide, i) => (
            <Dot key={slide.title} index={i} scrollX={scrollX} width={width} color={tint} />
          ))}
        </View>
        <Button
          title={isLast ? (isReplay ? 'Done' : 'Get started') : 'Next'}
          size="lg"
          onPress={handlePrimary}
        />
      </View>
    </ThemedView>
  );
}

/** Page indicator that widens as its slide comes into view. */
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
      opacity: interpolate(scrollX.value, range, [0.25, 1, 0.25], Extrapolation.CLAMP),
    };
  });

  // `overflow: 'hidden'` is required for Android to actually clip the radius.
  return (
    <Animated.View
      style={[{ height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: color }, animatedStyle]}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: Spacing.xl,
    minHeight: 44,
  },
  slide: { flex: 1, justifyContent: 'center', paddingHorizontal: Spacing.xl },
  slideInner: { alignItems: 'center', gap: Spacing.md },
  iconCircle: {
    width: 132,
    height: 132,
    borderRadius: 66,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: { textAlign: 'center' },
  body: { textAlign: 'center', opacity: 0.7 },
  footer: { paddingHorizontal: Spacing.xl, gap: Spacing.xl },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: Spacing.sm },
});
