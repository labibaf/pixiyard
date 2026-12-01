import type { AccessoryId, ArenaPropId, PetSpecies } from '../types/pet';

export interface SpeciesInfo {
  id: PetSpecies;
  label: string;
  canFly?: boolean;
  tagline: string;
  variants: [
    { name: string; primary: string; secondary: string; shade: string; detail: string },
    { name: string; primary: string; secondary: string; shade: string; detail: string },
  ];
}

export const SPECIES_CATALOG: Record<PetSpecies, SpeciesInfo> = {
  cat: {
    id: 'cat',
    label: 'Kucing',
    tagline: 'Suka masuk kardus, ngejar laser, dan nge-judge kodemu.',
    variants: [
      {
        name: 'Oren Bar-Bar',
        primary: '#F59E42',
        secondary: '#FFEAD0',
        shade: '#CC7324',
        detail: '#F47C98',
      },
      {
        name: 'Tuxedo Kalem',
        primary: '#423C52',
        secondary: '#FFFDF7',
        shade: '#2B2638',
        detail: '#F47C98',
      },
    ],
  },
  duck: {
    id: 'duck',
    label: 'Bebek Karet',
    tagline: 'Teman rubber-duck debugging terbaik pas lagi stuck.',
    variants: [
      {
        name: 'Kuning Klasik',
        primary: '#FFD646',
        secondary: '#FFF6C4',
        shade: '#DFAC1C',
        detail: '#EB7823',
      },
      {
        name: 'Bebek Mint',
        primary: '#7ED6B8',
        secondary: '#E4FBF3',
        shade: '#4FA98C',
        detail: '#EB7823',
      },
    ],
  },
  shiba: {
    id: 'shiba',
    label: 'Anjing Shiba',
    tagline: 'Enerjik banget, paling jago sundul bola.',
    variants: [
      {
        name: 'Shiba Cokelat',
        primary: '#E08E45',
        secondary: '#FFF5E1',
        shade: '#B56728',
        detail: '#3A2838',
      },
      {
        name: 'Black Tan',
        primary: '#443B4A',
        secondary: '#F5D6AC',
        shade: '#2B2430',
        detail: '#3A2838',
      },
    ],
  },
  fox: {
    id: 'fox',
    label: 'Rubah Api',
    tagline: 'Lincah loncat ke rak paling tinggi.',
    variants: [
      {
        name: 'Merah Senja',
        primary: '#E8613C',
        secondary: '#FFF7EB',
        shade: '#BA4022',
        detail: '#3D272A',
      },
      {
        name: 'Rubah Salju',
        primary: '#E6ECF5',
        secondary: '#FFFFFF',
        shade: '#B6C6DC',
        detail: '#6A8CB8',
      },
    ],
  },
  crab: {
    id: 'crab',
    label: 'Kepiting',
    tagline: 'Jalannya miring tapi capitnya siap nangkep snack.',
    variants: [
      {
        name: 'Merah Pantai',
        primary: '#E85365',
        secondary: '#FFB3BD',
        shade: '#BA3245',
        detail: '#3A2838',
      },
      {
        name: 'Kepiting Biru',
        primary: '#4D9DE0',
        secondary: '#B8E0FF',
        shade: '#3176B5',
        detail: '#3A2838',
      },
    ],
  },
  slime: {
    id: 'slime',
    label: 'Slime Dev',
    tagline: 'Kenyal kayak jelly, tahan banting waktu dipecut.',
    variants: [
      {
        name: 'Matcha Slime',
        primary: '#62C370',
        secondary: '#D2FAD7',
        shade: '#3C994B',
        detail: '#245934',
      },
      {
        name: 'Berry Slime',
        primary: '#B374E8',
        secondary: '#EDD9FF',
        shade: '#8648BE',
        detail: '#4D2573',
      },
    ],
  },
  bird: {
    id: 'bird',
    label: 'Burung Pipit',
    canFly: true,
    tagline: 'Terbang bebas keliling ruangan, suka ngejar laser di udara.',
    variants: [
      {
        name: 'Biru Langit',
        primary: '#4DA6E8',
        secondary: '#FFF5D6',
        shade: '#2E72B2',
        detail: '#F28C28',
      },
      {
        name: 'Kenari Kuning',
        primary: '#FFD13B',
        secondary: '#FFF9DB',
        shade: '#D69918',
        detail: '#EB6A25',
      },
    ],
  },
  dragon: {
    id: 'dragon',
    label: 'Naga Mini',
    canFly: true,
    tagline: 'Naga mungil bersayap yang hobi melayang jaga repo dari atas.',
    variants: [
      {
        name: 'Naga Zamrud',
        primary: '#52C478',
        secondary: '#D6FAD8',
        shade: '#2D8C50',
        detail: '#F2B830',
      },
      {
        name: 'Naga Ruby',
        primary: '#E55377',
        secondary: '#FFE0EA',
        shade: '#AD2B4D',
        detail: '#FFD65A',
      },
    ],
  },
};

