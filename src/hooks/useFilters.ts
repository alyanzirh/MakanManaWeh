import { useState } from 'react';
import { Filters } from '../types';

const DEFAULT_FILTERS: Filters = {
  radiusKm: 5,
  wheelSize: 'some',
  cuisine: 'any',
};

// Kept independent of useWheel so Setup can read/edit filters before the
// search hook (and the location-permission prompt it triggers on mount)
// is ever instantiated.
export function useFilters() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  return { filters, setFilters };
}
