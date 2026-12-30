import React from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Button } from './Button';
import { Layer } from './Layer';
import { Mascot, MascotVariant } from './Mascot';
import { colors, text } from '../theme/theme';

interface Action {
  label: string;
  onPress: () => void;
}

interface Props {
  mascot: MascotVariant;
  heading: string;
  body: string;
  // Which of the two gets the pink layer; the other stays plain.
  pink?: 'heading' | 'mascot';
  action: Action;
  actionTone?: 'magenta' | 'pandan';
  secondaryAction?: Action;
}

// Lines this short fit in the bigger size, even on narrow phones.
const SHORT_LINE = 12;

// The layout for screens that say one thing and offer one main way forward:
// mascot, heading, a line of explanation, then the buttons.
export function MessageScreen({
  mascot,
  heading,
  body,
  pink = 'heading',
  action,
  actionTone = 'magenta',
  secondaryAction,
}: Props) {
  const { height } = useWindowDimensions();
  const mascotSize = Math.min(210, height * 0.25);
  const isShort = heading.split('\n').every((line) => line.length <= SHORT_LINE);
  const pinkHeading = pink === 'heading';

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} alwaysBounceVertical={false}>
        <Layer tone={pinkHeading ? 'coconut' : 'pink'} style={styles.mascot}>
          {/* the collapsed mascot is drawn wider, with its layers sticking out */}
          <Mascot variant={mascot} size={mascot === 'collapsed' ? mascotSize * 1.35 : mascotSize} />
        </Layer>
        <Layer tone={pinkHeading ? 'pink' : 'coconut'} style={styles.headingLayer}>
          <Text
            role="heading"
            // some of these replace another message in place, so say so
            aria-live="polite"
            style={[text.title, isShort && styles.bigHeading, { color: pinkHeading ? colors.plum : colors.magenta }]}
          >
            {heading}
          </Text>
        </Layer>
        <Text style={[styles.body, pinkHeading && styles.bodyBelowPink]}>{body}</Text>
      </ScrollView>
      <Button kind="slab" tone={actionTone} label={action.label} onPress={action.onPress} />
      {secondaryAction ? (
        <Button kind="link" label={secondaryAction.label} onPress={secondaryAction.onPress} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.coconut },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  mascot: { flexGrow: 1, alignItems: 'center', paddingVertical: 20 },
  headingLayer: { paddingTop: 24, paddingBottom: 16 },
  bigHeading: { fontSize: 44, lineHeight: 46 },
  body: { ...text.body, color: colors.plum, paddingHorizontal: 24, paddingBottom: 22 },
  bodyBelowPink: { paddingTop: 22 },
});
