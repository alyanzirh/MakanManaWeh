import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, SafeAreaView, StatusBar, StyleSheet, View } from 'react-native';
import * as Location from 'expo-location';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { Quicksand_500Medium, Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
// Imported per weight so the unused Grandstander weights stay out of the app bundle.
import { Grandstander_600SemiBold } from '@expo-google-fonts/grandstander/600SemiBold';
import { Grandstander_800ExtraBold } from '@expo-google-fonts/grandstander/800ExtraBold';
import { Grandstander_900Black } from '@expo-google-fonts/grandstander/900Black';
import {
  OnboardingScreen,
  PermissionScreen,
  PermissionDeniedScreen,
  SetupScreen,
  LoadingScreen,
  SpinScreen,
  ResultScreen,
  EmptyScreen,
  ErrorScreen,
} from './src/screens';
import { FadeIn } from './src/components/FadeIn';
import { useFilters } from './src/hooks/useFilters';
import { useWheel } from './src/hooks/useWheel';
import { CuisineId, Filters } from './src/types';
import { colors, componentTokens } from './src/theme/theme';

SplashScreen.preventAutoHideAsync();

type ActiveScreen = 'permission-pending' | 'setup' | 'loading' | 'spin' | 'result' | 'empty' | 'error' | 'permission-denied';

interface SearchFlowProps {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  setCuisine: (id: CuisineId) => void;
  initialScreen: ActiveScreen;
}

// Only mounted once the user has taken an action that justifies asking for
// location (tapping "allow location", or "find restaurants" having skipped
// permission) — mounting useWheel() is what triggers the OS location prompt,
// so this component's own mount timing IS the tap-gate.
function SearchFlow({ filters, setFilters, setCuisine, initialScreen }: SearchFlowProps) {
  const wheel = useWheel(filters);
  const [screen, setScreen] = useState<ActiveScreen>(initialScreen);
  const searchAttemptedRef = useRef(false);

  // "allow location" lands here first — stay put until the OS dialog has
  // actually been answered (granted, denied, or errored), so the user never
  // sees Setup appear underneath/before the permission prompt resolves.
  useEffect(() => {
    if (screen !== 'permission-pending') return;
    if (wheel.locationStatus === 'idle' || wheel.locationStatus === 'requesting') return;
    setScreen('setup');
  }, [screen, wheel.locationStatus]);

  // Drives the Loading screen: waits for location to resolve, fires the
  // search once per visit here (searchAttemptedRef, not restaurants.length
  // — a resubmit after "change preferences" still has the OLD results
  // cached, so gating on an empty list would skip re-searching entirely),
  // and routes onward when there is nothing to spin: PermissionDenied if
  // location is off for the app, Error if location or the search failed, and
  // Empty only when the search worked but matched nothing.
  useEffect(() => {
    if (screen !== 'loading') return;

    if (wheel.locationStatus === 'denied') {
      setScreen('permission-denied');
      return;
    }
    if (wheel.locationStatus === 'error') {
      setScreen('error');
      return;
    }
    if (wheel.locationStatus !== 'granted') return;

    if (!searchAttemptedRef.current) {
      if (!wheel.isLoading) {
        searchAttemptedRef.current = true;
        wheel.loadRestaurants();
      }
      return;
    }

    if (!wheel.isLoading && wheel.restaurants.length === 0) {
      setScreen(wheel.errorMessage ? 'error' : 'empty');
    }
  }, [screen, wheel.locationStatus, wheel.restaurants.length, wheel.isLoading, wheel.errorMessage, wheel.loadRestaurants]);

  // Used by both Setup's submit and Error's "try again". A failed location
  // lookup is retried too, otherwise its old error would end the new attempt.
  const handleStartSearch = useCallback(() => {
    searchAttemptedRef.current = false;
    wheel.clearResults();
    if (wheel.locationStatus === 'error') wheel.requestLocation();
    setScreen('loading');
  }, [wheel]);

  const handleSpinNow = useCallback(() => {
    wheel.reset();
    wheel.landOnReel();
    setScreen('spin');
  }, [wheel]);

  useEffect(() => {
    if (screen === 'spin' && !wheel.isSpinning && wheel.winner) {
      setScreen('result');
    }
  }, [screen, wheel.isSpinning, wheel.winner]);

  const handleSpinAgain = useCallback(() => {
    if (wheel.restaurants.length > 0) {
      wheel.reset();
      wheel.landOnReel();
      setScreen('spin');
    } else {
      searchAttemptedRef.current = false;
      setScreen('loading');
    }
  }, [wheel]);

  const handleWidenRadius = useCallback(() => {
    setFilters((prev) => ({ ...prev, radiusKm: prev.radiusKm + 3 }));
    setScreen('setup');
  }, [setFilters]);

  const handleChangeCuisine = useCallback(() => {
    setCuisine('any');
    setScreen('setup');
  }, [setCuisine]);

  const handleOpenMaps = useCallback(() => {
    if (!wheel.winner) return;
    // The place ID picks the exact branch; a name alone could open any outlet of
    // a chain. Maps still requires query, and falls back to it if the ID fails.
    const query = encodeURIComponent(wheel.winner.name);
    const placeId = encodeURIComponent(wheel.winner.id);
    const url = `https://www.google.com/maps/search/?api=1&query=${query}&query_place_id=${placeId}`;
    Linking.openURL(url);
  }, [wheel.winner]);

  // From Result and Error — Spin is a deliberate, brief, uninterruptible payoff
  // moment, so there's no way back mid-spin. Filters are left as-is (not
  // reset) since the user isn't wrong, just wants to adjust.
  const handleChangePreferences = useCallback(() => {
    setScreen('setup');
  }, []);

  // "try again" on the permission-denied screen — re-requests (harmless/
  // idempotent if still denied; picks up an external Settings change if
  // the user just came back from there) and lets the loading effect above
  // route onward once locationStatus resolves, same as the first attempt.
  const handleTryLocationAgain = useCallback(() => {
    searchAttemptedRef.current = false;
    wheel.requestLocation();
    setScreen('loading');
  }, [wheel]);

  let content: React.ReactNode;
  switch (screen) {
    case 'permission-pending':
      content = (
        <View style={styles.pendingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      );
      break;
    case 'setup':
      content = <SetupScreen filters={filters} onChangeFilters={setFilters} onSubmit={handleStartSearch} />;
      break;
    case 'loading':
      content = (
        <LoadingScreen
          radiusKm={filters.radiusKm}
          isReady={!wheel.isLoading && wheel.restaurants.length > 0}
          foundCount={wheel.restaurants.length}
          onSpinNow={handleSpinNow}
        />
      );
      break;
    case 'spin':
      content = (
        <SpinScreen
          reelItems={wheel.reelItems}
          segmentCount={componentTokens.wheel.segmentCount}
          onSpinComplete={() => setScreen('result')}
        />
      );
      break;
    case 'result':
      content =
        wheel.winner && wheel.resultNeighbors ? (
          <ResultScreen
            winner={wheel.winner}
            neighbors={wheel.resultNeighbors}
            segmentCount={componentTokens.wheel.segmentCount}
            onOpenMaps={handleOpenMaps}
            onSpinAgain={handleSpinAgain}
            onChangePreferences={handleChangePreferences}
          />
        ) : null;
      break;
    case 'empty':
      content = (
        <EmptyScreen radiusKm={filters.radiusKm} onWidenRadius={handleWidenRadius} onChangeCuisine={handleChangeCuisine} />
      );
      break;
    case 'error':
      content = (
        <ErrorScreen
          title={wheel.locationStatus === 'error' ? "can't find your location" : "that didn't work"}
          message={wheel.errorMessage ?? 'something went wrong. try again in a bit.'}
          onRetry={handleStartSearch}
          onChangePreferences={handleChangePreferences}
        />
      );
      break;
    case 'permission-denied':
      content = <PermissionDeniedScreen onTryAgain={handleTryLocationAgain} />;
      break;
    default:
      content = null;
  }

  return <FadeIn key={screen}>{content}</FadeIn>;
}

// Owns filters (safe to use before useWheel exists) and decides when it's
// time to mount SearchFlow — either "allow location" was tapped, or "find
// restaurants" was tapped having skipped permission. Either way, the OS
// location prompt only fires once SearchFlow (and therefore useWheel/
// useLocation) actually mounts, not before.
function MainFlow() {
  const { filters, setFilters, setCuisine } = useFilters();
  const [wheelActive, setWheelActive] = useState(false);
  const [preActiveScreen, setPreActiveScreen] = useState<'checking' | 'permission' | 'setup'>('checking');
  const [initialActiveScreen, setInitialActiveScreen] = useState<ActiveScreen>('setup');

  // getForegroundPermissionsAsync only reads the current status — unlike
  // useLocation's requestForegroundPermissionsAsync, it never shows the OS
  // dialog — so this lets returning users (who already granted location
  // last time) skip straight past Permission instead of seeing it again.
  useEffect(() => {
    let cancelled = false;
    Location.getForegroundPermissionsAsync()
      .then(({ status }) => {
        if (cancelled) return;
        if (status === 'granted') {
          setInitialActiveScreen('setup');
          setWheelActive(true);
        } else {
          setPreActiveScreen('permission');
        }
      })
      .catch(() => {
        if (!cancelled) setPreActiveScreen('permission');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAllow = useCallback(() => {
    setInitialActiveScreen('permission-pending');
    setWheelActive(true);
  }, []);

  const handleSkipPermission = useCallback(() => {
    setPreActiveScreen('setup');
  }, []);

  const handlePreActiveSetupSubmit = useCallback(() => {
    setInitialActiveScreen('loading');
    setWheelActive(true);
  }, []);

  if (!wheelActive) {
    let content: React.ReactNode;
    if (preActiveScreen === 'checking') {
      content = (
        <View style={styles.pendingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      );
    } else if (preActiveScreen === 'permission') {
      content = <PermissionScreen onAllow={handleAllow} onSkip={handleSkipPermission} />;
    } else {
      content = <SetupScreen filters={filters} onChangeFilters={setFilters} onSubmit={handlePreActiveSetupSubmit} />;
    }
    return <FadeIn key={preActiveScreen}>{content}</FadeIn>;
  }

  return (
    <FadeIn key="active">
      <SearchFlow filters={filters} setFilters={setFilters} setCuisine={setCuisine} initialScreen={initialActiveScreen} />
    </FadeIn>
  );
}

export default function App() {
  const [pastOnboarding, setPastOnboarding] = useState(false);
  const [fontsLoaded] = useFonts({
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    Quicksand_500Medium,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
    Grandstander_600SemiBold,
    Grandstander_800ExtraBold,
    Grandstander_900Black,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <FadeIn key={pastOnboarding ? 'main' : 'onboarding'}>
        {pastOnboarding ? <MainFlow /> : <OnboardingScreen onDone={() => setPastOnboarding(true)} />}
      </FadeIn>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.cream },
  pendingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
});
