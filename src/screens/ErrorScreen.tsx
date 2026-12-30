import React from 'react';
import { MessageScreen } from '../components/MessageScreen';

interface Props {
  // What broke: getting a position, or searching for restaurants.
  problem: 'location' | 'search';
  message: string;
  onRetry: () => void;
  onChangePreferences: () => void;
}

// Something broke (no connection, no GPS fix, search service down). Distinct
// from Empty, where the search worked but nothing matched: here the same
// filters may well succeed on a second try, so Retry is the main action.
export function ErrorScreen({ problem, message, onRetry, onChangePreferences }: Props) {
  const isLocation = problem === 'location';
  return (
    <MessageScreen
      mascot={isLocation ? 'lost' : 'collapsed'}
      pink={isLocation ? 'mascot' : 'heading'}
      heading={isLocation ? 'where are\nwe, ah?' : 'aiyo, it\ncollapsed.'}
      body={message}
      action={{ label: 'try again', onPress: onRetry }}
      secondaryAction={{ label: 'change my answers', onPress: onChangePreferences }}
    />
  );
}
