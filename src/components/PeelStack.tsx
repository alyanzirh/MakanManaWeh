import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { formatDistance } from '../format';
import { Restaurant } from '../types';
import { colors, onColor, text, Tone } from '../theme/theme';

// Keep SLIDE_MS below the shortest final pause in peelPlan.ts, so the last
// layer is gone before the result shows.
const SLIDE_MS = 320;
// The gap starts closing before the layer has fully left, which reads as one
// movement instead of two.
const COLLAPSE_DELAY_MS = 120;

interface LayerRowProps {
  restaurant: Restaurant;
  tone: Tone;
  peeled: boolean;
  layersLeft: number;
}

function LayerRow({ restaurant, tone, peeled, layersLeft }: LayerRowProps) {
  const { width } = useWindowDimensions();
  // Two values on two nested views: the slide can run on the native driver,
  // but closing the gap changes layout, which the native driver can't do.
  const slide = useRef(new Animated.Value(peeled ? 1 : 0)).current;
  const grow = useRef(new Animated.Value(peeled ? 0 : 1)).current;

  useEffect(() => {
    if (!peeled) {
      slide.setValue(0);
      grow.setValue(1);
      return;
    }
    const animation = Animated.parallel([
      Animated.timing(slide, { toValue: 1, duration: SLIDE_MS, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      Animated.timing(grow, {
        toValue: 0,
        duration: SLIDE_MS,
        delay: COLLAPSE_DELAY_MS,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [peeled, slide, grow]);

  const nameStyle = layersLeft === 1 ? styles.winnerName : layersLeft <= 3 ? styles.finalistName : styles.name;

  return (
    <Animated.View aria-hidden={peeled} style={[styles.slot, { flexGrow: grow }]}>
      <Animated.View
        style={[
          styles.layer,
          {
            backgroundColor: colors[tone],
            transform: [
              // Past the edge by a bit, because the tilt leaves a corner behind.
              { translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [0, -width * 1.15] }) },
              { rotate: slide.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-5deg'] }) },
            ],
          },
        ]}
      >
        <Text
          style={[nameStyle, styles.grow, { color: onColor[tone] }]}
          numberOfLines={layersLeft === 1 ? 4 : layersLeft <= 3 ? 2 : 1}
          // Up to 15 layers share the screen, so names can only grow so much.
          maxFontSizeMultiplier={1.3}
        >
          {restaurant.name}
        </Text>
        <Text style={[text.caption, { color: onColor[tone] }]} maxFontSizeMultiplier={1.3}>
          {formatDistance(restaurant.distanceMeters)}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

interface Props {
  layers: Restaurant[];
  peeledIds: string[];
}

// Fills its parent with one layer per restaurant. As layers are peeled the
// rest grow to fill the space, until the last one takes all of it.
export function PeelStack({ layers, peeledIds }: Props) {
  const layersLeft = layers.length - peeledIds.length;
  return (
    <View style={styles.stack}>
      {layers.map((restaurant, i) => {
        const peeled = peeledIds.includes(restaurant.id);
        const isLast = layersLeft === 1 && !peeled;
        return (
          <LayerRow
            key={restaurant.id}
            restaurant={restaurant}
            tone={isLast ? 'pandan' : i % 2 ? 'coconut' : 'pink'}
            peeled={peeled}
            layersLeft={layersLeft}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { flex: 1, alignSelf: 'stretch', overflow: 'hidden', backgroundColor: colors.coconut },
  slot: { flexBasis: 0, flexShrink: 1, minHeight: 0 },
  layer: {
    flex: 1,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 24,
    // Two layers of the same colour can end up touching once the one between
    // them has gone, so each needs an edge of its own.
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(74, 15, 46, 0.18)',
  },
  grow: { flex: 1 },
  name: { ...text.layer, fontSize: 18, lineHeight: 21 },
  finalistName: { ...text.title, fontSize: 30, lineHeight: 33 },
  winnerName: { ...text.title, fontSize: 44, lineHeight: 47 },
});
