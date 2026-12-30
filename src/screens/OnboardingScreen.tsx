import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Mascot } from '../components/Mascot';
import { colors, onColor, text, Tone } from '../theme/theme';

interface Props {
  onDone: () => void;
}

const WORDS: { word: string; tone: Tone; color?: string }[] = [
  { word: 'nak', tone: 'pink' },
  { word: 'makan', tone: 'coconut', color: colors.magenta },
  { word: 'mana?', tone: 'pandan' },
];

const ADVANCE_AFTER_MS = 2300;
const SLIDE_MS = 380;
const STAGGER_MS = 130;

// Auto-advances — no button, per the design spec. The words slide in from the
// right as layers, the way restaurants later slide out to the left.
export function OnboardingScreen({ onDone }: Props) {
  const { width, height } = useWindowDimensions();
  const slides = useRef(WORDS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const advance = setTimeout(onDone, ADVANCE_AFTER_MS);
    return () => clearTimeout(advance);
  }, [onDone]);

  useEffect(() => {
    let cancelled = false;
    const slideIn = Animated.stagger(
      STAGGER_MS,
      slides.map((slide) =>
        Animated.timing(slide, { toValue: 1, duration: SLIDE_MS, easing: Easing.out(Easing.cubic), useNativeDriver: true })
      )
    );
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduceMotion) => {
        if (cancelled) return;
        if (reduceMotion) slides.forEach((slide) => slide.setValue(1));
        else slideIn.start();
      });
    return () => {
      cancelled = true;
      slideIn.stop();
    };
  }, [slides]);

  // The longest word is about 3.3 times as wide as its font size, so this keeps
  // it on one line on narrow phones.
  const fontSize = Math.min(text.wordmark.fontSize, (width - 48) / 3.35);
  const layerHeight = Math.min(124, height * 0.16);

  return (
    <View style={styles.container}>
      <View style={styles.mascot}>
        <Mascot size={Math.min(210, height * 0.25)} />
      </View>
      {/* one label, so screen readers say the name instead of three separate words */}
      <View accessible role="heading" aria-label="nak makan mana?" style={styles.wordmark}>
        {WORDS.map(({ word, tone, color }, i) => (
          <Animated.View
            key={word}
            style={[
              styles.layer,
              {
                height: layerHeight,
                backgroundColor: colors[tone],
                transform: [{ translateX: slides[i].interpolate({ inputRange: [0, 1], outputRange: [width, 0] }) }],
              },
            ]}
          >
            {/* drawn like a logo, so it ignores the phone's text size */}
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={[text.wordmark, { fontSize, lineHeight: fontSize * 1.05, color: color ?? onColor[tone] }]}
            >
              {word}
            </Text>
          </Animated.View>
        ))}
      </View>
      <Text style={styles.tagline}>{"so many layers of indecision.\nlet's peel."}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.coconut },
  mascot: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  wordmark: { overflow: 'hidden' },
  layer: { justifyContent: 'center', paddingHorizontal: 24, paddingTop: 8 },
  tagline: { ...text.body, color: colors.plum, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 28 },
});
