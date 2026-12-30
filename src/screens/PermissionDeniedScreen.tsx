import React, { useEffect, useState } from 'react';
import { AppState, Linking, Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import * as Location from 'expo-location';
import { Button } from '../components/Button';
import { Layer } from '../components/Layer';
import { Mascot } from '../components/Mascot';
import { colors, text } from '../theme/theme';

interface Props {
  onTryAgain: () => void;
}

// "open settings" lands on this app's own page, where Android keeps location
// one level further down than iOS. The last step quotes each phone's wording.
const STEPS = Platform.select({
  ios: ['open settings', 'tap location', 'choose “while using the app”'],
  android: ['open settings', 'tap permissions, then location', 'choose “allow only while using the app”'],
  default: ["open your browser's settings for this site", 'allow location', 'come back and try again'],
});

// Distinct from Empty — the cause (permission, not zero search results) and
// the fix (Settings, not widening the radius/cuisine) are both different.
// Once denied, requestForegroundPermissionsAsync can never re-show the OS
// dialog, so Settings is the only real way forward. On web there is no
// settings page to open (Linking.openSettings doesn't exist there), and the
// browser may ask again once the site is unblocked, so offer a retry instead.
//
// The granted state is detected automatically (polling the non-prompting
// getForegroundPermissionsAsync every 2s, plus a one-time
// requestForegroundPermissionsAsync check whenever the app returns to the
// foreground — the latter catches Expo Go's own per-"experience" consent
// relay, which sits on top of the OS-level grant when testing in Expo Go
// specifically, not in a standalone build).
export function PermissionDeniedScreen({ onTryAgain }: Props) {
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let pollTimer: ReturnType<typeof setInterval> | undefined;

    const applyStatus = (status: string) => {
      if (cancelled || status !== 'granted') return;
      setGranted(true);
      if (pollTimer) clearInterval(pollTimer);
    };

    const pollCheck = () => {
      Location.getForegroundPermissionsAsync()
        .then(({ status }) => applyStatus(status))
        .catch(() => {});
    };

    // Only on foreground-return, and only once per return — request() can
    // show the real OS/Expo-Go dialog if status is still undetermined, so
    // this must not run on a tight interval like pollCheck does.
    const foregroundCheck = () => {
      Location.requestForegroundPermissionsAsync()
        .then(({ status }) => applyStatus(status))
        .catch(() => {});
    };

    pollCheck();
    pollTimer = setInterval(pollCheck, 2000);
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') foregroundCheck();
    });

    return () => {
      cancelled = true;
      if (pollTimer) clearInterval(pollTimer);
      subscription.remove();
    };
  }, []);

  const { height } = useWindowDimensions();
  const mascotSize = Math.min(200, height * 0.22);

  if (granted) {
    return (
      <View style={styles.container}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} alwaysBounceVertical={false}>
          <Layer tone="pink" style={styles.mascot}>
            <Mascot variant="happy" size={mascotSize} />
          </Layer>
          <Text role="heading" aria-live="polite" style={styles.heading}>
            {'ha! there\nyou are.'}
          </Text>
          <Text style={styles.body}>location is on. now, about that food.</Text>
        </ScrollView>
        <Button kind="slab" tone="pandan" label="let's eat" onPress={onTryAgain} />
      </View>
    );
  }

  const isWeb = Platform.OS === 'web';
  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} alwaysBounceVertical={false}>
        <View style={styles.mascot}>
          <Mascot variant="blindfold" size={mascotSize} />
        </View>
        <Text role="heading" style={styles.heading}>
          {"eh, can't\nsee you."}
        </Text>
        {STEPS.map((step, i) => (
          <Layer key={step} tone={i % 2 ? 'coconut' : 'pink'} style={styles.step}>
            <Text style={styles.stepNumber}>{i + 1}</Text>
            <Text style={styles.stepText}>{step}</Text>
          </Layer>
        ))}
      </ScrollView>
      <Button
        kind="slab"
        label={isWeb ? 'try again' : 'open settings'}
        onPress={isWeb ? onTryAgain : () => Linking.openSettings()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.coconut },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  mascot: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 20 },
  heading: { ...text.title, fontSize: 44, lineHeight: 46, color: colors.magenta, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 14 },
  body: { ...text.body, color: colors.plum, paddingHorizontal: 24, paddingTop: 4, paddingBottom: 28 },
  step: { minHeight: 72, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 12, paddingVertical: 8 },
  stepNumber: { ...text.title, fontSize: 32, lineHeight: 36, minWidth: 28, color: colors.plum },
  stepText: { ...text.body, flex: 1, fontSize: 19, lineHeight: 23, color: colors.plum },
});
