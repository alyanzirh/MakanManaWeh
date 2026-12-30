// The search distances on offer, sized for a one-hour lunch: about 40 minutes
// to order and eat leaves roughly 10 minutes of travel each way. The first
// three are walks, the rest are drives. Uneven on purpose, because 200 m
// matters on foot and hardly at all by car.
//
// Distances are straight lines. The travel times are rough, for the furthest
// place in range: routes about 30% longer, walking at 4.8 km/h, driving at city
// speed plus a few minutes to park.
const RADIUS_STOPS = [
  { km: 0.3, travel: '5 min walk' },
  { km: 0.5, travel: '8 min walk' },
  { km: 1, travel: '15 min walk' },
  { km: 2, travel: '10 min drive' },
  { km: 3, travel: '15 min drive' },
  { km: 5, travel: '20 min drive' },
] as const;

export const DEFAULT_RADIUS_KM = 1;
export const LAST_STOP = RADIUS_STOPS.length - 1;

export const radiusAtStop = (stop: number): number => RADIUS_STOPS[Math.min(LAST_STOP, Math.max(0, Math.round(stop)))].km;

// The stop that covers this radius.
export function stopForRadius(km: number): number {
  const stop = RADIUS_STOPS.findIndex((s) => s.km >= km);
  return stop === -1 ? LAST_STOP : stop;
}

export const travelTime = (km: number): string => RADIUS_STOPS[stopForRadius(km)].travel;

// The next distance up, or null when there is nothing further to offer.
export function widerRadius(km: number): number | null {
  return RADIUS_STOPS.find((s) => s.km > km)?.km ?? null;
}

export const formatRadius = (km: number): string => (km < 1 ? `${Math.round(km * 1000)} m` : `${km} km`);
