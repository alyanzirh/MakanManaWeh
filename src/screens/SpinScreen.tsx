import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { PeelStack } from '../components/PeelStack';
import { Restaurant } from '../types';
import { colors, text } from '../theme/theme';

interface Props {
  layers: Restaurant[];
  peeledIds: string[];
  onSkip: () => void;
}

// Shows the peeling but doesn't run it: usePeel owns the timing, and App moves
// on to Result once it reports that peeling is over.
export function SpinScreen({ layers, peeledIds, onSkip }: Props) {
  const layersLeft = layers.length - peeledIds.length;
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>{layersLeft > 1 ? `${layersLeft} layers left` : 'this one.'}</Text>
        {/* nothing left to skip once the winner is showing */}
        {layersLeft > 1 ? <Button kind="link" label="just tell me" onPress={onSkip} /> : null}
      </View>
      <PeelStack layers={layers} peeledIds={peeledIds} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.coconut },
  // The link brings its own side padding, so it has none here.
  header: { minHeight: 96, flexDirection: 'row', alignItems: 'center', paddingTop: 4, paddingLeft: 24 },
  heading: { ...text.title, flex: 1, fontSize: 25, lineHeight: 28, color: colors.magenta },
});
