import { useCallback, useState } from 'react';
import { CuisineId, Filters, Restaurant } from '../types';
import { componentTokens } from '../theme/theme';
import { RestaurantSearchError, searchRestaurants } from '../services/restaurantSearch';
import { useLocation } from './useLocation';

export interface ReelNeighbors {
  // Display order top-to-bottom: before[0] is furthest above the winner,
  // before[1] sits directly above it; after[0] sits directly below,
  // after[1] is furthest below. A slot is null when there aren't enough
  // other restaurants to fill it.
  before: [Restaurant | null, Restaurant | null];
  after: [Restaurant | null, Restaurant | null];
}

// Fills the slots closest to the winner first, wrapping around the list, and
// never uses a restaurant twice.
function pickNeighbors(items: Restaurant[], winnerIndex: number): ReelNeighbors {
  const n = items.length;
  const used = new Set([winnerIndex]);
  const take = (offset: number): Restaurant | null => {
    const index = (((winnerIndex + offset) % n) + n) % n;
    if (used.has(index)) return null;
    used.add(index);
    return items[index];
  };
  const above = take(-1);
  const below = take(1);
  const farAbove = take(-2);
  const farBelow = take(2);
  return { before: [farAbove, above], after: [below, farBelow] };
}

// Mounting this hook is what triggers useLocation's permission prompt (it
// requests on mount and can't be changed) — callers should only mount this
// once the user has taken an action that justifies asking for location.
export function useWheel(filters: Filters) {
  const location = useLocation();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [winner, setWinner] = useState<Restaurant | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [reelItems, setReelItems] = useState<Restaurant[]>([]);
  const [resultNeighbors, setResultNeighbors] = useState<ReelNeighbors | null>(null);

  const loadRestaurants = useCallback(async () => {
    if (!location.coords) {
      setSearchError('still waiting for your location…');
      return;
    }
    setIsLoading(true);
    setSearchError(null);
    setWinner(null);
    setResultNeighbors(null);
    try {
      const results = await searchRestaurants({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        radiusKm: filters.radiusKm,
        cuisines: filters.cuisine === 'any' ? (['any'] as CuisineId[]) : [filters.cuisine],
        maxResults: componentTokens.sizeCaps[filters.wheelSize],
      });
      setRestaurants(results);
    } catch (error) {
      setRestaurants([]);
      setSearchError(
        error instanceof RestaurantSearchError
          ? error.message
          : 'something went wrong while searching for restaurants.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [location.coords, filters]);

  const landOnReel = useCallback(() => {
    const items = restaurants;
    const n = items.length;
    if (n === 0) return;

    const targetIndex = Math.floor(Math.random() * n);
    const neighbors = pickNeighbors(items, targetIndex);

    setReelItems(items);
    setWinner(null);
    setResultNeighbors(null);
    setIsSpinning(true);

    setTimeout(() => {
      setWinner(items[targetIndex]);
      setResultNeighbors(neighbors);
      setIsSpinning(false);
    }, 3000);
  }, [restaurants]);

  const reset = useCallback(() => {
    setWinner(null);
    setResultNeighbors(null);
  }, []);

  // For starting a genuinely fresh search (e.g. after changing filters and
  // resubmitting) — unlike reset(), this also drops the cached restaurant
  // list so stale results can't briefly (or permanently, if a caller forgot
  // to re-trigger loadRestaurants) be mistaken for the new search's results.
  const clearResults = useCallback(() => {
    setRestaurants([]);
    setWinner(null);
    setResultNeighbors(null);
    setSearchError(null);
  }, []);

  return {
    restaurants,
    isLoading,
    errorMessage: searchError ?? location.errorMessage,
    winner,
    isSpinning,
    reelItems,
    resultNeighbors,
    loadRestaurants,
    landOnReel,
    reset,
    clearResults,
    locationStatus: location.status,
    requestLocation: location.requestLocation,
  };
}
