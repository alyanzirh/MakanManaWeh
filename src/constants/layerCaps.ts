import { WheelSize } from '../types';

// The most restaurants each "how many layers?" answer puts in the stack. 15 is
// about as many as fit on a small phone with readable names.
export const LAYER_CAPS: Record<WheelSize, number> = { few: 6, some: 10, lots: 15 };
