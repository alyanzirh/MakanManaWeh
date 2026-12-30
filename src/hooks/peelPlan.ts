export interface PeelStep {
  // Which layer slides off, as an index into the list of layers.
  index: number;
  // When, in milliseconds after peeling starts.
  at: number;
}

export interface PeelPlan {
  steps: PeelStep[];
  // When the result should show.
  endsAt: number;
}

// Time to see the whole stack before the first layer goes.
const FIRST_PEEL_MS = 700;

// How long to wait, in milliseconds, after a layer slides off. This sets the
// pace: short pauses feel frantic, long ones build suspense.
//   layersLeft: layers still in the stack, counting down to 1. At 1 only the
//     winner is left, so this is how long it is admired before the result.
//   totalLayers: how many there were at the start (2 to 15).
export function pauseAfterPeel(layersLeft: number, totalLayers: number): number {
  if (layersLeft <= 2) return 1000;
  if (layersLeft <= 4) return 500;
  // Bigger stacks start faster, so 15 layers don't drag.
  return Math.min(300, 1800 / totalLayers);
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// A random few of everything found, in their original order. Picked again for
// every peel, so "peel again" isn't always the same stack.
export function pickLayers<T>(found: T[], max: number, random: () => number = Math.random): T[] {
  const picked = new Set(shuffle(found, random).slice(0, max));
  return found.filter((item) => picked.has(item));
}

// The winner is already decided; this only decides how everyone else leaves.
// The order is random so the stack never gives the winner away early.
export function planPeel(totalLayers: number, winnerIndex: number, random: () => number = Math.random): PeelPlan {
  const losers = Array.from({ length: totalLayers }, (_, i) => i).filter((i) => i !== winnerIndex);
  if (losers.length === 0) return { steps: [], endsAt: 0 };

  let at = FIRST_PEEL_MS;
  const steps = shuffle(losers, random).map((index, i) => {
    const step = { index, at };
    at += pauseAfterPeel(totalLayers - i - 1, totalLayers);
    return step;
  });
  return { steps, endsAt: at };
}
