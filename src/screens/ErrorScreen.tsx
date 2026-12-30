import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Mascot } from '../components/Mascot';
import { colors } from '../theme/theme';

interface Props {
  title: string;
  message: string;
  onRetry: () => void;
  onChangePreferences: () => void;
}

// Something broke (no connection, no GPS fix, search service down). Distinct
// from Empty, where the search worked but nothing matched: here the same
// filters may well succeed on a second try, so Retry is the main action.
export function ErrorScreen({ title, message, onRetry, onChangePreferences }: Props) {
  return (
    <View style={styles.container}>
      <Mascot variant="empty" size={140} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{message}</Text>
      <Pressable style={styles.button} onPress={onRetry}>
        <Text style={styles.buttonText}>try again</Text>
      </Pressable>
      <Pressable onPress={onChangePreferences} hitSlop={8}>
        <Text style={styles.linkText}>change preferences</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream, padding: 24 },
  title: { fontFamily: 'Fredoka_700Bold', fontSize: 17, color: colors.ink, textAlign: 'center', marginBottom: 8 },
  subtitle: { fontFamily: 'Quicksand_500Medium', fontSize: 12, color: colors.bodyTextOnCream, textAlign: 'center', maxWidth: 220, marginBottom: 24 },
  button: { backgroundColor: colors.primary, borderRadius: 99, paddingVertical: 13, paddingHorizontal: 32, marginBottom: 10 },
  buttonText: { fontFamily: 'Quicksand_700Bold', color: colors.white, fontSize: 14 },
  linkText: { fontFamily: 'Quicksand_700Bold', color: colors.textMuted, fontSize: 12 },
});
