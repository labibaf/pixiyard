import { SPECIES_CATALOG } from '../data/catalog';
import type { AccessoryId, PetBehavior, PetSpecies } from '../types/pet';

export type Palette = Record<string, string>;

export function drawSprite(
  ctx: CanvasRenderingContext2D,
  grid: readonly string[],
  x: number,
  y: number,
  scale: number,
  palette: Palette,
  flipX = false
): void {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;

  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    for (let c = 0; c < cols; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawCol = flipX ? cols - 1 - c : c;
      ctx.fillRect(Math.round(x + drawCol * scale), Math.round(y + r * scale), scale, scale);
    }
  }
}

export const HEART_SPRITE = [
  '.RR..RR.',
  'RRRRRRRR',
  'RRRRRRRR',
  'RRRRRRRR',
  '.RRRRRR.',
  '..RRRR..',
  '...RR...',
];

export const SPARKLE_SPRITE = [
  '...Y...',
  '...Y...',
  '.Y.Y.Y.',
  'YYYYYYY',
  '.Y.Y.Y.',
  '...Y...',
  '...Y...',
];

export const BALL_SPRITE = [
  '...KKKKKK...',
  '.KKBBBBBBKK.',
  '.KBBWWWWBBK.',
  'KBBWWBBBBBBK',
  'KBBBBBBBBDDK',
  'KBBBBBBBDDDK',
  'KBBBBBDDDDDK',
  'KBBBBDDDDDDK',
  '.KBBDDDDDDK.',
  '.KKDDDDDDKK.',
  '...KKKKKK...',
];

export const SNACK_SPRITES: Record<'fish' | 'bone' | 'berry', { grid: string[]; pal: Palette }> = {
  fish: {
    grid: [
      '....KKKKKK......',
      '..KKSSSSSSKK....',
      '.KSWWSSSSSSSK.KK',
      'KSSWKSSSSSSSSKKK',
      'KSSSSSSSSSSSSKK.',
      'KSSSSDDDDSSSSKKK',
      '.KKDDDDDDDDK..KK',
      '...KKKKKKKK.....',
    ],
    pal: { K: '#3A2838', S: '#62B6E5', D: '#3B82C4', W: '#FFFDF7' },
  },
  bone: {
    grid: [
      '.KKK......KKK.',
      'KWWWK.KK.KWWWK',
      'KWWWWWWWWWWWWK',
      '.KKWWWWWWWWKK.',
      'KWWWWWWWWWWWWK',
      'KWWWK.KK.KWWWK',
      '.KKK......KKK.',
    ],
    pal: { K: '#3A2838', W: '#FFFDF7' },
  },
  berry: {
    grid: [
      '....KK.KK....',
      '..KKMMMMMKK..',
      '.KRRRRRRRRRK.',
      'KRRWRRRRRWRRK',
      'KRRRRWRRRRRRK',
      'KRRWRRRRRWRRK',
      '.KRRRRRRRRRK.',
      '..KRRRRRRRK..',
      '...KKRRRKK...',
      '.....KKK.....',
    ],
    pal: { K: '#3A2838', R: '#E55377', W: '#FFFDF7', M: '#62B676' },
  },
};

export const BOX_SPRITE = [
  'KKKKKKKKKKKKKKKKKKKKKKKKKK',
  'KTLLLLLLLLLLLLLLLLLLLLLLTK',
  'KTTTTTTTTTTTTTTTTTTTTTTTTK',
  'KKKKKKKKKKKKKKKKKKKKKKKKKK',
  'KTTDDDDDDDDDDDDDDDDDDDDTTK',
  'KTTDDDDDDDDKKKKKKKKDDDDTTK',
  'KTTDDDDDDDDKTTTTTTKDDDDTTK',
  'KTTDDDDDDDDKKKKKKKKDDDDTTK',
  'KTTDDDDDDDDDDDDDDDDDDDDTTK',
  'KTTTTTTTTTTTTTTTTTTTTTTTTK',
  'KKKKKKKKKKKKKKKKKKKKKKKKKK',
];

export const TRAMPOLINE_SPRITE = [
  '..KKKKKKKKKKKKKKKKKKKK..',
  '.KRRRRRRRRRRRRRRRRRRRRK.',
  'KRRRRWWWWWWWWWWWWWWWRRRK',
  'KKKKKKKKKKKKKKKKKKKKKKKK',
  '..KK....KK....KK....KK..',
  '..KK....KK....KK....KK..',
  '.KKKK..KKKK..KKKK..KKKK.',
];

