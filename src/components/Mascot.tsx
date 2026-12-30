import React, { useEffect, useState } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../theme/theme';

export type MascotVariant =
  | 'default'
  | 'setupIcon'
  | 'permission'
  | 'blindfold'
  | 'loading'
  | 'happy'
  | 'empty'
  | 'collapsed'
  | 'lost';

interface Props {
  variant?: MascotVariant;
  // Width; the height follows from the drawing's proportions.
  size?: number;
  // Only affects `loading`: set to false once there is no more waiting to
  // signal (e.g. results have come back) and it settles on a happy face.
  animated?: boolean;
}

const INK = colors.plum;
const LAYER_COLORS = [
  colors.pink,
  colors.coconut,
  colors.pandan,
  colors.coconut,
  colors.pink,
  colors.coconut,
  colors.pandan,
];

const BODY = { x: 12, y: 8, width: 106, layerHeight: 14, corner: 14 };
const BODY_HEIGHT = BODY.layerHeight * LAYER_COLORS.length;
const RIGHT = BODY.x + BODY.width;
const BOTTOM = BODY.y + BODY_HEIGHT;
const EYE_Y = 45;

// The end layers carry the rounded corners themselves (corner = layerHeight),
// so the body needs no clip path.
const TOP_LAYER = `M${BODY.x} ${BODY.y + BODY.corner} a${BODY.corner} ${BODY.corner} 0 0 1 ${BODY.corner} ${-BODY.corner} H${RIGHT - BODY.corner} a${BODY.corner} ${BODY.corner} 0 0 1 ${BODY.corner} ${BODY.corner} Z`;
const BOTTOM_LAYER = `M${BODY.x} ${BOTTOM - BODY.corner} H${RIGHT} a${BODY.corner} ${BODY.corner} 0 0 1 ${-BODY.corner} ${BODY.corner} H${BODY.x + BODY.corner} a${BODY.corner} ${BODY.corner} 0 0 1 ${-BODY.corner} ${-BODY.corner} Z`;

function Line({ d, width = 4.5, fill = 'none' }: { d: string; width?: number; fill?: string }) {
  return <Path d={d} stroke={INK} strokeWidth={width} fill={fill} strokeLinecap="round" strokeLinejoin="round" />;
}

function Eye({ x, y = EYE_Y, lookX = 0, lookY = 0 }: { x: number; y?: number; lookX?: number; lookY?: number }) {
  return (
    <>
      <Circle cx={x} cy={y} r={13} fill={colors.white} stroke={INK} strokeWidth={3.5} />
      <Circle cx={x + lookX} cy={y + lookY} r={5.5} fill={INK} />
    </>
  );
}

function Eyes({ lookX, lookY }: { lookX: number; lookY: number }) {
  return (
    <>
      <Eye x={46} lookX={lookX} lookY={lookY} />
      <Eye x={84} lookX={lookX} lookY={lookY} />
    </>
  );
}

function Body() {
  return (
    <>
      {LAYER_COLORS.slice(1, -1).map((fill, i) => (
        // The extra half unit hides hairline gaps between layers.
        <Rect
          key={i}
          x={BODY.x}
          y={BODY.y + (i + 1) * BODY.layerHeight}
          width={BODY.width}
          height={BODY.layerHeight + 0.5}
          fill={fill}
        />
      ))}
      <Path d={TOP_LAYER} fill={LAYER_COLORS[0]} />
      <Path d={BOTTOM_LAYER} fill={LAYER_COLORS[LAYER_COLORS.length - 1]} />
      <Rect
        x={BODY.x}
        y={BODY.y}
        width={BODY.width}
        height={BODY_HEIGHT}
        rx={BODY.corner}
        fill="none"
        stroke={INK}
        strokeWidth={4}
      />
    </>
  );
}

function MapPin() {
  return (
    <>
      <Path
        d="M104 108 C98 99 88 92 88 82 A16 16 0 0 1 120 82 C120 92 110 99 104 108 Z"
        fill={colors.magenta}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Circle cx={104} cy={82} r={5.5} fill={colors.coconut} />
    </>
  );
}

