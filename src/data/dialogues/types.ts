import type { PetSpecies, SceneId } from '../../types/pet';

export type InteractionDialogueKey =
  | 'whipped'
  | 'dragged'
  | 'thrown'
  | 'petted'
  | 'ball'
  | 'laser'
  | 'snack'
  | 'trampoline'
  | 'box'
  | 'wheel'
  | 'boombox'
  | 'scratcher'
  | 'beanbag'
  | 'bowl'
  | 'focus'
  | 'sleep';

export interface SceneDialoguePack {
  sceneId: SceneId;
  sceneEntry: Record<PetSpecies, string[]>;
  idle: string[];
  sceneComments: string[];
  speciesIdle: Record<PetSpecies, string[]>;
  banterPairs: [string, string][];
  banterThirdLine: string[];
  interactions: Record<InteractionDialogueKey, string[]>;
  speciesReactions?: Partial<Record<PetSpecies, Partial<Record<InteractionDialogueKey, string[]>>>>;
  comicWords: string[];
}
