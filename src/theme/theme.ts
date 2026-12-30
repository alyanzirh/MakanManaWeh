export const colors = {
  coconut: '#FFF8F2',
  pink: '#FF9CC2',
  pandan: '#1F7A45',
  magenta: '#C2185B',
  plum: '#4A0F2E',
  // only for the mascot's eyes; backgrounds use coconut
  white: '#FFFFFF',
} as const;

// Text colour to use on each background. Each pair has at least
// 4.5:1 contrast. Magenta on pink does not, so pink only ever gets plum.
export const onColor = {
  coconut: colors.plum,
  pink: colors.plum,
  pandan: colors.coconut,
  magenta: colors.coconut,
} as const;

// A background colour, always used together with its onColor.
export type Tone = keyof typeof onColor;

// Text styles, sized from the design canvas. Each weight is its own
// font family, so don't add fontWeight on top of these.
const grandstander = {
  semibold: 'Grandstander_600SemiBold',
  extrabold: 'Grandstander_800ExtraBold',
  black: 'Grandstander_900Black',
} as const;

export const text = {
  // onboarding wordmark, one word per layer
  wordmark: { fontFamily: grandstander.black, fontSize: 92, lineHeight: 96, letterSpacing: -2.8 },
  title: { fontFamily: grandstander.black, fontSize: 37, lineHeight: 40 },
  // full-width button along the bottom of a screen
  slabButton: { fontFamily: grandstander.black, fontSize: 31, lineHeight: 34 },
  // setup questions
  question: { fontFamily: grandstander.black, fontSize: 23, lineHeight: 26 },
  pillButton: { fontFamily: grandstander.black, fontSize: 23, lineHeight: 26 },
  body: { fontFamily: grandstander.extrabold, fontSize: 20, lineHeight: 26 },
  // restaurant names on thin layers, chips, text links
  layer: { fontFamily: grandstander.extrabold, fontSize: 17, lineHeight: 20 },
  // distances
  caption: { fontFamily: grandstander.semibold, fontSize: 15, lineHeight: 18 },
} as const;