function SideEyeFace() {
  return (
    <>
      <Eyes lookX={6} lookY={-2} />
      <Line d="M71 24 Q84 15 97 24" />
      <Line d="M46 72 Q68 88 86 68" width={5} />
      <Line d="M62 79 C62 92 77 92 77 76" width={3.5} fill={colors.magenta} />
    </>
  );
}

function PermissionFace() {
  return (
    <>
      <Eyes lookX={5} lookY={3} />
      <Line d="M46 72 Q64 84 80 70" width={5} />
      <MapPin />
    </>
  );
}

function BlindfoldFace() {
  return (
    <>
      <Rect x={4} y={32} width={122} height={27} rx={8} fill={colors.magenta} stroke={INK} strokeWidth={4} />
      <Line d="M52 80 Q59 72 66 80 Q73 88 80 79" width={5} />
    </>
  );
}

function HappyFace() {
  return (
    <>
      <Line d="M34 48 Q46 32 58 48" width={5} />
      <Line d="M72 48 Q84 32 96 48" width={5} />
      <Line d="M44 68 L86 68 C86 84 76 91 65 91 C54 91 44 84 44 68 Z" width={4} fill={colors.magenta} />
    </>
  );
}

function LostFace() {
  return (
    <>
      <Eye x={46} lookX={-6} lookY={-4} />
      <Eye x={84} lookX={6} lookY={4} />
      <Line d="M33 25 Q44 17 54 25" />
      <Line d="M46 77 Q52 70 58 77 Q64 84 70 77" />
      <MapPin />
    </>
  );
}

// Watches layers go past below: eyes sweep side to side while the mouth opens
// and closes. Whole frames rather than tweens, so it runs the same everywhere.
const LOADING_FRAMES = [
  { lookX: 0, lookY: 7, mouth: 7 },
  { lookX: -5, lookY: 5, mouth: 4 },
  { lookX: 0, lookY: 7, mouth: 7 },
  { lookX: 5, lookY: 5, mouth: 4 },
];
const LOADING_FRAME_MS = 380;

function LoadingFace() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setIndex((i) => (i + 1) % LOADING_FRAMES.length), LOADING_FRAME_MS);
    return () => clearInterval(interval);
  }, []);

  const frame = LOADING_FRAMES[index];
  return (
    <>
      <Eyes lookX={frame.lookX} lookY={frame.lookY} />
      <Circle cx={65} cy={79} r={frame.mouth} fill={INK} />
    </>
  );
}

// Layers that have slid apart, top to bottom. One is thick enough to hold the
// whole face, which would otherwise get lost among the outlines.
const COLLAPSED_LAYERS = [
  { x: 74, y: 5, height: 17, fill: colors.pink },
  { x: 28, y: 22, height: 17, fill: colors.pandan },
  { x: 50, y: 39, height: 54, fill: colors.coconut },
  { x: 20, y: 93, height: 17, fill: colors.pink },
  { x: 46, y: 110, height: 17, fill: colors.pandan },
];

// The one variant with its own body, since its layers have come apart.
function CollapsedMascot() {
  return (
    <>
      {COLLAPSED_LAYERS.map((layer, i) => (
        <Rect key={i} {...layer} width={BODY.width} rx={6} stroke={INK} strokeWidth={4} />
      ))}
      <Eye x={84} y={60} lookX={-4} lookY={-4} />
      <Eye x={122} y={60} lookX={5} lookY={3} />
      <Line d="M90 85 Q96 77 103 82 Q110 87 116 79" />
    </>
  );
}

const FACES: Record<Exclude<MascotVariant, 'collapsed'>, () => React.JSX.Element> = {
  default: SideEyeFace,
  setupIcon: SideEyeFace,
  empty: SideEyeFace,
  permission: PermissionFace,
  blindfold: BlindfoldFace,
  loading: LoadingFace,
  happy: HappyFace,
  lost: LostFace,
};

export function Mascot({ variant = 'default', size = 110, animated = true }: Props) {
  if (variant === 'collapsed') {
    return (
      <Svg width={size} height={(size * 132) / 190} viewBox="0 0 190 132">
        <CollapsedMascot />
      </Svg>
    );
  }

  const Face = variant === 'loading' && !animated ? HappyFace : FACES[variant];
  return (
    <Svg width={size} height={(size * 116) / 130} viewBox="0 0 130 116">
      <Body />
      <Face />
    </Svg>
  );
}
