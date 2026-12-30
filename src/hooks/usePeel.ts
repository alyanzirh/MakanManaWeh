import { useCallback, useEffect, useRef, useState } from 'react';
import { Restaurant } from '../types';
import { planPeel } from './peelPlan';

interface PeelState {
  layers: Restaurant[];
  peeledIds: string[];
  winner: Restaurant | null;
  isPeeling: boolean;
}

const IDLE: PeelState = { layers: [], peeledIds: [], winner: null, isPeeling: false };

// Picks the winner up front, then removes every other layer on a schedule.
// winner is known from the start, so screens must not show it as the winner
// until isPeeling is false.
export function usePeel() {
  const [state, setState] = useState<PeelState>(IDLE);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // For "just tell me": drops whatever is left of the schedule.
  const finish = useCallback(() => {
    clearTimers();
    setState((prev) => ({ ...prev, isPeeling: false }));
  }, [clearTimers]);

  const start = useCallback(
    (restaurants: Restaurant[]) => {
      clearTimers();
      if (restaurants.length === 0) {
        setState(IDLE);
        return;
      }

      const winnerIndex = Math.floor(Math.random() * restaurants.length);
      const { steps, endsAt } = planPeel(restaurants.length, winnerIndex);
      // With a single restaurant there is nothing to peel, so it goes straight
      // to the result.
      setState({
        layers: restaurants,
        peeledIds: [],
        winner: restaurants[winnerIndex],
        isPeeling: steps.length > 0,
      });
      if (steps.length === 0) return;

      timers.current = steps.map(({ index, at }) =>
        setTimeout(() => {
          setState((prev) => ({ ...prev, peeledIds: [...prev.peeledIds, restaurants[index].id] }));
        }, at)
      );
      timers.current.push(setTimeout(finish, endsAt));
    },
    [clearTimers, finish]
  );

  const reset = useCallback(() => {
    clearTimers();
    setState(IDLE);
  }, [clearTimers]);

  return { ...state, start, finish, reset };
}
