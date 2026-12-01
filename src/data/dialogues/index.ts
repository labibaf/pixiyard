import type { PetSpecies, SceneId } from '../../types/pet';
import { beachDialogues } from './beach';
import { castleDialogues } from './castle';
import { deskDialogues } from './desk';
import { galauDialogues } from './galau';
import { sakuraDialogues } from './sakura';
import type { InteractionDialogueKey, SceneDialoguePack } from './types';

export type { InteractionDialogueKey, SceneDialoguePack };

export const SCENE_DIALOGUES: Record<SceneId, SceneDialoguePack> = {
  desk: deskDialogues,
  sakura: sakuraDialogues,
  beach: beachDialogues,
  castle: castleDialogues,
  galau: galauDialogues,
};

function pickFrom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getSceneDialoguePack(sceneId: SceneId): SceneDialoguePack {
  return SCENE_DIALOGUES[sceneId] ?? SCENE_DIALOGUES.desk;
}

export function pickIdleDialogue(sceneId: SceneId, species: PetSpecies): string {
  const pack = getSceneDialoguePack(sceneId);
  const roll = Math.random();
  if (roll < 0.45) {
    return pickFrom(pack.speciesIdle[species]);
  }
  if (roll < 0.7) {
    return pickFrom(pack.sceneComments);
  }
  return pickFrom(pack.idle);
}

export function pickInteractionDialogue(
  sceneId: SceneId,
  species: PetSpecies,
  key: InteractionDialogueKey
): string {
  const pack = getSceneDialoguePack(sceneId);
  const speciesPool = pack.speciesReactions?.[species]?.[key];
  if (speciesPool && speciesPool.length > 0 && Math.random() < 0.45) {
    return pickFrom(speciesPool);
  }
  return pickFrom(pack.interactions[key]);
}

export function pickBanterPair(sceneId: SceneId): [string, string] {
  return pickFrom(getSceneDialoguePack(sceneId).banterPairs);
}

export function pickBanterThirdLine(sceneId: SceneId): string {
  return pickFrom(getSceneDialoguePack(sceneId).banterThirdLine);
}

export function pickSceneEntryDialogue(sceneId: SceneId, species: PetSpecies): string {
  const pack = getSceneDialoguePack(sceneId);
  return pickFrom(pack.sceneEntry[species]);
}

export function pickComicWord(sceneId: SceneId): string {
  return pickFrom(getSceneDialoguePack(sceneId).comicWords);
}
