import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, Tone } from '../theme/theme';

interface Props {
  tone: Tone;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

// One full-width band of colour. Screens are built by stacking these with no
// gaps, like the kuih. Text inside should use onColor[tone].
export function Layer({ tone, style, children }: Props) {
  return <View style={[styles.layer, { backgroundColor: colors[tone] }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  layer: { alignSelf: 'stretch', justifyContent: 'center', paddingHorizontal: 24 },
});
