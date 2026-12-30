import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Button } from '../components/Button';
import { Mascot } from '../components/Mascot';
import { formatRadius } from '../constants/radius';
import { colors, text } from '../theme/theme';

interface Props {
  radiusKm: number;
  isReady: boolean;
  // How many restaurants there are, and how many of them make the stack.
  foundCount: number;
  layerCount: number;
  onSpinNow: () => void;
}

const SEARCHING_LAYERS = 6;
const CYCLE_MS = 3600;
const STAGGER_MS = 180;

const layerColor = (index: number) => (index % 2 ? colors.coconut : colors.pink);

// Layers that keep sliding in from the right, resting, and leaving to the
// left, from the bottom up. Loops until the search is done.
function SearchingLayers() {
  const { width } = useWindowDimensions();
  const cycles = useRef(Array.from({ length: SEARCHING_LAYERS }, () => new Animated.Value(0))).current;

  useEffect(() => {
    let cancelled = false;
    const animation = Animated.parallel(
      cycles.map((cycle, i) =>
        Animated.sequence([
          Animated.delay((SEARCHING_LAYERS - 1 - i) * STAGGER_MS),
          Animated.loop(
            Animated.timing(cycle, { toValue: 1, duration: CYCLE_MS, easing: Easing.linear, useNativeDriver: true })
          ),
        ])
      )
    );
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduceMotion) => {
        if (cancelled) return;
        // halfway through a cycle, every layer is resting in place
        if (reduceMotion) cycles.forEach((cycle) => cycle.setValue(0.5));
        else animation.start();
      });
    return () => {
      cancelled = true;
      animation.stop();
    };
  }, [cycles]);

  return (
    <>
      {cycles.map((cycle, i) => (
        <Animated.View
          key={i}
          style={[
            styles.layer,
            {
              backgroundColor: layerColor(i),
              transform: [
                {
                  translateX: cycle.interpolate({
                    inputRange: [0, 0.14, 0.86, 1],
                    outputRange: [width, 0, 0, -width],
                  }),
                },
              ],
            },
          ]}
        />
      ))}
    </>
  );
}

function getCopy({ radiusKm, isReady, foundCount, layerCount }: Omit<Props, 'onSpinNow'>) {
  if (!isReady) {
    return { heading: 'hang on,\nstacking layers.', subcopy: `looking within ${formatRadius(radiusKm)}` };
  }
  // Nothing to peel with a single restaurant, so it isn't a contest.
  if (foundCount === 1) {
    return { heading: 'one layer.\nthat settles it.', subcopy: `found 1 place within ${formatRadius(radiusKm)}`, button: 'show me' };
  }
  return {
    heading: `${layerCount} layers.\nonly one wins.`,
    subcopy: `found ${foundCount} places within ${formatRadius(radiusKm)}`,
    button: 'start peeling',
  };
}

// No separate spinner here — the layers and the mascot (see its "loading"
// variant) already carry the "in progress" signal.
export function LoadingScreen({ radiusKm, isReady, foundCount, layerCount, onSpinNow }: Props) {
  const { height } = useWindowDimensions();
  const { heading, subcopy, button } = getCopy({ radiusKm, isReady, foundCount, layerCount });
  const shownLayers = isReady ? layerCount : SEARCHING_LAYERS;
  // Few layers stay layer-sized; many share the space.
  const stackHeight = Math.min(shownLayers * 60, height * 0.36);

  return (
    <View style={styles.container}>
      <View style={styles.header} aria-live="polite">
        <Text role="heading" style={styles.heading}>
          {heading}
        </Text>
        <Text style={styles.subcopy}>{subcopy}</Text>
      </View>
      <View style={styles.mascot}>
        <Mascot variant="loading" size={Math.min(140, height * 0.18)} animated={!isReady} />
      </View>
      <View style={[styles.stack, { height: stackHeight }]}>
        {isReady ? (
          Array.from({ length: layerCount }, (_, i) => (
            <View key={i} style={[styles.layer, { backgroundColor: layerColor(i) }]} />
          ))
        ) : (
          <SearchingLayers />
        )}
      </View>
      {button ? <Button kind="slab" tone="pandan" label={button} onPress={onSpinNow} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.coconut },
  header: { paddingHorizontal: 24, paddingTop: 36 },
  heading: { ...text.title, color: colors.magenta },
  subcopy: { ...text.body, color: colors.plum, marginTop: 8 },
  // Takes the spare height, with the mascot standing on top of the stack.
  mascot: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  stack: { flexShrink: 1, overflow: 'hidden' },
  layer: { flex: 1 },
});
