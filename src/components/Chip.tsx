import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, text } from '../theme/theme';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  // Share a row's width equally instead of fitting the label.
  stretch?: boolean;
}

// One option out of a set where exactly one is picked. Put the set in a View
// with role="radiogroup" so screen readers announce it as one question.
export function Chip({ label, selected, onPress, stretch = false }: Props) {
  return (
    <Pressable
      role="radio"
      aria-checked={selected}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        stretch && styles.stretch,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 3,
    paddingHorizontal: 16,
    borderRadius: 99,
    borderWidth: 3,
    borderColor: colors.plum,
    backgroundColor: colors.coconut,
  },
  selected: { borderColor: colors.magenta, backgroundColor: colors.magenta },
  stretch: { flex: 1, paddingHorizontal: 8 },
  pressed: { opacity: 0.8 },
  label: { ...text.layer, color: colors.plum },
  selectedLabel: { color: colors.coconut },
});
