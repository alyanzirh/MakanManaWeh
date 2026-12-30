import React from 'react';
import { MessageScreen } from '../components/MessageScreen';
import { formatRadius, widerRadius } from '../constants/radius';

interface Props {
  radiusKm: number;
  onWidenRadius: () => void;
  onChangePreferences: () => void;
}

const HEADING = 'no layers.\njust plate.';

// The search worked but matched nothing, so the way forward is a wider search,
// or different answers once it can't get any wider.
export function EmptyScreen({ radiusKm, onWidenRadius, onChangePreferences }: Props) {
  const changeAnswers = { label: 'change my answers', onPress: onChangePreferences };
  if (widerRadius(radiusKm) === null) {
    return (
      <MessageScreen
        mascot="empty"
        heading={HEADING}
        body={`nothing within ${formatRadius(radiusKm)}, and that's as far as we go.`}
        action={changeAnswers}
      />
    );
  }
  return (
    <MessageScreen
      mascot="empty"
      heading={HEADING}
      body={`nothing within ${formatRadius(radiusKm)}. go a bit further?`}
      action={{ label: 'okay, go further', onPress: onWidenRadius }}
      secondaryAction={changeAnswers}
    />
  );
}
