import React from 'react';
import { MessageScreen } from '../components/MessageScreen';

interface Props {
  onAllow: () => void;
  onSkip: () => void;
}

// Explains why before the phone shows its own prompt. The button says
// "continue", not "allow", because the real choice is made in that prompt.
export function PermissionScreen({ onAllow, onSkip }: Props) {
  return (
    <MessageScreen
      mascot="permission"
      heading={'okay, but\nwhere are you?'}
      body="we use your location to find food nearby, and only while the app is open."
      action={{ label: 'continue', onPress: onAllow }}
      secondaryAction={{ label: 'maybe later', onPress: onSkip }}
    />
  );
}
