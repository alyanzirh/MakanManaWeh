import { Platform } from 'react-native';
import { CUISINE_PLACE_TYPES } from '../constants/cuisines';
import { CuisineId, Restaurant } from '../types';

const PLACES_NEARBY_URL = 'https://places.googleapis.com/v1/places:searchNearby';
const REQUEST_TIMEOUT_MS = 15000;
// Nearby Search returns at most 20 places per request, and the radius at most 50 km.
const MAX_RESULTS_PER_REQUEST = 20;
const MAX_RADIUS_METERS = 50000;

// currentOpeningHours.openNow makes every request bill as the Enterprise SKU
// (1,000 free/month vs Pro's 5,000), which is the price of never suggesting a
// place that is shut right now. Only that one sub-field is requested, not the
// full weekly schedule. Keep a daily quota on the key so overage can't run up.
const FIELD_MASK =
  'places.id,places.displayName,places.formattedAddress,places.location,places.primaryTypeDisplayName,' +
  'places.businessStatus,places.currentOpeningHours.openNow';

type BusinessStatus = 'OPERATIONAL' | 'CLOSED_TEMPORARILY' | 'CLOSED_PERMANENTLY' | 'BUSINESS_STATUS_UNSPECIFIED';

// Decides whether a place should be offered at all, based on what Google
// reports about it. Places closed for good, for now, or at this hour ruin the
// whole point of the suggestion, so they must never reach the stack.
// openNow is undefined when Google has no opening hours listed for the place.
function isSuggestable(status: BusinessStatus | undefined, openNow: boolean | undefined): boolean {
  if (status !== 'OPERATIONAL') return false;
  return openNow !== false;
}

// The API key is restricted to this Android app, so Android requests must say
// which app they come from (iOS/other requests are not restricted).
const ANDROID_PACKAGE = 'com.anmsarchives.makanmanaweh';
const ANDROID_CERT_SHA1 = '7B3C2C21B9C20EBAB5274D28B2BDAC07D1AC489C';

interface SearchParams {
  latitude: number;
  longitude: number;
  radiusKm: number;
  cuisines: CuisineId[];
}

interface PlacesResponse {
  places?: {
    id?: string;
    displayName?: { text?: string };
    formattedAddress?: string;
    location?: { latitude?: number; longitude?: number };
    primaryTypeDisplayName?: { text?: string };
    businessStatus?: BusinessStatus;
    currentOpeningHours?: { openNow?: boolean };
  }[];
}

// Thrown only when the search itself failed. Finding nothing is a successful
// search and returns an empty list, so callers can tell the two apart.
export class RestaurantSearchError extends Error {}

function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function placeTypesFor(cuisines: CuisineId[]): string[] {
  const ids = cuisines.length === 0 || cuisines.includes('any') ? (['any'] as CuisineId[]) : cuisines;
  return Array.from(new Set(ids.flatMap((id) => CUISINE_PLACE_TYPES[id])));
}

// Everything suggestable in range, nearest first, up to Google's limit. Callers
// choose how many to use.
export async function searchRestaurants(params: SearchParams): Promise<Restaurant[]> {
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    throw new RestaurantSearchError("the restaurant search isn't set up yet (missing API key).");
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Goog-Api-Key': apiKey,
    'X-Goog-FieldMask': FIELD_MASK,
  };
  if (Platform.OS === 'android') {
    headers['X-Android-Package'] = ANDROID_PACKAGE;
    headers['X-Android-Cert'] = ANDROID_CERT_SHA1;
  }

  const body = {
    includedTypes: placeTypesFor(params.cuisines),
    // Always the full page: it costs the same, and some get dropped as closed.
    maxResultCount: MAX_RESULTS_PER_REQUEST,
    // Not DISTANCE: that returns the closest 20, so in a busy area a bigger
    // radius would change nothing.
    rankPreference: 'POPULARITY',
    locationRestriction: {
      circle: {
        center: { latitude: params.latitude, longitude: params.longitude },
        radius: Math.min(params.radiusKm * 1000, MAX_RADIUS_METERS),
      },
    },
  };

  // A request that never answers would leave the Loading screen spinning
  // forever, so give up after a fixed time and surface it as an error.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  // The body is read inside the same try so the timeout covers it too: a
  // response can send its headers and then stall.
  let response: Response;
  let json: PlacesResponse = {};
  try {
    response = await fetch(PLACES_NEARBY_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (response.ok) json = await response.json();
  } catch (error) {
    throw new RestaurantSearchError(
      controller.signal.aborted
        ? 'the restaurant search took too long. check your connection and try again.'
        : "we can't reach the restaurant search. check your connection and try again."
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new RestaurantSearchError(
      response.status === 429
        ? 'the restaurant search is busy right now. try again in a bit.'
        : `the restaurant search didn't work (status ${response.status}).`
    );
  }

  const results: Restaurant[] = [];
  for (const place of json.places ?? []) {
    const name = place.displayName?.text;
    const lat = place.location?.latitude;
    const lon = place.location?.longitude;
    if (!place.id || !name || typeof lat !== 'number' || typeof lon !== 'number') continue;
    if (!isSuggestable(place.businessStatus, place.currentOpeningHours?.openNow)) continue;

    results.push({
      id: place.id,
      name,
      category: place.primaryTypeDisplayName?.text,
      latitude: lat,
      longitude: lon,
      address: place.formattedAddress || undefined,
      distanceMeters: haversineMeters(params.latitude, params.longitude, lat, lon),
    });
  }

  results.sort((a, b) => a.distanceMeters - b.distanceMeters);
  return results;
}
