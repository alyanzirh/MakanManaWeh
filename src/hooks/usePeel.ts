import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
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

  // A ref, since it only matters at the moment peeling starts.
  const reduceMotion = useRef(false);
  useEffect(() => {
    const update = (enabled: boolean) => {
      reduceMotion.current = enabled;
    };
    AccessibilityInfo.isReduceMotionEnabled().then(update).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', update);
    return () => subscription.remove();
  }, []);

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
      // Straight to the result when there is only one restaurant, so nothing to
      // peel, or when the phone is set to reduce motion.
      const skipPeeling = steps.length === 0 || reduceMotion.current;
      setState({
        layers: restaurants,
        peeledIds: [],
        winner: restaurants[winnerIndex],
        isPeeling: !skipPeeling,
      });
      if (skipPeeling) return;

      timers.current = steps.map(({ index, at }) =>
        setTimeout(() => {
          setState((prev) => ({ ...prev, peeledIds: [...prev.peeledIds, restaurants[index].id] }));
        }, at)
      );
      timers.current.push(setTimeout(finish, endsAt));
    },
    [clearTimers, finish]
  );

  return { ...state, start, finish };
}
