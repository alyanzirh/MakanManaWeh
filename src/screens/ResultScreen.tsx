import React from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Button } from '../components/Button';
import { Layer } from '../components/Layer';
import { Mascot } from '../components/Mascot';
import { formatDistance } from '../format';
import { LayerNeighbors } from '../hooks/useWheel';
import { Restaurant } from '../types';
import { colors, onColor, text, Tone } from '../theme/theme';

interface Props {
  winner: Restaurant;
  neighbors: LayerNeighbors;
  onOpenMaps: () => void;
  onSpinAgain: () => void;
  onChangePreferences: () => void;
}

// Shorter screens show one peeled layer on each side instead of two, so the
// winner keeps most of the room.
const TALL_SCREEN = 780;
// Names longer than this get smaller type, to stay clear of the mascot.
const LONG_NAME = 24;

function PeeledLayer({ restaurant, tone }: { restaurant: Restaurant; tone: Tone }) {
  return (
    <Layer tone={tone} style={styles.peeled}>
      <Text style={[styles.peeledText, styles.grow, { color: onColor[tone] }]} numberOfLines={1}>
        {restaurant.name}
      </Text>
      <Text style={[styles.peeledText, styles.peeledDistance, { color: onColor[tone] }]}>
        {formatDistance(restaurant.distanceMeters)}
      </Text>
    </Layer>
  );
}

export function ResultScreen({ winner, neighbors, onOpenMaps, onSpinAgain, onChangePreferences }: Props) {
  const { height } = useWindowDimensions();
  const perSide = height >= TALL_SCREEN ? 2 : 1;
  const isRestaurant = (r: Restaurant | null): r is Restaurant => r !== null;
  const above = neighbors.before.filter(isRestaurant).slice(-perSide);
  const below = neighbors.after.filter(isRestaurant).slice(0, perSide);
  const meta = [winner.category, formatDistance(winner.distanceMeters)].filter(Boolean).join(' · ');

  return (
    // Fills the screen, and only scrolls if large text makes it too tall.
    <ScrollView style={styles.container} contentContainerStyle={styles.content} alwaysBounceVertical={false}>
      <Text role="heading" style={styles.heading}>
        {'this layer.\nno take-backs.'}
      </Text>

      {/* The outermost layer on each side is pink, so the stack always has a
          clear edge against the plain areas above and below it. */}
      {above.map((restaurant, i) => (
        <PeeledLayer key={restaurant.id} restaurant={restaurant} tone={i === 0 ? 'pink' : 'coconut'} />
      ))}
      <Layer tone="pandan" style={styles.winner}>
        <View style={styles.grow}>
          <Text style={[styles.winnerName, winner.name.length > LONG_NAME && styles.longName]} numberOfLines={5}>
            {winner.name}
          </Text>
          <Text style={styles.winnerMeta}>{meta}</Text>
        </View>
        <Mascot size={104} />
      </Layer>
      {below.map((restaurant, i) => (
        <PeeledLayer key={restaurant.id} restaurant={restaurant} tone={i === below.length - 1 ? 'pink' : 'coconut'} />
      ))}

      <View style={styles.buttons}>
        <Button label="jom, open maps" onPress={onOpenMaps} />
        <Button kind="outline" label="peel again lah" onPress={onSpinAgain} />
        <Button kind="link" label="change my answers" onPress={onChangePreferences} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.coconut },
  content: { flexGrow: 1 },
  heading: { ...text.title, color: colors.magenta, paddingHorizontal: 24, paddingTop: 28, paddingBottom: 16 },
  grow: { flex: 1 },
  peeled: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 12, paddingTop: 3 },
  peeledText: { ...text.layer, textDecorationLine: 'line-through' },
  peeledDistance: { fontSize: 15 },
  winner: {
    flexGrow: 1,
    minHeight: 140,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingRight: 20,
  },
  winnerName: { ...text.title, fontSize: 34, lineHeight: 36, color: colors.coconut },
  longName: { fontSize: 25, lineHeight: 28 },
  winnerMeta: { ...text.body, fontSize: 18, lineHeight: 22, color: colors.coconut, marginTop: 8 },
  buttons: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 12, gap: 10 },
});