export function isFlyingSpecies(species: PetSpecies): boolean {
  return Boolean(SPECIES_CATALOG[species]?.canFly);
}

export const ACCESSORY_CATALOG: Record<
  AccessoryId,
  { id: AccessoryId; name: string; desc: string }
> = {
  none: { id: 'none', name: 'Polosan', desc: 'Tampil natural apa adanya.' },
  sprout: { id: 'sprout', name: 'Tunas Daun', desc: 'Daun segar tumbuh di kepala.' },
  shades: { id: 'shades', name: 'Kacamata Kece', desc: 'Auto jadi senior dev paling cool.' },
  headphones: {
    id: 'headphones',
    name: 'Headphone Lo-Fi',
    desc: 'Dengerin musik sambil nemenin ngoding.',
  },
  crown: { id: 'crown', name: 'Mahkota Emas', desc: 'Raja dan ratu playground.' },
  wizard: { id: 'wizard', name: 'Topi Penyihir', desc: 'Bisa debug bug gaib.' },
  halo: { id: 'halo', name: 'Halo Emas', desc: 'Aura pet paling baik sedunia.' },
};

export interface ArenaPropConfig {
  id: ArenaPropId;
  name: string;
  xRatio: number;
  width: number;
  desc: string;
}

export const ARENA_PROPS: Record<ArenaPropId, ArenaPropConfig> = {
  scratcher: {
    id: 'scratcher',
    name: 'Tiang Bulu Kucing',
    xRatio: 0.06,
    width: 32,
    desc: 'Bulu mainan goyang yang suka dicakar dan dikejar pet.',
  },
  wheel: {
    id: 'wheel',
    name: 'Roda Lari',
    xRatio: 0.19,
    width: 44,
    desc: 'Pet bakal lari muterin roda buat cardio biar gak mager.',
  },
  trampoline: {
    id: 'trampoline',
    name: 'Trampolin Pegas',
    xRatio: 0.34,
    width: 48,
    desc: 'Melontarkan pet dan bola tinggi ke udara.',
  },
  beanbag: {
    id: 'beanbag',
    name: 'Bantal Beanbag',
    xRatio: 0.5,
    width: 48,
    desc: 'Bantal empuk peredam jatuh pas pet dilempar atau dipecut.',
  },
  boombox: {
    id: 'boombox',
    name: 'Boombox Retro',
    xRatio: 0.64,
    width: 44,
    desc: 'Memutar nada musik pixel dan bikin pet di dekatnya joget.',
  },
  bowl: {
    id: 'bowl',
    name: 'Mangkuk Snack',
    xRatio: 0.76,
    width: 36,
    desc: 'Tempat ngemil otomatis biar pet makin betah.',
  },
  box: {
    id: 'box',
    name: 'Kardus Nyaman',
    xRatio: 0.87,
    width: 52,
    desc: 'Tempat favorit kucing dan pet buat tidur siang.',
  },
};