export const LAPTOP_SPRITE = [
  '..KKKKKKKKKK..',
  '.KSSSSSSSSSSK.',
  '.KSSWWWWWWSSK.',
  '.KSSWWSSSSSSK.',
  '.KSSSSSSSSSSK.',
  'KKKKKKKKKKKKKK',
  'KGGGGGGGGGGGGK',
  '.KKKKKKKKKKKK.',
];

export const NOTE_SPRITE = [
  '..KKKK',
  '..KYYK',
  '..K..K',
  '.KK..K',
  'KKK.KK',
  'KK..KK',
];

export const WHEEL_SPRITE_A = [
  '......KKKKKKKKKK......',
  '....KKYYYYYYYYYYKK....',
  '...KYYKKKKKKKKKKYYK...',
  '..KYKK....KK....KKYK..',
  '.KYK......KK......KYK.',
  '.KYK......KK......KYK.',
  'KYK.......KK.......KYK',
  'KYKKKKKKKKKKKKKKKKKKYK',
  'KYK.......KK.......KYK',
  '.KYK......KK......KYK.',
  '.KYK......KK......KYK.',
  '..KYKK....KK....KKYK..',
  '...KYYKKKKKKKKKKYYK...',
  '....KKYYYYYYYYYYKK....',
  '.....KKKKKKKKKKKK.....',
  '....KK..........KK....',
  '..KKKKKK......KKKKKK..',
];

export const WHEEL_SPRITE_B = [
  '......KKKKKKKKKK......',
  '....KKYYYYYYYYYYKK....',
  '...KYYKKKKKKKKKKYYK...',
  '..KYKK.K......K.KKYK..',
  '.KYK....K....K....KYK.',
  '.KYK.....K..K.....KYK.',
  'KYK.......KK.......KYK',
  'KYK......KKKK......KYK',
  'KYK.......KK.......KYK',
  '.KYK.....K..K.....KYK.',
  '.KYK....K....K....KYK.',
  '..KYKK.K......K.KKYK..',
  '...KYYKKKKKKKKKKYYK...',
  '....KKYYYYYYYYYYKK....',
  '.....KKKKKKKKKKKK.....',
  '....KK..........KK....',
  '..KKKKKK......KKKKKK..',
];

export const BOWL_SPRITE = [
  '...KKK..KKK..KKK..',
  '..KYYK.KRRK.KYYK..',
  '.KKKKKKKKKKKKKKKK.',
  '.KSSSSSSSSSSSSSSK.',
  'KSSSSSSSSSSSSSSSSK',
  'KSSWWWWWWWWWWWWSSK',
  'KSSSSSSSSSSSSSSSSK',
  '.KKKKKKKKKKKKKKKK.',
];

export const BEANBAG_SPRITE = [
  '......KKKKKKKKKKKK......',
  '....KKPPPPPPPPPPPPKK....',
  '..KKPPWWWWPPPPPPPPPPKK..',
  '.KPPPWWPPPPPPPPPPPPPPPK.',
  '.KPPPPPPPPPPPPPPPPPPPPK.',
  'KPPPPPPPPPPPPPPPPPPPPPPK',
  'KPPPPPPPPPPPPPPPPPPPPPPK',
  'KSSSSSPPPPPPPPPPPPSSSSSK',
  '.KSSSSSSSSSSSSSSSSSSSSK.',
  '..KKKKKKKKKKKKKKKKKKKK..',
];

export const BOOMBOX_SPRITE_A = [
  '......KKKKKKKKKK......',
  '.....KGGGGGGGGGGK.....',
  '.KKKKKKKKKKKKKKKKKKKK.',
  'KGGGGGGGGGGGGGGGGGGGGK',
  'KGKKKGGKYYYYYYKGGKKKGK',
  'KGKWKGGKRRRRRRKGGKWKGK',
  'KGKKKGGKKKKKKKKGGKKKGK',
  'KGGGGGGGGGGGGGGGGGGGGK',
  'KKKKKKKKKKKKKKKKKKKKKK',
];

export const BOOMBOX_SPRITE_B = [
  '......KKKKKKKKKK......',
  '.....KGGGGGGGGGGK.....',
  '.KKKKKKKKKKKKKKKKKKKK.',
  'KGGGGGGGGGGGGGGGGGGGGK',
  'KGKKKGGKRRRRRRKGGKKKGK',
  'KGWKKGGKYYYYYYKGGKKWGK',
  'KGKKKGGKKKKKKKKGGKKKGK',
  'KGGGGGGGGGGGGGGGGGGGGK',
  'KKKKKKKKKKKKKKKKKKKKKK',
];

