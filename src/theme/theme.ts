// Precise sRGB hex computed from design.tokens.json's authoritative OKLCH
// values (its own hex is a rounded approximation), via standard OKLab math.
export const colors = {
  primary: '#298646',
  primaryPressed: '#196632',
  accent: '#D56F2C',
  highlight: '#D7BB70',
  ink: '#1C281A',
  inkDark: '#1E2E1B',
  cream: '#F4F2E7',
  sand: '#E0DED3',
  textMuted: '#5A6857',
  border: '#C1BDB3',
  // inline one-offs used directly in the prototype markup, not in tokens.json:
  bodyTextOnCream: '#3F4C3D',
  sliderCaption: '#7A8378',
  segmentCaption: '#6C756A',
  loadingRingTrack: '#475C42',
  loadingSubcopy: '#8BA885',
  spinItText: '#2A2A2E',
  white: '#FFFFFF',

  // Kuih Lapis theme. Everything above belongs to the
  // old theme and goes away once every screen has moved over.
  coconut: '#FFF8F2',
  pink: '#FF9CC2',
  pandan: '#1F7A45',
  magenta: '#C2185B',
  plum: '#4A0F2E',
} as const;

// Text colour to use on each Kuih Lapis background. Each pair has at least
// 4.5:1 contrast. Magenta on pink does not, so pink only ever gets plum.
export const onColor = {
  coconut: colors.plum,
  pink: colors.plum,
  pandan: colors.coconut,
  magenta: colors.coconut,
} as const;

// A Kuih Lapis background colour, always used together with its onColor.
export type Tone = keyof typeof onColor;

export const typography = {
  fontFamily: {
    heading: 'Fredoka_700Bold',
    headingSemibold: 'Fredoka_600SemiBold',
    body: 'Quicksand_500Medium',
    bodySemibold: 'Quicksand_600SemiBold',
    bodyBold: 'Quicksand_700Bold',
  },
  scale: {
    // onboarding wordmark
    h1: { fontSize: 28, fontFamily: 'Fredoka_700Bold' },
    // default screen-title size; screens override locally where the source
    // literal differs (Setup 15, Permission 18, Empty 17, Spin/Result 16)
    h2: { fontSize: 16, fontFamily: 'Fredoka_700Bold' },
    // field labels, chip text
    label: { fontSize: 12, fontFamily: 'Quicksand_700Bold' },
    // subcopy/taglines
    body: { fontSize: 12, fontFamily: 'Quicksand_500Medium' },
    // "cuisine · distance"
    meta: { fontSize: 10, fontFamily: 'Quicksand_500Medium' },
  },
} as const;

// Kuih Lapis text styles, sized from the design canvas. Each weight is its own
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

export const spacing = {
  screenPadding: 20,
  componentGap: 8,
  sectionGap: 20,
  rowHeight: 52,
} as const;

export const radius = {
  pill: 99,
  card: 12,
} as const;

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;

export const componentTokens = {
  primaryButton: {
    bg: colors.primary,
    text: colors.white,
    borderRadius: radius.pill,
    paddingVertical: 13,
    fontWeight: '700' as const,
  },
  secondaryButton: {
    bg: 'transparent',
    borderWidth: 2,
    borderColor: colors.border,
    text: colors.textMuted,
    borderRadius: radius.pill,
  },
  chip: {
    radius: radius.pill,
    bgSelected: colors.primary,
    bgUnselected: colors.sand,
    textSelected: colors.white,
    textUnselected: colors.ink,
  },
  reelRow: {
    height: 52,
    iconSize: 20,
    iconBorderWidth: 2,
    iconBorderColor: colors.border,
    iconCheckedBg: colors.primary,
  },
  wheel: {
    diameterCompact: 96,
    colorCycle: [colors.primary, colors.accent, colors.highlight],
    // Fixed rather than tied to few/some/lots — purely decorative, and 8
    // wedges with a 3-color cycle never repeats evenly per rotation (8 isn't
    // a multiple of 3), giving a livelier pattern than 4 or 6.
    segmentCount: 8 as const,
  },
  // Higher than the design's original 4/6/8 — those were sized for a
  // pie-slice wheel's per-slice legibility limit, which doesn't apply to
  // the reel mechanic (fixed-height rows regardless of pool size). A
  // bigger pool also means more variety scrolling past during the spin.
  sizeCaps: { few: 6, some: 10, lots: 15 } as Record<'few' | 'some' | 'lots', number>,
} as const;
