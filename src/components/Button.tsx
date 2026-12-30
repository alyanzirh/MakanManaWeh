import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, onColor, text } from '../theme/theme';

interface Props {
  label: string;
  onPress: () => void;
  // slab: full-width band along the bottom of a screen, one per screen
  // pill: main action where several buttons sit together
  // outline: second choice next to a pill
  // link: quiet way out, such as "change my answers"
  kind?: 'slab' | 'pill' | 'outline' | 'link';
  // Only slab and pill are filled, so only they use this.
  tone?: 'magenta' | 'pandan';
}

export function Button({ label, onPress, kind = 'pill', tone = 'magenta' }: Props) {
  const filled = kind === 'slab' || kind === 'pill';
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[kind],
        filled && { backgroundColor: colors[tone] },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, labelStyles[kind], { color: filled ? onColor[tone] : colors.plum }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Grandstander sits high in its line, so a little top padding centres it.
  // Heights are minimums, so buttons grow with the phone's text size.
  base: { alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  slab: { minHeight: 104, paddingTop: 8 },
  pill: { minHeight: 58, paddingTop: 5, borderRadius: 99 },
  outline: {
    minHeight: 54,
    paddingTop: 4,
    borderRadius: 99,
    borderWidth: 3,
    borderColor: colors.plum,
    backgroundColor: colors.coconut,
  },
  link: { minHeight: 48, paddingTop: 3 },
  pressed: { opacity: 0.8 },
  label: { textAlign: 'center' },
});

const labelStyles = StyleSheet.create({
  slab: text.slabButton,
  pill: text.pillButton,
  outline: { ...text.layer, fontSize: 19, lineHeight: 22 },
  link: { ...text.layer, textDecorationLine: 'underline' },
});