export const SCRATCHER_BASE_SPRITE = [
  '......KKKK......',
  '.....KTTTTK.....',
  '.....KDDDDK.....',
  '.....KTTTTK.....',
  '.....KDDDDK.....',
  '.....KTTTTK.....',
  '.....KDDDDK.....',
  '.....KTTTTK.....',
  '.....KDDDDK.....',
  '.....KTTTTK.....',
  '...KKKKKKKKKK...',
  '..KPPPPPPPPPPK..',
  '.KKKKKKKKKKKKKK.',
];

// All accessories centered for 24-col pet sprites
const ACCESSORY_GRIDS: Record<
  Exclude<AccessoryId, 'none'>,
  { grid: string[]; pal: Palette; dy: number }
> = {
  sprout: {
    dy: -6,
    grid: [
      '....MMMM....MMMM....',
      '..MMGGGGM..MGGGGMM..',
      '..MMGGGGM..MGGGGMM..',
      '....MMMMGGGGMMMM....',
      '........GGGG........',
      '........GGGG........',
    ],
    pal: { M: '#74D17E', G: '#3D8C4A' },
  },
  crown: {
    dy: -6,
    grid: [
      '..KK....KKKK....KK..',
      '..KYK..KYYYYK..KYK..',
      '..KYYKKYYYYYYKKYYK..',
      '..KYYYRYYYYYYRYYYK..',
      '..KYYYYYYYYYYYYYYK..',
      '..KKKKKKKKKKKKKKKK..',
    ],
    pal: { Y: '#FFD65A', R: '#E55377', K: '#3A2838' },
  },
  wizard: {
    dy: -9,
    grid: [
      '........KKKK........',
      '.......KPPPPK.......',
      '......KPPPPPPK......',
      '.....KPPPYPPPPK.....',
      '....KPPYYYYYPPPK....',
      '....KPPPPPPPPPPK....',
      '..KKKKKKKKKKKKKKKK..',
      'KPPPPPPPPPPPPPPPPPPK',
      '.KKKKKKKKKKKKKKKKKK.',
    ],
    pal: { K: '#3A2838', P: '#6B4EC4', Y: '#FFD65A' },
  },
  shades: {
    dy: 4,
    grid: [
      '..KKKKKKKKKKKKKKKKKK..',
      '.KKWWWWKKKKKKWWWWKKKK.',
      '.KKEEEEKKKKKKEEEEKKKK.',
      '..KKKKKK....KKKKKKKK..',
    ],
    pal: { K: '#241B29', W: '#FFFDF7', E: '#42384D' },
  },
  headphones: {
    dy: -2,
    grid: [
      '....KKKKKKKKKKKKKK....',
      '..KKRRRRRRRRRRRRRRKK..',
      '.KRK..............KRK.',
      '.KRK..............KRK.',
      'KRRK..............KRRK',
      'KYYK..............KYYK',
      'KRRK..............KRRK',
      '.KK................KK.',
    ],
    pal: { K: '#3A2838', R: '#E55377', Y: '#FFD65A' },
  },
  halo: {
    dy: -6,
    grid: [
      '....KKKKKKKKKK....',
      '..KKYYYYYYYYYYKK..',
      '.KYYWWWWWWWWWWYYK.',
      '..KKYYYYYYYYYYKK..',
      '....KKKKKKKKKK....',
    ],
    pal: { K: '#3A2838', Y: '#FFD65A', W: '#FFFDF7' },
  },
};

