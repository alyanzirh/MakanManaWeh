import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Button } from '../components/Button';
import { Layer } from '../components/Layer';
import { Mascot } from '../components/Mascot';
import { formatDistance } from '../format';
import { Restaurant } from '../types';
import { colors, onColor, text, Tone } from '../theme/theme';

interface Props {
  winner: Restaurant;
  // Where else to go if the winner is full, best first. Can be empty.
  backups: Restaurant[];
  onOpenMaps: (restaurant: Restaurant) => void;
  onSpinAgain: () => void;
  onChangePreferences: () => void;
}

// Shorter screens show one backup, so the winner keeps most of the room.
const TALL_SCREEN = 700;
// Names longer than this get smaller type, to stay clear of the mascot.
const LONG_NAME = 24;

interface BackupProps {
  restaurant: Restaurant;
  tone: Tone;
  onPress: () => void;
}

function Backup({ restaurant, tone, onPress }: BackupProps) {
  const color = onColor[tone];
  return (
    <Pressable
      role="button"
      aria-label={`open ${restaurant.name} in maps`}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Layer tone={tone} style={styles.backup}>
        <Text style={[text.layer, styles.grow, { color }]} numberOfLines={1}>
          {restaurant.name}
        </Text>
        <Text style={[text.caption, { color }]}>{formatDistance(restaurant.distanceMeters)}</Text>
        <Svg width={12} height={18} viewBox="0 0 12 18">
          <Path d="M2 2 L10 9 L2 16" stroke={color} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </Layer>
    </Pressable>
  );
}

export function ResultScreen({ winner, backups, onOpenMaps, onSpinAgain, onChangePreferences }: Props) {
  const { height } = useWindowDimensions();
  const shownBackups = backups.slice(0, height >= TALL_SCREEN ? 2 : 1);
  const meta = [winner.category, formatDistance(winner.distanceMeters)].filter(Boolean).join(' · ');

  return (
    // Fills the screen, and only scrolls if large text makes it too tall.
    <ScrollView style={styles.container} contentContainerStyle={styles.content} alwaysBounceVertical={false}>
      <Text role="heading" style={styles.heading}>
        {'this layer.\nno take-backs.'}
      </Text>

      <Layer tone="pandan" style={styles.winner}>
        <View style={styles.grow}>
          <Text style={[styles.winnerName, winner.name.length > LONG_NAME && styles.longName]} numberOfLines={5}>
            {winner.name}
          </Text>
          <Text style={styles.winnerMeta}>{meta}</Text>
        </View>
        <Mascot size={108} />
      </Layer>

      {shownBackups.length > 0 ? (
        <View style={styles.backups}>
          <Layer tone="pink" style={styles.backupsTitle}>
            <Text style={styles.backupsTitleText}>okay, only if it's full:</Text>
          </Layer>
          {shownBackups.map((restaurant, i) => (
            <Backup
              key={restaurant.id}
              restaurant={restaurant}
              tone={i % 2 ? 'coconut' : 'pink'}
              onPress={() => onOpenMaps(restaurant)}
            />
          ))}
        </View>
      ) : null}

      <View style={styles.buttons}>
        <Button label="jom, open maps" onPress={() => onOpenMaps(winner)} />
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
  winner: {
    flexGrow: 1,
    minHeight: 140,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingRight: 20,
  },
  winnerName: { ...text.title, fontSize: 36, lineHeight: 38, color: colors.coconut },
  longName: { fontSize: 25, lineHeight: 28 },
  winnerMeta: { ...text.body, fontSize: 18, lineHeight: 22, color: colors.coconut, marginTop: 8 },
  // the edge keeps a plain last row from running into the buttons
  backups: { borderBottomWidth: 3, borderBottomColor: colors.pink },
  backupsTitle: { paddingTop: 16, paddingBottom: 2 },
  backupsTitleText: { ...text.question, fontSize: 20, lineHeight: 24, color: onColor.pink },
  backup: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 12, paddingTop: 3 },
  pressed: { opacity: 0.7 },
  buttons: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 12, gap: 10 },
});
