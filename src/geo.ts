interface Position {
  latitude: number;
  longitude: number;
}

// Straight-line distance, by the haversine formula.
export function metersBetween(a: Position, b: Position): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// The places closest to the target, nearest first, leaving out the target itself.
export function nearestTo<T extends Position>(target: T, places: T[], count: number): T[] {
  return places
    .filter((place) => place !== target)
    .sort((a, b) => metersBetween(target, a) - metersBetween(target, b))
    .slice(0, count);
}