// All animals are 24 cols wide x 18 rows tall (drawn at scale 1 on 2x pixel canvas)
function buildCatGrid(behavior: PetBehavior, frame: number): string[] {
  const step = frame % 2 === 1 && (behavior === 'walk' || behavior === 'chase');
  const tailUp = frame % 2 === 0;

  if (behavior === 'sleep') {
    return [
      '........................',
      '........................',
      '........................',
      '....KK..........KK......',
      '...KDPK........KPDK.....',
      '...KPPPKKKKKKKKPPPK.....',
      '..KPPPPPPPPPPPPPPPPK....',
      '..KPPKKKKKKKKKKKKPPK....',
      '.KPPPPPPPKKKKPPPPPPPK...',
      '.KPPBBPPPPKKPPPPBBPPK...',
      '.KPPPPPPPKLLKPPPPPPPK...',
      '.KPPPPPPKLLLLKPPPPPPK...',
      '.KSSSSSSKLLLLKSSSSSSKKK.',
      '..KSSSSSKLLLLKSSSSSKPPPK',
      '..KKKKKKKKKKKKKKKKKKKKK.',
      '........................',
      '........................',
      '........................',
    ];
  }

  const eyeRow1 =
    behavior === 'bonked'
      ? '.KPPPXKPPPPPPPPKXPPPK...'
      : '.KPPPWKPPPPPPPPKWPPPK...';
  const eyeRow2 =
    behavior === 'bonked'
      ? '.KPPPPXKPPPPPPKXPPPPK...'
      : '.KPPPEKPPPPPPPPKEPPPK...';

  return [
    '....KK..........KK......',
    '...KDPK........KPDK.....',
    '...KPPPK......KPPPK.....',
    '..KPPPPPKKKKKKPPPPPK....',
    '..KPPPPPPPPPPPPPPPPK....',
    '.KPPPPPPPPPPPPPPPPPPK...',
    eyeRow1,
    eyeRow2,
    '.KPPBBPPPKKKKPPBBPPPK...',
    '..KPPPPPPKLLKPPPPPPK....',
    '..KKPPPPKLLLLKPPPPKK....',
    tailUp ? '...KPPPPKLLLLKPPPPK.KK..' : '...KPPPPKLLLLKPPPPK.....',
    tailUp ? '..KPPPPPKLLLLKPPPPKKPPK.' : '..KPPPPPKLLLLKPPPPK.KK..',
    tailUp ? '..KSSSSSKLLLLKSSSSSKPPK.' : '..KSSSSSKLLLLKSSSSSKPPK.',
    '..KSSSSSKLLLLKSSSSSKK...',
    step ? '..KKK..KKK..KKK..KKK....' : '...KKK..KK....KK..KKK...',
    step ? '..KKK..KKK..KKK..KKK....' : '...KKK..KK....KK..KKK...',
    '........................',
  ];
}

function buildDuckGrid(behavior: PetBehavior, frame: number): string[] {
  const step = frame % 2 === 1 && (behavior === 'walk' || behavior === 'chase');
  const wingShift = step ? 'S' : 'P';

  if (behavior === 'sleep') {
    return [
      '........................',
      '........................',
      '........................',
      '.......KKKKKK...........',
      '......KPPPPPPKK.........',
      '.....KPPPPPPPPPK........',
      '....KPPKKPPPPPPPK.......',
      '....KPPPPPPPPPDDDDKK....',
      '...KPPPPPPPPPPDDDDDDK...',
      '...KPPBBPPPPPPKKKKKK....',
      '..KPPPPSSSSSSPPPPPPPK...',
      '..KPPPSSSSSSSSPPPPPPK...',
      '..KSSSPPPPPPPPPPSSSSK...',
      '...KKKKKKKKKKKKKKKKK....',
      '........................',
      '........................',
      '........................',
      '........................',
    ];
  }

  const eye1 =
    behavior === 'bonked' ? '....KPPPPPPKXPPK........' : '....KPPPPPPKWPPK........';
  const eye2 =
    behavior === 'bonked' ? '....KPPPPPPXXPPK........' : '....KPPPPPPKEPPK........';

  return [
    '.........KK.............',
    '........KPPK............',
    '......KKKKKKK...........',
    '.....KPPPPPPPKK.........',
    '....KPPPPPPPPPPK........',
    eye1,
    eye2,
    '....KPPPPBBPPPDDDDKK....',
    '...KPPPPPPPPPPDDDDDDK...',
    '...KPPPPPSSSSPKKKKKK....',
    `..KPPPPSSLLLLSSPPPPPK...`,
    `..KPPPSSLLLLLLSSPPPPK...`,
    `..KPPPSS${wingShift}SSSSSSSPPPPK...`,
    '..KSSSSPPPPPPPPSSSSSK...',
    '...KSSSSSSSSSSSSSSSK....',
    '....KKKKKKKKKKKKKKK.....',
    step ? '.....DDD......DDD.......' : '......DDD....DDD........',
    step ? '....DDDDD....DDDDD......' : '.....DDDD....DDDD.......',
  ];
}

