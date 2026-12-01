import type { FC } from 'react';

export type IconKind =
  | 'hand'
  | 'whip'
  | 'ball'
  | 'laser'
  | 'snack'
  | 'adopt'
  | 'scene'
  | 'timer'
  | 'soundOn'
  | 'soundOff'
  | 'motion'
  | 'lyrics'
  | 'github';

interface PixelIconProps {
  kind: IconKind;
  size?: number;
}

const ICON_GRIDS: Record<IconKind, { grid: string[]; palette: Record<string, string> }> = {
  hand: {
    grid: [
      '..KK.KK..',
      '.KWWKWWK.',
      '.KWWKWWKK',
      'KKWWWWWWK',
      'KWWWWWWWK',
      '.KWWWWWWK',
      '..KKKKKK.',
    ],
    palette: { K: '#3A2838', W: '#FFFDF7' },
  },
  whip: {
    grid: [
      '......RRR',
      '.....RYYR',
      '....KK.RR',
      '...KK....',
      '..KK.....',
      '.KBK.....',
      'KBK......',
    ],
    palette: { K: '#3A2838', B: '#C25E1A', R: '#E55377', Y: '#FFD65A' },
  },
  ball: {
    grid: [
      '..KKKKK..',
      '.KRRWWWK.',
      'KRRRWWWWK',
      'KRRRRWWWK',
      'KRRRRRRRK',
      '.KRRRRRK.',
      '..KKKKK..',
    ],
    palette: { K: '#3A2838', R: '#E55377', W: '#FFFDF7' },
  },
  laser: {
    grid: [
      '....RRR..',
      '...RRRRR.',
      '....RRR..',
      '...K.....',
      '..KKK....',
      '.KKBKK...',
      'KKBKK....',
    ],
    palette: { K: '#3A2838', B: '#6E7F91', R: '#FF2E54' },
  },
  snack: {
    grid: [
      '..KKKK...',
      '.KSSSSK..',
      'KSWSSSSKK',
      'KSSSSSSSK',
      '.KSSSSKK.',
      '..KKKK...',
      '.........',
    ],
    palette: { K: '#3A2838', S: '#62B6E5', W: '#FFFDF7' },
  },
  adopt: {
    grid: [
      '.KK...KK.',
      'KPPK.KPPK',
      '.KK...KK.',
      '..KKKKK..',
      '.KPPPPPK.',
      'KPPPPPPPK',
      '.KKKKKKK.',
    ],
    palette: { K: '#3A2838', P: '#FFB3C6' },
  },
  scene: {
    grid: [
      'KKKKKKKKK',
      'KSSSSYYYK',
      'KSSMMSSSK',
      'KMMMMMMMK',
      'KMMGGGGMK',
      'KGGGGGGGK',
      'KKKKKKKKK',
    ],
    palette: { K: '#3A2838', S: '#75B9E7', Y: '#FFD65A', M: '#62B676', G: '#3D7A52' },
  },
  timer: {
    grid: [
      '..KKKKK..',
      '.KWWWWWK.',
      'KWWWKWWWK',
      'KWWWKRRWK',
      'KWWWWWWWK',
      '.KWWWWWK.',
      '..KKKKK..',
    ],
    palette: { K: '#3A2838', W: '#FFFDF7', R: '#E55377' },
  },
  soundOn: {
    grid: [
      '....K.Y..',
      '..KKK..Y.',
      'KKKKK.Y.Y',
      'KKKKK.Y.Y',
      'KKKKK.Y.Y',
      '..KKK..Y.',
      '....K.Y..',
    ],
    palette: { K: '#3A2838', Y: '#E55377' },
  },
  soundOff: {
    grid: [
      '....K.R.R',
      '..KKK..R.',
      'KKKKK.R.R',
      'KKKKK....',
      'KKKKK....',
      '..KKK....',
      '....K....',
    ],
    palette: { K: '#3A2838', R: '#E55377' },
  },
  lyrics: {
    grid: [
      '..KKKKKK.',
      '..KGGGGK.',
      '..KKKKKK.',
      '..K....K.',
      '.KKK..KKK',
      'KKKK.KKKK',
      '.KK...KK.',
    ],
    palette: { K: '#3A2838', G: '#74D17E' },
  },
  motion: {
    grid: [
      '...Y.....',
      '..YYY....',
      'YYYYYYY..',
      '..YYY..Y.',
      '...Y..YYY',
      '.......Y.',
      '.........',
    ],
    palette: { Y: '#D98218' },
  },
  github: {
    grid: [
      '..K.....K..',
      '..KK...KK..',
      '.KKKKKKKKK.',
      'KKKKKKKKKKK',
      'KKKKKKKKKKK',
      '.KKKKKKKKK.',
      '...KKKKK...',
      '.K.KKKKK...',
      '..KKKKKK...',
      '...KK.KK...',
    ],
    palette: { K: '#3A2838' },
  },
};

export const PixelIcon: FC<PixelIconProps> = ({ kind, size = 20 }) => {
  const { grid, palette } = ICON_GRIDS[kind];
  const rows = grid.length;
  const cols = grid[0].length;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${cols} ${rows}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-icon"
    >
      {grid.map((row, r) =>
        [...row].map((ch, c) => {
          const fill = palette[ch];
          if (!fill) return null;
          return <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill={fill} />;
        })
      )}
    </svg>
  );
};
