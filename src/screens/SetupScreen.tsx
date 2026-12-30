import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { Layer } from '../components/Layer';
import { Mascot } from '../components/Mascot';
import { CUISINE_OPTIONS } from '../constants/cuisines';
import { LAYER_CAPS } from '../constants/layerCaps';
import { formatRadius, LAST_STOP, radiusAtStop, stopForRadius, travelTime } from '../constants/radius';
import { Filters, WheelSize } from '../types';
import { colors, onColor, text, Tone } from '../theme/theme';

interface Props {
  filters: Filters;
  onChangeFilters: (filters: Filters) => void;
  onSubmit: () => void;
}

const WHEEL_SIZES: WheelSize[] = ['few', 'some', 'lots'];

interface QuestionProps {
  tone: Tone;
  title: string;
  // The current answer, for controls that don't spell it out themselves.
  answer?: string;
  children: React.ReactNode;
}

function Question({ tone, title, answer, children }: QuestionProps) {
  return (
    <Layer tone={tone} style={styles.question}>
      <View style={styles.titleRow}>
        <Text role="heading" style={[text.question, styles.title, { color: onColor[tone] }]}>
          {title}
        </Text>
        {answer ? <Text style={[text.question, { color: onColor[tone] }]}>{answer}</Text> : null}
      </View>
      {children}
    </Layer>
  );
}

export function SetupScreen({ filters, onChangeFilters, onSubmit }: Props) {
  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} alwaysBounceVertical={false}>
        <View style={styles.header}>
          <Mascot variant="setupIcon" size={76} />
          <Text role="heading" style={styles.heading}>
            {'okay,\nbe honest.'}
          </Text>
        </View>

        <Question tone="pink" title="how far, really?" answer={formatRadius(filters.radiusKm)}>
          <Slider
            aria-label="how far"
            // moves between the stops in radius.ts, which aren't evenly spaced
            minimumValue={0}
            maximumValue={LAST_STOP}
            step={1}
            value={stopForRadius(filters.radiusKm)}
            onValueChange={(stop) => onChangeFilters({ ...filters, radiusKm: radiusAtStop(stop) })}
            minimumTrackTintColor={colors.magenta}
            maximumTrackTintColor={colors.coconut}
            thumbTintColor={colors.magenta}
            style={styles.slider}
          />
          <Text aria-live="polite" style={styles.travel}>
            {travelTime(filters.radiusKm)} at most
          </Text>
        </Question>

        <Question tone="coconut" title="craving apa?">
          <View role="radiogroup" aria-label="craving apa?" style={styles.cuisines}>
            {CUISINE_OPTIONS.map(({ id, label }) => (
              <Chip
                key={id}
                label={label}
                selected={filters.cuisine === id}
                onPress={() => onChangeFilters({ ...filters, cuisine: id })}
              />
            ))}
          </View>
        </Question>

        <Question tone="pink" title="how many layers?" answer={`up to ${LAYER_CAPS[filters.wheelSize]}`}>
          <View role="radiogroup" aria-label="how many layers?" style={styles.sizes}>
            {WHEEL_SIZES.map((size) => (
              <Chip
                key={size}
                stretch
                label={size}
                selected={filters.wheelSize === size}
                onPress={() => onChangeFilters({ ...filters, wheelSize: size })}
              />
            ))}
          </View>
        </Question>
      </ScrollView>
      {/* outside the scroll area, so it is always in reach */}
      <Button kind="slab" tone="pandan" label="find my food" onPress={onSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.coconut },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 24, paddingVertical: 20 },
  heading: { ...text.title, flex: 1, fontSize: 34, lineHeight: 36, color: colors.magenta },
  // The three questions share whatever height is left over.
  question: { flexGrow: 1, gap: 10, paddingVertical: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  title: { flex: 1 },
  slider: { width: '100%', height: 44 },
  // tucked under the slider, which has empty space around its track
  travel: { ...text.layer, color: colors.plum, marginTop: -8 },
  cuisines: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sizes: { flexDirection: 'row', gap: 10 },
});