function buildShibaGrid(behavior: PetBehavior, frame: number): string[] {
  const step = frame % 2 === 1 && (behavior === 'walk' || behavior === 'chase');
  const tailBob = frame % 2 === 0;

  if (behavior === 'sleep') {
    return [
      '........................',
      '........................',
      '........................',
      '....KK..........KK......',
      '...KPPK........KPPK.....',
      '...KPPPKKKKKKKKPPPK.....',
      '..KPPPPPPPPPPPPPPPPK....',
      '..KPPKKKKKKKKKKKKPPK....',
      '.KPPPPLLLLLLLLLLPPPPK...',
      '.KPPBBLLLLKKLLLLBBPPK...',
      '.KPPPPLLLLLLLLLLPPPPK...',
      '..KPPPPPLLLLLLPPPPPPKK..',
      '..KSSSSSLLLLLLSSSSSKPPK.',
      '..KKKKKKKKKKKKKKKKKKKK..',
      '........................',
      '........................',
      '........................',
      '........................',
    ];
  }

  const eye1 =
    behavior === 'bonked' ? '.KPPPXKPPPPPPPPKXPPPK...' : '.KPPPWKPPPPPPPPKWPPPK...';
  const eye2 =
    behavior === 'bonked' ? '.KPPPPXKPPPPPPKXPPPPK...' : '.KPPPEKPPPPPPPPKEPPPK...';

  return [
    '....KK..........KK......',
    '...KPPK........KPPK.....',
    '...KDPPK......KPPDK.....',
    '..KPPPPPKKKKKKPPPPPK....',
    '..KPPPPPPPPPPPPPPPPK....',
    '.KPPPLPPPPPPPPPPPLPPK...',
    eye1,
    eye2,
    '.KPPBBLLLLKKLLLLBBPPK...',
    '..KPPPLLLLLLLLLLPPPK....',
    tailBob ? '..KKPPPLLLLLLLLPPPK.KK..' : '..KKPPPLLLLLLLLPPPK.....',
    tailBob ? '...KPPPLLLLLLLLPPPKKPPK.' : '...KPPPLLLLLLLLPPPK.KK..',
    tailBob ? '..KPPPPKLLLLLLKPPPPKPPK.' : '..KPPPPKLLLLLLKPPPPKPPK.',
    '..KSSSSKLLLLLLKSSSSKKK..',
    '..KSSSSKLLLLLLKSSSSK....',
    step ? '..KKK..KKK..KKK..KKK....' : '...KKK..KK....KK..KKK...',
    step ? '..LLL..LLL..LLL..LLL....' : '...LLL..LL....LL..LLL...',
    '........................',
  ];
}

function buildFoxGrid(behavior: PetBehavior, frame: number): string[] {
  const step = frame % 2 === 1 && (behavior === 'walk' || behavior === 'chase');

  if (behavior === 'sleep') {
    return [
      '........................',
      '........................',
      '........................',
      '...KKK..........KKK.....',
      '..KDDPK........KPDDK....',
      '..KPPPKKKKKKKKKKPPPK....',
      '..KPPPPPPPPPPPPPPPPK....',
      '..KPPKKKKKKKKKKKKPPK....',
      '.KPPPPLLLLLLLLLLPPPPK...',
      '.KPPBBLLLLKKLLLLBBPPK...',
      '.KPPPPPPPLLLLPPPPPPPK...',
      '..KSSSSSSLLLLSSSSSKKKKK.',
      '..KSSSSSSLLLLSSSSSKPPPLK',
      '...KKKKKKKKKKKKKKKKKKKK.',
      '........................',
      '........................',
      '........................',
      '........................',
    ];
  }

  const eye1 =
    behavior === 'bonked' ? '.KPPPXKPPPPPPPPKXPPPK...' : '.KPPPWKPPPPPPPPKWPPPK...';
  const eye2 =
    behavior === 'bonked' ? '.KPPPPXKPPPPPPKXPPPPK...' : '.KPPPEKPPPPPPPPKEPPPK...';

  return [
    '..KKK............KKK....',
    '.KDDPK..........KPDDK...',
    '.KDLPPK........KPPLDK...',
    '.KPPPPPKKKKKKKKPPPPPK...',
    '.KPPPPPPPPPPPPPPPPPPK...',
    '.KPPPPPPPPPPPPPPPPPPK...',
    eye1,
    eye2,
    '.KPPBBLLLLKKLLLLBBPPK...',
    '..KPPPLLLLLLLLLLPPPK....',
    '...KPPPLLLLLLLLPPPK.KK..',
    '..KPPPPKLLLLLLKPPPPKPLK.',
    '..KPPPPKLLLLLLKPPPPKLLK.',
    '..KSSSSKLLLLLLKSSSSKPPK.',
    '..KSSSSKLLLLLLKSSSSKKK..',
    step ? '..DDD..DDD..DDD..DDD....' : '...DDD..DD....DD..DDD...',
    step ? '..KKK..KKK..KKK..KKK....' : '...KKK..KK....KK..KKK...',
    '........................',
  ];
}

