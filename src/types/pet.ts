export type PetSpecies =
  | 'cat'
  | 'shiba'
  | 'duck'
  | 'fox'
  | 'crab'
  | 'slime'
  | 'bird'
  | 'dragon';

export type AccessoryId =
  | 'none'
  | 'crown'
  | 'shades'
  | 'sprout'
  | 'wizard'
  | 'headphones'
  | 'halo';

export type ArenaPropId =
  | 'trampoline'
  | 'box'
  | 'wheel'
  | 'bowl'
  | 'scratcher'
  | 'beanbag'
  | 'boombox';

export type SceneId = 'desk' | 'sakura' | 'beach' | 'castle' | 'galau';

export type ToolMode = 'hand' | 'whip' | 'ball' | 'laser' | 'snack';

export type PetBehavior =
  | 'idle'
  | 'walk'
  | 'fly'
  | 'chase'
  | 'sleep'
  | 'dragged'
  | 'bonked'
  | 'focus'
  | 'sit';

export interface PlatformSpec {
  id: string;
  xRatio: number; // 0..1 of stage width
  yRatio: number; // 0..1 of floorY (proportional vertical placement)
  wRatio: number; // 0..1 of stage width
  label?: string;
}

export interface PlatformRect {
  id: string;
  x: number;
  y: number;
  w: number;
}

export interface SceneConfig {
  id: SceneId;
  name: string;
  description: string;
  skyTop: string;
  skyBottom: string;
  wallColor: string;
  floorColor: string;
  floorAccent: string;
  platformColor: string;
  platforms: PlatformSpec[];
  trampolineRatio: number;
  boxRatio: number;
  weather: 'rain' | 'petals' | 'sparkle' | 'embers' | 'downpour';
}

export interface SavedPet {
  id: string;
  name: string;
  species: PetSpecies;
  variant: number; // 0 or 1 color palette
  accessory: AccessoryId;
}

export interface PetEntity extends SavedPet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  squash: number; // 0 = normal, >0 = wide/squished on impact, <0 = stretched in jump
  facing: -1 | 1;
  grounded: boolean;
  behavior: PetBehavior;
  behaviorTimer: number;
  bonkTimer: number;
  whipCooldown: number;
  energy: number;
  speech: string | null;
  speechTimer: number;
  animFrame: number;
}

export interface BallEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  color: string;
  ttl: number;
}

export interface SnackEntity {
  id: number;
  kind: 'fish' | 'bone' | 'berry';
  x: number;
  y: number;
  vy: number;
  grounded: boolean;
  ttl: number;
}

export interface ComicPopup {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  life: number;
}

export interface Particle {
  id: number;
  kind: 'heart' | 'sparkle' | 'star' | 'sweat' | 'zzz';
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export interface PlaygroundSave {
  bonkCount: number;
  activeScene: SceneId;
  activeProps: ArenaPropId[];
  pets: SavedPet[];
  muted: boolean;
  calmMotion: boolean;
}
