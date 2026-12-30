import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

type LocationStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'error';

interface LocationState {
  coords: { latitude: number; longitude: number } | null;
  status: LocationStatus;
  errorMessage: string | null;
}

const LOCATION_TIMEOUT_MS = 12000;
// Older than this and the user may have travelled, so a last known position
// could suggest restaurants in the wrong place.
const LAST_KNOWN_MAX_AGE_MS = 30 * 60 * 1000;

// getCurrentPositionAsync has no timeout option and can wait forever without a
// GPS fix, so race it against a timer. The request itself can't be cancelled;
// a fix that arrives after the timer wins is ignored.
async function getPosition(): Promise<Location.LocationObject | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), LOCATION_TIMEOUT_MS);
  });
  try {
    const current = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      timeout,
    ]);
    return current ?? (await Location.getLastKnownPositionAsync({ maxAge: LAST_KNOWN_MAX_AGE_MS }));
  } finally {
    clearTimeout(timer);
  }
}

export function useLocation() {
  const [state, setState] = useState<LocationState>({
    coords: null,
    status: 'idle',
    errorMessage: null,
  });

  const requestLocation = useCallback(async () => {
    setState((prev) => ({ ...prev, status: 'requesting', errorMessage: null }));
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setState({
          coords: null,
          status: 'denied',
          errorMessage: 'location access is off. enable it in Settings to find nearby restaurants.',
        });
        return;
      }
      const position = await getPosition();
      if (!position) throw new Error('No location fix available');
      setState({
        coords: {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        },
        status: 'granted',
        errorMessage: null,
      });
    } catch {
      // The underlying error is technical, so show our own wording instead.
      setState({
        coords: null,
        status: 'error',
        errorMessage: 'make sure location is turned on, or move somewhere with a clearer signal, then try again.',
      });
    }
  }, []);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  return { ...state, requestLocation };
}