function buildCrabGrid(behavior: PetBehavior, frame: number): string[] {
  const snap = frame % 2 === 1;
  const legA = snap ? '.KK..KK........KK..KK...' : '..KK..KK......KK..KK....';
  const legB = snap ? 'KK....KK......KK....KK..' : '.KK....KK....KK....KK...';

  if (behavior === 'sleep') {
    return [
      '........................',
      '........................',
      '........................',
      '........................',
      '.....KK..........KK.....',
      '....KPPK........KPPK....',
      '...KKKKKK.KKKK.KKKKKK...',
      '..KPPPPPPPPPPPPPPPPPPK..',
      '.KPPPKKPPPPPPPPPPKKPPPK.',
      '.KPPPPPPPPPPPPPPPPPPPPK.',
      '.KPPPSSSSSSSSSSSSSSPPPK.',
      '.KSSSSPPPPPPPPPPPPSSSSK.',
      '..KKKKKKKKKKKKKKKKKKKK..',
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
    ];
  }

  return [
    snap ? '.KKK..............KKK...' : '..KKK............KKK....',
    snap ? 'KPPPK............KPPPK..' : '.KPPPK..........KPPPK...',
    snap ? 'KPP.KK..........KK.PPK..' : '.KPPPK..........KPPPK...',
    '.KKKKK..KK..KK..KKKKK...',
    '..KPK..KWWKKWWK..KPK....',
    '..KPK..KEEKKEEK..KPK....',
    '...KK.KKKKKKKKKK.KK.....',
    '..KPPPPPPPPPPPPPPPPK....',
    '.KPPPPPPPPPPPPPPPPPPK...',
    '.KPPBBPPPPKKPPPPBBPPK...',
    '.KPPPPSSSSSSSSSSPPPPK...',
    '.KSSSSPPPPPPPPPPSSSSK...',
    '..KSSSSSSSSSSSSSSSSK....',
    '...KKKKKKKKKKKKKKKK.....',
    legA,
    legB,
    '........................',
    '........................',
  ];
}

function buildSlimeGrid(behavior: PetBehavior, frame: number): string[] {
  const squish = frame % 2 === 1 && behavior !== 'sleep';
  const eye = behavior === 'bonked' ? 'X' : 'E';

  if (behavior === 'sleep') {
    return [
      '........................',
      '........................',
      '........................',
      '........................',
      '........................',
      '......KKKKKKKKKKKK......',
      '....KKPPPPPPPPPPPPKK....',
      '...KPPWWPPPPPPPPPPPPK...',
      '..KPPWPPPPPPPPPPPPPPPK..',
      '..KPPPPKKPPPPPPKKPPPPK..',
      '.KPPPPPPPPPPPPPPPPPPPPK.',
      '.KPPBBPPPPKKKKPPPPBBPPK.',
      '.KSSSSPPPPPPPPPPPPSSSSK.',
      '..KSSSSSSSSSSSSSSSSSSK..',
      '...KKKKKKKKKKKKKKKKKK...',
      '........................',
      '........................',
      '........................',
    ];
  }

  if (squish) {
    return [
      '........................',
      '........................',
      '........................',
      '........................',
      '......KKKKKKKKKKKK......',
      '....KKPPPPPPPPPPPPKK....',
      '..KKPPWWPPPPPPPPPPPPKK..',
      '.KPPPWWPPPPPPPPPPPPPPPK.',
      '.KPPPPKWKPPPPPPKWKPPPPK.',
      'KPPPPPK' + eye + 'KPPPPPPK' + eye + 'KPPPPPK',
      'KPPPBBPPPPKKKKPPPPBBPPPK',
      'KPPPPPPPPPPPPPPPPPPPPPPK',
      'KSSSSSSPPPPPPPPPPSSSSSSK',
      '.KSSSSSSSSSSSSSSSSSSSSK.',
      '..KKKKKKKKKKKKKKKKKKKK..',
      '........................',
      '........................',
      '........................',
    ];
  }

  return [
    '........................',
    '........................',
    '.......KKKKKKKKKK.......',
    '.....KKPPPPPPPPPPKK.....',
    '....KPPWWPPPPPPPPPPK....',
    '...KPPWWPPPPPPPPPPPPK...',
    '..KPPPPPPPPPPPPPPPPPPK..',
    '..KPPPKWKPPPPPPKWKPPPK..',
    '..KPPPK' + eye + 'KPPPPPPK' + eye + 'KPPPK..',
    '..KPPBBPPPKKKKPPPBPPPK..',
    '..KPPPPPPPPPPPPPPPPPPK..',
    '..KSSSSPPPPPPPPPPSSSSK..',
    '...KSSSSPPPPPPPPSSSSK...',
    '....KSSSSSSSSSSSSSSK....',
    '.....KKKKKKKKKKKKKK.....',
    '........................',
    '........................',
    '........................',
  ];
}

