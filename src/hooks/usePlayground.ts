import { useCallback, useEffect, useState } from 'react';
import { chiptune } from '../audio/chiptune';
import { ACCESSORY_CATALOG, ARENA_PROPS, SPECIES_CATALOG } from '../data/catalog';
import { SCENES } from '../scenes';
import type {
  AccessoryId,
  ArenaPropId,
  PetSpecies,
  PlaygroundSave,
  SavedPet,
  SceneId,
} from '../types/pet';

const STORAGE_KEY = 'pixiyard_playground_v1';

const DEFAULT_SAVE: PlaygroundSave = {
  bonkCount: 0,
  activeScene: 'desk',
  activeProps: ['scratcher', 'trampoline', 'boombox', 'box'],
  pets: [
    {
      id: 'pet-oren',
      name: 'Oren',
      species: 'cat',
      variant: 0,
      accessory: 'none',
    },
    {
      id: 'pet-trump',
      name: 'trump',
      species: 'duck',
      variant: 0,
      accessory: 'sprout',
    },
  ],
  muted: false,
  calmMotion: false,
};

function loadSave(): PlaygroundSave {
  if (typeof window === 'undefined') return DEFAULT_SAVE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<PlaygroundSave>;
    const validScene =
      parsed.activeScene && parsed.activeScene in SCENES
        ? parsed.activeScene
        : DEFAULT_SAVE.activeScene;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      activeScene: validScene,
      pets:
        Array.isArray(parsed.pets) && parsed.pets.length > 0
          ? parsed.pets.slice(0, 6)
          : DEFAULT_SAVE.pets,
      activeProps: Array.isArray(parsed.activeProps)
        ? parsed.activeProps
        : DEFAULT_SAVE.activeProps,
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

export function usePlayground() {
  const [save, setSave] = useState<PlaygroundSave>(loadSave);
  const [focusDuration, setFocusDuration] = useState<number>(25 * 60);
  const [focusLeft, setFocusLeft] = useState<number>(25 * 60);
  const [focusRunning, setFocusRunning] = useState<boolean>(false);
  const [bannerText, setBannerText] = useState<string>(
    'Pilih alat di bawah: Elus/Lempar, Pecut, Lempar Bola, Laser, atau Snack!'
  );

  useEffect(() => {
    chiptune.setMuted(save.muted);
  }, [save.muted]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage failures
    }
  }, [save]);

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusLeft((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          chiptune.focusDone();
          setBannerText('Sesi fokus selesai! Semua pet bangga sama kerja kerasmu!');
          return focusDuration;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, focusDuration]);

  const recordBonk = useCallback((hits: number) => {
    if (hits <= 0) return;
    setSave((prev) => ({
      ...prev,
      bonkCount: prev.bonkCount + hits,
    }));
  }, []);

  const adoptPet = useCallback(
    (name: string, species: PetSpecies, variant: number): boolean => {
      if (save.pets.length >= 6) {
        chiptune.bonk();
        setBannerText('Playground maksimal 6 pet biar gak sesak!');
        return false;
      }
      const info = SPECIES_CATALOG[species];
      const cleanName = name.trim().slice(0, 14) || info.label;
      const newPet: SavedPet = {
        id: `pet-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        species,
        variant,
        accessory: 'none',
      };
      chiptune.adopt();
      setSave((prev) => ({
        ...prev,
        pets: [...prev.pets, newPet],
      }));
      setBannerText(`${cleanName} si ${info.label} resmi gabung ke playground!`);
      return true;
    },
    [save.pets.length]
  );

  const removePet = useCallback(
    (petId: string) => {
      if (save.pets.length <= 1) {
        chiptune.bonk();
        setBannerText('Minimal harus ada 1 pet di playground!');
        return;
      }
      chiptune.click();
      setSave((prev) => ({
        ...prev,
        pets: prev.pets.filter((p) => p.id !== petId),
      }));
      setBannerText('Pet dilepas ke rumah barunya.');
    },
    [save.pets.length]
  );

  const renamePet = useCallback((petId: string, nextName: string): boolean => {
    const cleanName = nextName.trim().slice(0, 14);
    if (!cleanName) return false;
    chiptune.click();
    setSave((prev) => ({
      ...prev,
      pets: prev.pets.map((p) => (p.id === petId ? { ...p, name: cleanName } : p)),
    }));
    setBannerText(`Nama pet diganti jadi ${cleanName}!`);
    return true;
  }, []);

  const equipAccessory = useCallback((petId: string, accessory: AccessoryId) => {
    const item = ACCESSORY_CATALOG[accessory];
    chiptune.coin();
    setSave((prev) => ({
      ...prev,
      pets: prev.pets.map((p) => (p.id === petId ? { ...p, accessory } : p)),
    }));
    setBannerText(`${item.name} terpasang!`);
  }, []);

  const selectScene = useCallback((sceneId: SceneId) => {
    const scene = SCENES[sceneId];
    chiptune.click();
    setSave((prev) => ({
      ...prev,
      activeScene: sceneId,
    }));
    setBannerText(`Lokasi pindah ke ${scene.name}!`);
  }, []);

  const toggleProp = useCallback(
    (propId: ArenaPropId) => {
      const prop = ARENA_PROPS[propId];
      chiptune.click();
      const isActive = save.activeProps.includes(propId);
      setSave((prev) => ({
        ...prev,
        activeProps: isActive
          ? prev.activeProps.filter((id) => id !== propId)
          : [...prev.activeProps, propId],
      }));
      setBannerText(
        isActive ? `${prop.name} disimpan dulu.` : `${prop.name} ditaruh di arena!`
      );
    },
    [save.activeProps]
  );

  const startFocus = useCallback((minutes: number) => {
    const secs = minutes * 60;
    chiptune.click();
    setFocusDuration(secs);
    setFocusLeft(secs);
    setFocusRunning(true);
    setBannerText(`Focus Mode ${minutes} menit dimulai! Pet ikut kerja bareng kamu.`);
  }, []);

  const stopFocus = useCallback(() => {
    chiptune.click();
    setFocusRunning(false);
    setFocusLeft(focusDuration);
    setBannerText('Focus Mode dihentikan. Pet balik main bebas!');
  }, [focusDuration]);

  const toggleMute = useCallback(() => {
    setSave((prev) => {
      const next = !prev.muted;
      chiptune.setMuted(next);
      if (!next) chiptune.click();
      return { ...prev, muted: next };
    });
  }, []);

  const toggleCalmMotion = useCallback(() => {
    chiptune.click();
    setSave((prev) => ({ ...prev, calmMotion: !prev.calmMotion }));
  }, []);

  return {
    save,
    focusLeft,
    focusRunning,
    bannerText,
    setBannerText,
    recordBonk,
    adoptPet,
    removePet,
    renamePet,
    equipAccessory,
    selectScene,
    toggleProp,
    startFocus,
    stopFocus,
    toggleMute,
    toggleCalmMotion,
  };
}
