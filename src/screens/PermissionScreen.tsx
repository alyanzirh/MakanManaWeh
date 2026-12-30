import React from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Button } from '../components/Button';
import { Layer } from '../components/Layer';
import { Mascot } from '../components/Mascot';
import { colors, onColor, text } from '../theme/theme';

interface Props {
  onAllow: () => void;
  onSkip: () => void;
}

// Explains why before the phone shows its own prompt. The button says
// "continue", not "allow", because the real choice is made in that prompt.
export function PermissionScreen({ onAllow, onSkip }: Props) {
  const { height } = useWindowDimensions();
  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} alwaysBounceVertical={false}>
        <View style={styles.mascot}>
          <Mascot variant="permission" size={Math.min(210, height * 0.25)} />
        </View>
        <Layer tone="pink" style={styles.headingLayer}>
          <Text role="heading" style={styles.heading}>
            {'okay, but\nwhere are you?'}
          </Text>
        </Layer>
        <Text style={styles.body}>we use your location to find food nearby, and only while the app is open.</Text>
      </ScrollView>
      <Button kind="slab" label="continue" onPress={onAllow} />
      <Button kind="link" label="maybe later" onPress={onSkip} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.coconut },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  mascot: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 },
  headingLayer: { paddingTop: 24, paddingBottom: 16 },
  heading: { ...text.title, color: onColor.pink },
  body: { ...text.body, color: colors.plum, paddingHorizontal: 24, paddingTop: 22, paddingBottom: 20 },
});