function buildBirdGrid(behavior: PetBehavior, frame: number): string[] {
  const airborne =
    behavior === 'fly' ||
    behavior === 'chase' ||
    behavior === 'bonked' ||
    behavior === 'dragged';
  const wingUp = airborne && frame % 2 === 0;
  const wingDown = airborne && frame % 2 === 1;
  const step = frame % 2 === 1 && behavior === 'walk';

  if (behavior === 'sleep') {
    return [
      '........................',
      '........................',
      '........................',
      '........................',
      '........KKKKKK..........',
      '......KKPPPPPPKK........',
      '.....KPPPPPPPPPPK.......',
      '....KPPPPPKKPPPPPK......',
      '...KPPPPPPPPPPPPPPKK....',
      '..KKKPPPBBPPPPPPDDDDK...',
      '.KSSPKPPPPSSSSPPKKKK....',
      'KSSSPKPPSSLLLLSSPPK.....',
      '.KKKKPPSSLLLLLLSSPK.....',
      '....KPPSSLLLLLLSSPK.....',
      '.....KSSSLLLLLLSSK......',
      '......KKKKKKKKKKK.......',
      '........................',
      '........................',
    ];
  }

  const eye1 =
    behavior === 'bonked' ? '.....KPPPPPPPPKXPPK.....' : '.....KPPPPPPPPKWPPK.....';
  const eye2 =
    behavior === 'bonked' ? '.....KPPPPPPPPXXPPK.....' : '.....KPPPPPPPPKEPPK.....';

  if (wingUp) {
    return [
      '...KKK...KK.............',
      '..KSSPK.KPPK............',
      '..KSSSPKKKKKKK..........',
      '...KSSSPPPPPPPKK........',
      '....KSSPPPPPPPPPK.......',
      eye1,
      eye2,
      '....KPPPPPPBBPPPDDDDK...',
      '...KPPPPPPPPPPPPDDDDDK..',
      '.KKKPPSSPPPPPPPPKKKKK...',
      'KSSPKPSSLLLLLLSSPPK.....',
      'KSSSPKPPPLLLLLLPPK......',
      '.KKKKPPPSSLLLLSSPK......',
      '.....KPPPPSSSSPPK.......',
      '......KKKKKKKKKK........',
      '.......KDD..DDK.........',
      '........................',
      '........................',
    ];
  }

  return [
    '.........KK.............',
    '........KPPK............',
    '.......KKKKKKK..........',
    '......KPPPPPPPKK........',
    '.....KPPPPPPPPPPK.......',
    eye1,
    eye2,
    '....KPPPPPPBBPPPDDDDK...',
    '...KPPPPPPPPPPPPDDDDDK..',
    wingDown ? '..KKKPPPPPPPPPPPKKKKK...' : '.KKKPPPPPPPPPPPPKKKKK...',
    wingDown ? '.KSSPKPPSSLLLLSSPPK.....' : 'KSSPKPPPSSLLLLSSPPK.....',
    wingDown ? 'KSSSPKPPSSLLLLLLSSK.....' : 'KSSSPKKPPSSLLLLSSPK.....',
    wingDown ? '.KKKKKPPSSSSSSSSSPK.....' : '.KKKK.KPPPSSSSSSPPK.....',
    wingDown ? '....KSSSSPPPPPPSSK......' : '......KPPPSSSSSSPK......',
    wingDown ? '.....KKKKKKKKKKKK.......' : '.......KKKKKKKKKK.......',
    step ? '.......KD....DDK........' : '.......KDD...DDK........',
    step ? '......KKK....KKK........' : '......KKKK..KKKK........',
    '........................',
  ];
}

function buildDragonGrid(behavior: PetBehavior, frame: number): string[] {
  const airborne =
    behavior === 'fly' ||
    behavior === 'chase' ||
    behavior === 'bonked' ||
    behavior === 'dragged';
  const wingUp = airborne && frame % 2 === 0;
  const wingDown = airborne && frame % 2 === 1;
  const step = frame % 2 === 1 && behavior === 'walk';

  if (behavior === 'sleep') {
    return [
      '........................',
      '........................',
      '........................',
      '........KK..KK..........',
      '.......KDK..KDK.........',
      '......KPPKKKKPPK........',
      '.....KPPPPPPPPPPKK......',
      '....KPPPPKKPPPPPPPK.....',
      '...KPPPPPPPPPPPPPPPK....',
      '..KDPPPPPPPPPPPPDDPK....',
      '.KSSPPPPSSSSSSPPPPPK....',
      'KSSSPPPPSSLLLLSSKKKK....',
      'KDKPPPPPPPSSSSPPPK......',
      '.KKKKKKKKKKKKKKKK.......',
      '........................',
      '........................',
      '........................',
      '........................',
    ];
  }

  const eye1 =
    behavior === 'bonked' ? '.......KPPPPPPKXPPPK....' : '.......KPPPPPPKWPPPK....';
  const eye2 =
    behavior === 'bonked' ? '.......KPPPPPPXXPPPK....' : '.......KPPPPPPKEPPPK....';

  return [
    wingUp ? '..KKKK....KK..KK........' : '..........KK..KK........',
    wingUp ? '.KDDDDK..KDK..KDK.......' : '.........KDK..KDK.......',
    wingUp ? 'KDDSSDDK.KPPKKPPKK......' : '........KPPPKKPPPK......',
    wingUp ? '.KSSSSPKKPPPPPPPPPK.....' : '.......KPPPPPPPPPPK.....',
    wingUp ? '..KSSSPPPPPPPPPPPPPK....' : '.......KPPPPPPPPPPPK....',
    eye1,
    eye2,
    '......KPPPPPPBBPPKDK....',
    '......KPPPPPPPPPPPK.....',
    wingDown ? '..KKKKKPPPPPPPPKKKK.....' : '...KKKKPPPPPPPPKKKK.....',
    wingDown ? '.KDDDDKPSSLLLLSPPK......' : '..KDDDKPSSLLLLSPPK......',
    wingDown ? 'KDDSSDDKPPPLLLLPPK......' : '.KSSPPPKPPPLLLLPPK......',
    wingDown ? '.KSSSSPKSSLLLLSSPK......' : 'KDKPPPPKSSLLLLSSPK......',
    'KKPPPPPKPPPPPPPPPK......',
    '.KKKPPPKSSPPPPSSPK......',
    step ? '...KPPK..KPK.KPK........' : '....KPPK.KPK..KPK.......',
    step ? '...KKK...KKK.KKK........' : '....KKK..KKK..KKK.......',
    '........................',
  ];
}

export function drawPetEntity(
  ctx: CanvasRenderingContext2D,
  species: PetSpecies,
  variantIndex: number,
  accessory: AccessoryId,
  behavior: PetBehavior,
  frame: number,
  x: number,
  y: number,
  facing: -1 | 1,
  scale = 1
): void {
  const info = SPECIES_CATALOG[species];
  const variant = info.variants[variantIndex] ?? info.variants[0];

  const palette: Palette = {
    K: '#3A2838',
    W: '#FFFDF7',
    E: '#2B1D29',
    P: variant.primary,
    L: variant.secondary,
    S: variant.shade,
    D: variant.detail,
    B: '#F47C98',
    X: '#E55377',
  };

  let grid: string[];
  switch (species) {
    case 'cat':
      grid = buildCatGrid(behavior, frame);
      break;
    case 'duck':
      grid = buildDuckGrid(behavior, frame);
      break;
    case 'shiba':
      grid = buildShibaGrid(behavior, frame);
      break;
    case 'fox':
      grid = buildFoxGrid(behavior, frame);
      break;
    case 'crab':
      grid = buildCrabGrid(behavior, frame);
      break;
    case 'slime':
      grid = buildSlimeGrid(behavior, frame);
      break;
    case 'bird':
      grid = buildBirdGrid(behavior, frame);
      break;
    case 'dragon':
      grid = buildDragonGrid(behavior, frame);
      break;
  }

  const flipX = facing === -1;
  drawSprite(ctx, grid, x, y, scale, palette, flipX);

  if (accessory !== 'none' && behavior !== 'sleep') {
    const acc = ACCESSORY_GRIDS[accessory];
    const accCols = acc.grid[0].length;
    const bodyCols = grid[0].length;
    const ax = x + Math.round(((bodyCols - accCols) * scale) / 2);
    const ay = y + acc.dy * scale;
    drawSprite(ctx, acc.grid, ax, ay, scale, acc.pal, flipX);
  }
}
