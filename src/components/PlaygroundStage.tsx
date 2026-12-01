import { useCallback, useEffect, useRef, useState, type FC } from 'react';
import { chiptune } from '../audio/chiptune';
import { isFlyingSpecies } from '../data/catalog';
import {
  pickBanterPair,
  pickBanterThirdLine,
  pickComicWord,
  pickIdleDialogue,
  pickInteractionDialogue,
  pickSceneEntryDialogue,
} from '../data/dialogues';
import {
  buildLyricBanterPair,
  buildLyricSoloComment,
  buildLyricThirdLine,
  isRealLyricLine,
} from '../data/lyricChatter';
import {
  computeSceneLayout,
  drawSceneBackdrop,
  getPropX,
  SCENES,
  type StageMetrics,
} from '../scenes';
import type { BillboardLiveSnapshot } from '../types/lyrics';
import {
  BALL_SPRITE,
  drawPetEntity,
  drawSprite,
  HEART_SPRITE,
  LAPTOP_SPRITE,
  SNACK_SPRITES,
  SPARKLE_SPRITE,
} from '../sprites/pixelData';
import type {
  ArenaPropId,
  BallEntity,
  ComicPopup,
  Particle,
  PetEntity,
  SavedPet,
  SceneId,
  SnackEntity,
  ToolMode,
} from '../types/pet';

const ENTITY_SCALE = 2;
const PET_W = 24 * ENTITY_SCALE; // 48 logical px -> ~82px CSS on desktop
const PET_H = 18 * ENTITY_SCALE; // 36 logical px -> ~61px CSS on desktop
const WHIP_NODE_COUNT = 14;
const WHIP_SEG_LEN = 8.4;

interface BubbleView {
  id: string;
  text: string;
  xPct: number;
  yPct: number;
  tone: 'normal' | 'bonk' | 'focus';
}

interface PlaygroundStageProps {
  pets: SavedPet[];
  sceneId: SceneId;
  activeProps: ArenaPropId[];
  tool: ToolMode;
  focusRunning: boolean;
  calmMotion: boolean;
  dockReservePx: number;
  onBonk: (hits: number) => void;
  onStatus: (msg: string) => void;
  getBillboardSnapshot: () => BillboardLiveSnapshot;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function distanceToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 0.0001) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function getWhipColor(nodeIndex: number): string {
  if (nodeIndex < 2) return '#FFB830';
  if (nodeIndex < 10) return nodeIndex % 2 === 0 ? '#FF2E63' : '#FFFDF7';
  return '#FFE84D';
}

function applyWhipPhysics(
  entities: PetEntity[],
  comics: ComicPopup[],
  particles: Particle[],
  nextIdRef: { current: number },
  calmMotion: boolean,
  sceneId: SceneId,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hitRadius = 38
): number {
  chiptune.whip();

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);

  let hits = 0;
  for (const p of entities) {
    if (p.whipCooldown > 0) continue;
    const cx = p.x + PET_W / 2;
    const cy = p.y + PET_H / 2;
    const dSeg = distanceToSegment(cx, cy, x1, y1, x2, y2);
    if (dSeg <= hitRadius) {
      hits += 1;
      p.whipCooldown = 30;
      const pushDir = len > 4 ? Math.sign(dx) || 1 : cx < x2 ? -1 : 1;
      const impulse = 3.2 + Math.random() * 1.4;
      p.vx = pushDir * impulse;
      p.vy = -3.5 - Math.random() * 1.2;
      p.vAngle = pushDir * (0.14 + Math.random() * 0.12);
      p.squash = -0.16;
      p.grounded = false;
      p.behavior = 'bonked';
      p.bonkTimer = 75;
      p.facing = pushDir > 0 ? -1 : 1;
      p.speech = pickInteractionDialogue(sceneId, p.species, 'whipped');
      p.speechTimer = 190;
      if (!calmMotion) {
        for (let i = 0; i < 5; i++) {
          particles.push({
            id: nextIdRef.current++,
            kind: 'star',
            x: cx + (Math.random() * 14 - 7),
            y: cy + (Math.random() * 8 - 4),
            vx: (Math.random() - 0.5) * 1.4,
            vy: -0.9 - Math.random() * 1.1,
            life: 0,
            maxLife: 24 + Math.floor(Math.random() * 14),
          });
        }
      }
      comics.push({
        id: nextIdRef.current++,
        text: pickComicWord(sceneId),
        x: cx,
        y: p.y - 6,
        color: '#FF2E63',
        life: 28,
      });
    }
  }

  return hits;
}

export const PlaygroundStage: FC<PlaygroundStageProps> = ({
  pets,
  sceneId,
  activeProps,
  tool,
  focusRunning,
  calmMotion,
  dockReservePx,
  onBonk,
  onStatus,
  getBillboardSnapshot,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stageMetrics, setStageMetrics] = useState<StageMetrics>({ w: 360, h: 220, floorY: 184 });
  const [bubbles, setBubbles] = useState<BubbleView[]>([]);

  // Mutable simulation refs for crisp 60fps
  const entitiesRef = useRef<PetEntity[]>([]);
  const ballsRef = useRef<BallEntity[]>([]);
  const snacksRef = useRef<SnackEntity[]>([]);
  const comicsRef = useRef<ComicPopup[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const nextIdRef = useRef(1);
  const tickRef = useRef(0);

  const metricsRef = useRef<StageMetrics>(stageMetrics);
  const toolRef = useRef(tool);
  const sceneRef = useRef(SCENES[sceneId]);
  const propsRef = useRef<ArenaPropId[]>(activeProps);
  const focusRef = useRef(focusRunning);
  const calmRef = useRef(calmMotion);
  const billboardFnRef = useRef(getBillboardSnapshot);
  const wheelSpinRef = useRef(0);
  const featherPhaseRef = useRef(0);
  const npcChatterTimerRef = useRef(120);
  const lastReactedLyricRef = useRef('');
  const pendingRepliesRef = useRef<
    { petId: string; text: string; delay: number; duration: number; faceToX?: number }[]
  >([]);

  useEffect(() => {
    metricsRef.current = stageMetrics;
    toolRef.current = tool;
    sceneRef.current = SCENES[sceneId];
    propsRef.current = activeProps;
    focusRef.current = focusRunning;
    calmRef.current = calmMotion;
    billboardFnRef.current = getBillboardSnapshot;
  }, [stageMetrics, tool, sceneId, activeProps, focusRunning, calmMotion, getBillboardSnapshot]);

  // Measure full-viewport container dynamically, reserving exact bottom dock height
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const pixelRatio =
        rect.width < 560 || rect.height < 480 ? 1.25 : rect.width < 920 ? 1.5 : 1.7;
      const w = Math.max(220, Math.round(rect.width / pixelRatio));
      const h = Math.max(190, Math.round(rect.height / pixelRatio));
      const dockLogical = Math.round((dockReservePx + 14) / pixelRatio);
      const floorY = Math.max(125, h - Math.max(30, dockLogical));
      setStageMetrics({ w, h, floorY });
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [dockReservePx]);

  const dragRef = useRef<{
    petId: string | null;
    startX: number;
    startY: number;
    samples: { x: number; y: number; t: number }[];
    startTime: number;
  }>({
    petId: null,
    startX: 0,
    startY: 0,
    samples: [],
    startTime: 0,
  });

  const whipStartRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const laserPosRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 160,
    y: 120,
    active: false,
  });
  const pointerRef = useRef<{
    active: boolean;
    x: number;
    y: number;
    prevX: number;
    prevY: number;
    isTouch: boolean;
  }>({
    active: false,
    x: 160,
    y: 120,
    prevX: 160,
    prevY: 120,
    isTouch: false,
  });
  const whipChainRef = useRef<{ x: number; y: number; vx: number; vy: number }[]>(
    Array.from({ length: WHIP_NODE_COUNT }, (_, idx) => ({
      x: 160,
      y: 120 + idx * 5.2,
      vx: 0,
      vy: 0,
    }))
  );
  const whipCrackRef = useRef<{
    timer: number;
    tipX: number;
    tipY: number;
    trail: { x: number; y: number }[][];
  }>({
    timer: 0,
    tipX: 0,
    tipY: 0,
    trail: [],
  });

  const setPetSpeech = useCallback((pet: PetEntity, text: string, duration = 150) => {
    pet.speech = text;
    pet.speechTimer = duration;
  }, []);

  const prevSceneIdRef = useRef<SceneId>(sceneId);
  useEffect(() => {
    if (prevSceneIdRef.current === sceneId) return;
    prevSceneIdRef.current = sceneId;
    pendingRepliesRef.current = [];
    const candidates = entitiesRef.current.filter(
      (pt) => pt.bonkTimer <= 0 && pt.behavior !== 'dragged'
    );
    const chosen = candidates.slice(0, 2);
    for (const pet of chosen) {
      if (pet.behavior === 'sleep') {
        pet.behavior = isFlyingSpecies(pet.species) ? 'fly' : 'idle';
        pet.behaviorTimer = 80;
      }
      setPetSpeech(pet, pickSceneEntryDialogue(sceneId, pet.species), 200);
    }
  }, [sceneId, setPetSpeech]);

  const spawnParticles = useCallback(
    (kind: Particle['kind'], count: number, x: number, y: number) => {
      if (calmRef.current) return;
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          id: nextIdRef.current++,
          kind,
          x: x + (Math.random() * 14 - 7),
          y: y + (Math.random() * 8 - 4),
          vx: (Math.random() - 0.5) * 1.4,
          vy: -0.9 - Math.random() * 1.1,
          life: 0,
          maxLife: 24 + Math.floor(Math.random() * 14),
        });
      }
    },
    []
  );

  const addComic = useCallback((text: string, x: number, y: number, color = '#E55377') => {
    comicsRef.current.push({
      id: nextIdRef.current++,
      text,
      x,
      y,
      color,
      life: 28,
    });
  }, []);

  // Sync SavedPet list into live PetEntity list
  useEffect(() => {
    const prevList = entitiesRef.current;
    const existingMap = new Map(prevList.map((e) => [e.id, e]));
    const { w, floorY } = metricsRef.current;
    const nextList: PetEntity[] = [];

    pets.forEach((saved, index) => {
      const prev = existingMap.get(saved.id);
      if (prev) {
        prev.name = saved.name;
        prev.species = saved.species;
        prev.variant = saved.variant;
        prev.accessory = saved.accessory;
        nextList.push(prev);
      } else {
        const canFly = isFlyingSpecies(saved.species);
        nextList.push({
          id: saved.id,
          name: saved.name,
          species: saved.species,
          variant: saved.variant,
          accessory: saved.accessory,
          x: Math.min(w - PET_W - 10, 44 + index * 48),
          y: canFly ? Math.max(36, Math.round(floorY * 0.42)) : floorY - PET_H - 12,
          vx: (index % 2 === 0 ? 1 : -1) * (canFly ? 0.58 : 0.28),
          vy: canFly ? -0.25 : 0,
          angle: 0,
          vAngle: 0,
          squash: 0,
          facing: index % 2 === 0 ? 1 : -1,
          grounded: false,
          behavior: canFly ? 'fly' : 'walk',
          behaviorTimer: 140 + index * 40,
          bonkTimer: 0,
          whipCooldown: 0,
          energy: 100,
          speech: `Halo! Aku ${saved.name}!`,
          speechTimer: 180,
          animFrame: 0,
        });
      }
    });

    entitiesRef.current = nextList;
  }, [pets]);

  const executeWhipAt = useCallback(
    (x1: number, y1: number, x2: number, y2: number, isTouch = false) => {
      const hits = applyWhipPhysics(
        entitiesRef.current,
        comicsRef.current,
        particlesRef.current,
        nextIdRef,
        calmRef.current,
        sceneRef.current.id,
        x1,
        y1,
        x2,
        y2,
        isTouch ? 44 : 38
      );

      // Snap the actual physics whip chain forward toward the strike target
      const chain = whipChainRef.current;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      const len = Math.max(1, dist);
      const nx = dx / len;
      const ny = dy / len;

      // Save pre-crack silhouette for the whip afterimage trail
      const snapPre = chain.map((n) => ({ x: n.x, y: n.y }));
      // Drive whip wave down the chain toward target
      const reach = Math.min(96, Math.max(48, dist));
      for (let i = 1; i < chain.length; i++) {
        const t = i / (chain.length - 1);
        const arc = Math.sin(t * Math.PI) * 10;
        chain[i].x = chain[0].x + nx * reach * t - ny * arc;
        chain[i].y = chain[0].y + ny * reach * t + nx * arc;
        chain[i].vx = nx * (2.8 + t * 5.2);
        chain[i].vy = ny * (2.8 + t * 5.2) - 1.2;
      }

      const tip = chain[chain.length - 1];
      whipCrackRef.current = {
        timer: 16,
        tipX: tip.x,
        tipY: tip.y,
        trail: [snapPre, chain.map((n) => ({ x: n.x, y: n.y }))],
      };

      if (hits > 0) {
        onBonk(hits);
        onStatus(`Kena pecut ${hits}x! WADUH!`);
      }
    },
    [onBonk, onStatus]
  );

  const spawnBallAt = useCallback((x: number, y: number) => {
    const { w, floorY } = metricsRef.current;
    const colors = ['#E55377', '#FFD65A', '#62B6E5'];
    ballsRef.current = [
      ...ballsRef.current.slice(-1),
      {
        id: nextIdRef.current++,
        x: Math.max(10, Math.min(w - 20, x - 6)),
        y: Math.max(10, Math.min(floorY - 16, y - 6)),
        vx: (Math.random() - 0.5) * 4.2,
        vy: -2.2,
        angle: 0,
        color: pick(colors),
        ttl: 900,
      },
    ];
    chiptune.boing();
  }, []);

  const spawnSnackAt = useCallback((x: number, y: number) => {
    const { w, floorY } = metricsRef.current;
    const kinds: SnackEntity['kind'][] = ['fish', 'bone', 'berry'];
    snacksRef.current = [
      ...snacksRef.current.slice(-4),
      {
        id: nextIdRef.current++,
        kind: pick(kinds),
        x: Math.max(12, Math.min(w - 24, x - 8)),
        y: Math.max(8, Math.min(floorY - 16, y)),
        vy: 0,
        grounded: false,
        ttl: 700,
      },
    ];
    chiptune.click();
  }, []);

  // Main physics + canvas render loop (delta-time normalized to 60fps reference)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastBubbleSync = 0;
    let animClock = 0;

    const step = (now: number) => {
      const elapsedMs = Math.max(0, Math.min(50, now - lastTime));
      lastTime = now;
      const dt = (elapsedMs / 1000) * 60; // 1.0 at 60Hz, 0.5 at 120Hz

      tickRef.current += dt;
      animClock += elapsedMs;
      const tick = tickRef.current;
      const advanceAnim = animClock >= 220;
      if (advanceAnim) animClock = 0;

      const scene = sceneRef.current;
      const calm = calmRef.current;
      const metrics = metricsRef.current;
      const { w, floorY } = metrics;
      const layout = computeSceneLayout(scene, w, floorY);

      // 1. Update Balls (gravity, wall/platform/floor restitution, rolling spin)
      const nextBalls: BallEntity[] = [];
      for (const b of ballsRef.current) {
        b.ttl -= dt;
        if (b.ttl <= 0) continue;
        const prevBallBottom = b.y + 11;
        b.vy += 0.16 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        // Air drag
        b.vx *= Math.pow(0.995, dt);
        b.angle += b.vx * 0.08 * dt;

        if (b.x <= 2) {
          b.x = 2;
          b.vx = Math.abs(b.vx) * 0.82;
          chiptune.bounce();
        } else if (b.x >= w - 24) {
          b.x = w - 24;
          b.vx = -Math.abs(b.vx) * 0.82;
          chiptune.bounce();
        }

        if (b.y <= 2) {
          b.y = 2;
          b.vy = Math.abs(b.vy) * 0.75;
        }

        // Bounce off platforms
        if (b.vy > 0) {
          for (const plat of layout.platforms) {
            if (
              b.x + 20 > plat.x &&
              b.x + 4 < plat.x + plat.w &&
              prevBallBottom <= plat.y + 6 &&
              b.y + 22 >= plat.y
            ) {
              b.y = plat.y - 22;
              if (Math.abs(b.vy) > 0.7) {
                b.vy = -Math.abs(b.vy) * 0.74;
                chiptune.bounce();
              } else {
                b.vy = 0;
                b.vx *= Math.pow(0.97, dt);
              }
              break;
            }
          }
        }

        if (b.y >= floorY - 22) {
          b.y = floorY - 22;
          if (Math.abs(b.vy) > 0.8) {
            b.vy = -Math.abs(b.vy) * 0.74;
            b.vx *= 0.94;
            chiptune.bounce();
          } else {
            b.vy = 0;
            // Rolling friction on ground
            b.vx *= Math.pow(0.975, dt);
            if (Math.abs(b.vx) < 0.03) b.vx = 0;
          }
          if (propsRef.current.includes('trampoline')) {
            const trampX = getPropX('trampoline', w);
            if (b.x > trampX - 8 && b.x < trampX + 48) {
              b.vy = -6.2;
              chiptune.boing();
            }
          }
          if (propsRef.current.includes('beanbag')) {
            const bagX = getPropX('beanbag', w);
            if (b.x > bagX - 4 && b.x < bagX + 44) {
              b.vy *= 0.3;
              b.vx *= 0.7;
            }
          }
        }

        // Ball-pet elastic nudge when moving fast
        for (const p of entitiesRef.current) {
          if (p.behavior === 'dragged' || p.behavior === 'chase') continue;
          const dx = b.x + 12 - (p.x + PET_W / 2);
          const dy = b.y + 11 - (p.y + PET_H / 2);
          if (Math.hypot(dx, dy) < 26 && Math.hypot(b.vx, b.vy) > 1.5) {
            p.vx += b.vx * 0.25;
            b.vx = -b.vx * 0.65;
            b.vy = Math.min(b.vy, -2.0);
            p.squash = 0.16;
            chiptune.bounce();
          }
        }
        nextBalls.push(b);
      }
      ballsRef.current = nextBalls;

      // 2. Update Snacks
      const nextSnacks: SnackEntity[] = [];
      for (const s of snacksRef.current) {
        s.ttl -= dt;
        if (s.ttl <= 0) continue;
        if (!s.grounded) {
          s.vy += 0.14 * dt;
          s.y += s.vy * dt;
          for (const plat of layout.platforms) {
            if (
              s.vy >= 0 &&
              s.x + 24 > plat.x &&
              s.x < plat.x + plat.w &&
              s.y + 18 >= plat.y &&
              s.y + 18 <= plat.y + 12
            ) {
              s.y = plat.y - 18;
              s.vy = 0;
              s.grounded = true;
            }
          }
          if (s.y >= floorY - 18) {
            s.y = floorY - 18;
            s.vy = 0;
            s.grounded = true;
          }
        }
        nextSnacks.push(s);
      }
      snacksRef.current = nextSnacks;

      // 3. Update Pets
      const petsList = entitiesRef.current;
      for (const p of petsList) {
        if (advanceAnim) {
          p.animFrame = (p.animFrame + 1) % 100;
        }
        if (p.speechTimer > 0) {
          p.speechTimer = Math.max(0, p.speechTimer - dt);
          if (p.speechTimer === 0) p.speech = null;
        }
        if (p.whipCooldown > 0) {
          p.whipCooldown = Math.max(0, p.whipCooldown - dt);
        }

        if (p.behavior === 'dragged') continue;

        if (p.bonkTimer > 0) {
          p.bonkTimer = Math.max(0, p.bonkTimer - dt);
          if (p.bonkTimer === 0) {
            if (isFlyingSpecies(p.species) && !p.grounded) {
              p.behavior = 'fly';
              p.behaviorTimer = 90;
            } else if (p.grounded) {
              p.behavior = 'idle';
              p.behaviorTimer = 60;
            }
          }
        }

        const canFly = isFlyingSpecies(p.species);

        if (p.bonkTimer <= 0) {
          const nearestSnack = snacksRef.current[0];
          const nearestBall = ballsRef.current[0];

          if (focusRef.current) {
            p.behavior = 'focus';
            p.vx *= Math.pow(0.8, dt);
            if (!p.speech && Math.random() < 0.0025 * dt) {
              setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'focus'), 180);
            }
          } else if (laserPosRef.current.active && toolRef.current === 'laser') {
            p.behavior = 'chase';
            const dx = laserPosRef.current.x - (p.x + PET_W / 2);
            if (Math.abs(dx) > 6) {
              p.vx = Math.sign(dx) * (canFly ? 1.6 : 1.45);
              p.facing = dx > 0 ? 1 : -1;
            } else {
              p.vx *= Math.pow(0.65, dt);
            }
            if (canFly) {
              const dy = laserPosRef.current.y - (p.y + PET_H / 2);
              p.vy = Math.abs(dy) > 6 ? Math.sign(dy) * 1.2 : p.vy * Math.pow(0.7, dt);
              p.grounded = false;
            }
            if (!p.speech && Math.random() < 0.006 * dt) {
              setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'laser'), 130);
            }
          } else if (nearestSnack) {
            p.behavior = 'chase';
            const dx = nearestSnack.x + 12 - (p.x + PET_W / 2);
            p.vx = Math.abs(dx) > 6 ? Math.sign(dx) * (canFly ? 1.6 : 1.45) : 0;
            if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
            if (canFly) {
              const dy = nearestSnack.y + 8 - (p.y + PET_H / 2);
              p.vy = Math.abs(dy) > 6 ? Math.sign(dy) * 1.2 : p.vy * Math.pow(0.7, dt);
              p.grounded = false;
            } else if (p.grounded && nearestSnack.y < p.y - 24 && Math.abs(dx) < 56) {
              p.vy = -4.2;
              p.grounded = false;
            }
            if (
              Math.hypot(
                p.x + PET_W / 2 - (nearestSnack.x + 12),
                p.y + PET_H / 2 - (nearestSnack.y + 8)
              ) < 32
            ) {
              snacksRef.current = snacksRef.current.filter((sn) => sn.id !== nearestSnack.id);
              chiptune.snack();
              spawnParticles('heart', 4, p.x + PET_W / 2, p.y);
              setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'snack'), 150);
            }
          } else if (nearestBall) {
            p.behavior = 'chase';
            const dx = nearestBall.x + 12 - (p.x + PET_W / 2);
            p.vx = Math.abs(dx) > 6 ? Math.sign(dx) * (canFly ? 1.65 : 1.55) : 0;
            if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
            if (canFly) {
              const dy = nearestBall.y + 11 - (p.y + PET_H / 2);
              p.vy = Math.abs(dy) > 6 ? Math.sign(dy) * 1.2 : p.vy * Math.pow(0.7, dt);
              p.grounded = false;
            }
            if (
              Math.hypot(
                p.x + PET_W / 2 - (nearestBall.x + 12),
                p.y + PET_H / 2 - (nearestBall.y + 11)
              ) < 32
            ) {
              nearestBall.vx = p.facing * (2.4 + Math.random() * 1.4);
              nearestBall.vy = -3.6 - Math.random() * 0.9;
              if (p.grounded) {
                p.vy = -2.4;
                p.grounded = false;
              }
              chiptune.boing();
              if (!p.speech && Math.random() < 0.45) {
                setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'ball'), 140);
              }
            }
          } else {
            p.behaviorTimer -= dt;
            if (p.behaviorTimer <= 0) {
              const roll = Math.random();
              if (canFly) {
                if (roll < 0.06) {
                  p.behavior = 'sleep';
                  p.vx = 0;
                  p.behaviorTimer = 130 + Math.floor(Math.random() * 80);
                } else if (roll < 0.28) {
                  p.behavior = 'idle';
                  p.vx = 0;
                  p.behaviorTimer = 85 + Math.floor(Math.random() * 90);
                } else {
                  p.behavior = 'fly';
                  const dir = Math.random() < 0.5 ? -1 : 1;
                  p.facing = dir;
                  p.vx = dir * (0.55 + Math.random() * 0.42);
                  p.vy = (Math.random() - 0.55) * 0.9;
                  p.grounded = false;
                  p.behaviorTimer = 140 + Math.floor(Math.random() * 140);
                }
              } else if (roll < 0.08) {
                p.behavior = 'sleep';
                p.vx = 0;
                p.behaviorTimer = 140 + Math.floor(Math.random() * 80);
              } else if (roll < 0.44) {
                p.behavior = 'idle';
                p.vx = 0;
                p.behaviorTimer = 95 + Math.floor(Math.random() * 100);
              } else {
                p.behavior = 'walk';
                const dir = Math.random() < 0.5 ? -1 : 1;
                p.facing = dir;
                p.vx = dir * (0.36 + Math.random() * 0.28);
                p.behaviorTimer = 140 + Math.floor(Math.random() * 150);
                if (p.grounded && Math.random() < 0.24) {
                  p.vy = -4.9;
                  p.squash = -0.14;
                  p.grounded = false;
                }
              }
            }

            if (canFly && p.behavior === 'fly') {
              const cruiseFloor = floorY - PET_H - 34;
              if (p.y > cruiseFloor) {
                p.vy -= 0.08 * dt;
              } else if (p.y < 30) {
                p.vy += 0.08 * dt;
              } else {
                p.vy += Math.sin(tick * 0.07 + p.animFrame * 0.25) * 0.03 * dt;
              }
              p.vy = Math.max(-1.4, Math.min(1.4, p.vy * Math.pow(0.97, dt)));
            }

            if (!p.speech && p.behavior === 'sleep' && Math.random() < 0.0022 * dt) {
              setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'sleep'), 170);
            }
          }
        }

        // Physics integration (gravity for ground/perched pets, buoyant hover for flyers)
        const prevBottom = p.y + PET_H;
        const hoverFlight =
          canFly && p.bonkTimer <= 0 && (p.behavior === 'fly' || p.behavior === 'chase');
        if (!hoverFlight) {
          p.vy += 0.17 * dt;
        }
        const speedFactor = calm && p.bonkTimer <= 0 ? 0.4 : 1;
        p.x += p.vx * dt * speedFactor;
        p.y += p.vy * dt * (hoverFlight ? speedFactor : 1);

        // Spring squash/stretch back toward 0
        p.squash *= Math.pow(0.8, dt);
        if (Math.abs(p.squash) < 0.01) p.squash = 0;

        if (!p.grounded && p.bonkTimer > 0) {
          p.angle += p.vAngle * dt;
          p.vx *= Math.pow(0.992, dt);
        } else {
          // Settle upright when grounded
          p.angle *= Math.pow(0.72, dt);
          if (Math.abs(p.angle) < 0.02) p.angle = 0;
          p.vAngle = 0;
        }

        if (p.bonkTimer > 0 && p.grounded) {
          p.vx *= Math.pow(0.84, dt);
        }

        if (p.x <= 2) {
          p.x = 2;
          p.vx = Math.abs(p.vx) * (p.bonkTimer > 0 ? 0.78 : 1);
          p.facing = 1;
          if (p.bonkTimer > 0) {
            p.vAngle = -p.vAngle * 0.7;
            p.squash = 0.2;
            chiptune.bounce();
          }
        } else if (p.x >= w - PET_W - 2) {
          p.x = w - PET_W - 2;
          p.vx = -Math.abs(p.vx) * (p.bonkTimer > 0 ? 0.78 : 1);
          p.facing = -1;
          if (p.bonkTimer > 0) {
            p.vAngle = -p.vAngle * 0.7;
            p.squash = 0.2;
            chiptune.bounce();
          }
        }

        if (p.y <= 2) {
          p.y = 2;
          p.vy = Math.abs(p.vy) * 0.65;
          p.squash = 0.18;
        }

        p.grounded = false;
        if (!hoverFlight && p.vy >= 0) {
          for (const plat of layout.platforms) {
            if (
              p.x + PET_W - 4 > plat.x &&
              p.x + 4 < plat.x + plat.w &&
              prevBottom <= plat.y + 4 &&
              p.y + PET_H >= plat.y
            ) {
              const platImpact = p.vy;
              p.y = plat.y - PET_H;
              if (p.bonkTimer > 0 && Math.abs(platImpact) > 1.8) {
                p.vy = -Math.abs(platImpact) * 0.45;
                p.squash = 0.24;
                chiptune.bounce();
              } else {
                if (platImpact > 1.8) p.squash = 0.18;
                p.vy = 0;
                p.grounded = true;
              }
              break;
            }
          }
        }

        if (p.y + PET_H >= floorY) {
          const hitImpact = p.vy;
          p.y = floorY - PET_H;
          if (hoverFlight) {
            p.vy = -0.7;
          } else if (p.bonkTimer > 0 && Math.abs(hitImpact) > 1.8) {
            p.vy = -Math.abs(hitImpact) * 0.48;
            p.squash = Math.min(0.3, hitImpact * 0.07);
            chiptune.bounce();
            spawnParticles('sparkle', 3, p.x + PET_W / 2, floorY - 2);
          } else {
            if (hitImpact > 1.8) {
              p.squash = Math.min(0.24, hitImpact * 0.06);
              if (hitImpact > 2.6) {
                spawnParticles('sparkle', 2, p.x + PET_W / 2, floorY - 2);
              }
            }
            p.vy = 0;
            p.grounded = true;
          }

          const centerX = p.x + PET_W / 2;
          const activeList = propsRef.current;

          if (activeList.includes('trampoline')) {
            const trampX = getPropX('trampoline', w);
            if (centerX > trampX && centerX < trampX + 48) {
              p.vy = -6.6;
              p.squash = -0.22;
              p.grounded = false;
              chiptune.boing();
              spawnParticles('star', 4, centerX, floorY - 10);
              addComic('BOING!', centerX, p.y - 6, '#2C6EA8');
              if (!p.speech) {
                setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'trampoline'), 140);
              }
            }
          }

          if (activeList.includes('beanbag')) {
            const bagX = getPropX('beanbag', w);
            if (centerX > bagX && centerX < bagX + 48) {
              if (p.bonkTimer > 0) {
                p.bonkTimer = 0;
                p.vx *= 0.25;
                p.vy = -1.0;
                p.squash = 0.28;
                setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'beanbag'), 150);
              } else if (p.behavior === 'walk' && Math.random() < 0.0025 * dt) {
                p.vx = 0;
                p.behavior = 'sleep';
                p.behaviorTimer = 120;
                if (!p.speech) {
                  setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'beanbag'), 150);
                }
              }
            }
          }

          if (activeList.includes('box') && p.bonkTimer <= 0 && p.behavior === 'walk') {
            const boxX = getPropX('box', w);
            if (centerX > boxX + 2 && centerX < boxX + 52 && Math.random() < 0.003 * dt) {
              p.vx = 0;
              p.behavior = 'sleep';
              p.behaviorTimer = 130;
              if (!p.speech) {
                setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'box'), 170);
              }
            }
          }

          if (activeList.includes('wheel') && p.bonkTimer <= 0 && p.behavior === 'walk') {
            const wheelX = getPropX('wheel', w);
            if (centerX > wheelX + 2 && centerX < wheelX + 44 && Math.random() < 0.03 * dt) {
              wheelSpinRef.current = Math.max(wheelSpinRef.current, 110);
              p.vx *= 0.15;
              if (!p.speech) {
                setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'wheel'), 150);
              }
            }
          }

          if (activeList.includes('boombox') && p.bonkTimer <= 0 && p.behavior !== 'sleep') {
            const boomX = getPropX('boombox', w);
            if (Math.abs(centerX - (boomX + 22)) < 46 && Math.random() < 0.025 * dt) {
              p.vy = -2.2;
              p.squash = -0.12;
              p.grounded = false;
              if (!p.speech) {
                setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'boombox'), 140);
              }
            }
          }

          if (activeList.includes('scratcher') && p.bonkTimer <= 0 && p.behavior === 'walk') {
            const scrX = getPropX('scratcher', w);
            if (Math.abs(centerX - (scrX + 16)) < 32 && Math.random() < 0.025 * dt) {
              featherPhaseRef.current += 1.6;
              p.vy = -2.8;
              p.grounded = false;
              if (!p.speech) {
                setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'scratcher'), 130);
              }
            }
          }

          if (activeList.includes('bowl') && p.bonkTimer <= 0 && p.behavior === 'walk') {
            const bowlX = getPropX('bowl', w);
            if (Math.abs(centerX - (bowlX + 18)) < 30 && Math.random() < 0.016 * dt) {
              p.vx = 0;
              p.behavior = 'idle';
              p.behaviorTimer = 85;
              spawnParticles('heart', 2, centerX, p.y);
              if (!p.speech) {
                setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'bowl'), 140);
              }
            }
          }
        }
      }

      // 3b. Gentle pet-to-pet elastic bump when thrown or bonked
      for (let i = 0; i < petsList.length; i++) {
        for (let j = i + 1; j < petsList.length; j++) {
          const a = petsList[i];
          const b = petsList[j];
          if (a.bonkTimer <= 0 && b.bonkTimer <= 0) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.1 && dist < 34) {
            const nx = dx / dist;
            const ny = dy / dist;
            const relVx = a.vx - b.vx;
            const relVy = a.vy - b.vy;
            const approach = relVx * nx + relVy * ny;
            if (approach > 0.4) {
              a.vx -= nx * approach * 0.6;
              a.vy -= ny * approach * 0.6;
              b.vx += nx * approach * 0.6;
              b.vy += ny * approach * 0.6;
              a.squash = 0.18;
              b.squash = 0.18;
              chiptune.bounce();
            }
          }
        }
      }

      // 3c. Autonomous NPC Chatter & Multi-Turn Conversations (no trigger required!)
      if (pendingRepliesRef.current.length > 0) {
        const remainingReplies: typeof pendingRepliesRef.current = [];
        for (const rep of pendingRepliesRef.current) {
          rep.delay -= dt;
          if (rep.delay <= 0) {
            const target = petsList.find((pt) => pt.id === rep.petId);
            if (target && target.bonkTimer <= 0 && target.behavior !== 'dragged') {
              if (rep.faceToX !== undefined) {
                target.facing = rep.faceToX >= target.x ? 1 : -1;
              }
              if (target.behavior === 'walk' || target.behavior === 'sleep') {
                target.behavior = 'idle';
                target.vx = 0;
                target.behaviorTimer = 75;
              }
              setPetSpeech(target, rep.text, rep.duration);
            }
          } else {
            remainingReplies.push(rep);
          }
        }
        pendingRepliesRef.current = remainingReplies;
      }

      npcChatterTimerRef.current -= dt;
      if (npcChatterTimerRef.current <= 0 && !focusRef.current) {
        npcChatterTimerRef.current = 175 + Math.random() * 115; // ~2.9s to ~4.8s
        const quietAwake = petsList.filter(
          (pt) => !pt.speech && pt.bonkTimer <= 0 && pt.behavior !== 'dragged' && pt.behavior !== 'sleep'
        );

        const lyricSnap = billboardFnRef.current();
        const hasFreshLyric =
          isRealLyricLine(lyricSnap) &&
          (lyricSnap.currentLine !== lastReactedLyricRef.current || Math.random() < 0.35);

        if (quietAwake.length >= 2 && Math.random() < 0.65) {
          const speaker = pick(quietAwake);
          const others = quietAwake.filter((pt) => pt.id !== speaker.id);
          others.sort((a, b) => Math.abs(a.x - speaker.x) - Math.abs(b.x - speaker.x));
          const listener = others[0];

          const lyricPair =
            hasFreshLyric && Math.random() < 0.68 ? buildLyricBanterPair(lyricSnap, scene.id) : null;
          if (lyricPair) {
            lastReactedLyricRef.current = lyricSnap.currentLine;
          }
          const [lineA, lineB] = lyricPair ?? pickBanterPair(scene.id);

          speaker.facing = listener.x >= speaker.x ? 1 : -1;
          if (speaker.behavior !== 'fly') {
            speaker.behavior = 'idle';
            speaker.vx = 0;
            speaker.behaviorTimer = 95;
          }
          setPetSpeech(speaker, lineA, 195);

          pendingRepliesRef.current.push({
            petId: listener.id,
            text: lineB,
            delay: 72, // replies ~1.2s later
            duration: 205,
            faceToX: speaker.x,
          });

          // Occasional 3rd pet chiming in if squad has >= 3 pets
          const third = others[1];
          if (third && Math.random() < 0.45) {
            pendingRepliesRef.current.push({
              petId: third.id,
              text: lyricPair ? buildLyricThirdLine(lyricSnap, scene.id) : pickBanterThirdLine(scene.id),
              delay: 145,
              duration: 185,
              faceToX: speaker.x,
            });
          }
        } else if (quietAwake.length >= 1) {
          const speaker = pick(quietAwake);
          const lyricSolo =
            hasFreshLyric && Math.random() < 0.65 ? buildLyricSoloComment(lyricSnap, scene.id) : null;
          if (lyricSolo) {
            lastReactedLyricRef.current = lyricSnap.currentLine;
            setPetSpeech(speaker, lyricSolo, 195);
          } else {
            setPetSpeech(speaker, pickIdleDialogue(scene.id, speaker.species), 195);
          }
        }
      }

      // 4. Update FX & dt-Normalized Whip Rope Physics
      if (whipCrackRef.current.timer > 0) {
        whipCrackRef.current.timer = Math.max(0, whipCrackRef.current.timer - dt);
      }

      if (
        (toolRef.current === 'whip' && pointerRef.current.active) ||
        whipCrackRef.current.timer > 0
      ) {
        const chain = whipChainRef.current;
        const anchorX = pointerRef.current.active ? pointerRef.current.x : chain[0].x;
        const anchorY = pointerRef.current.active ? pointerRef.current.y : chain[0].y;
        const handVx = anchorX - pointerRef.current.prevX;
        const handVy = anchorY - pointerRef.current.prevY;
        pointerRef.current.prevX = anchorX;
        pointerRef.current.prevY = anchorY;

        chain[0].x = anchorX;
        chain[0].y = anchorY;
        chain[0].vx = 0;
        chain[0].vy = 0;

        const damp = Math.pow(calm ? 0.68 : 0.87, dt);
        const grav = 0.21 * dt;

        for (let i = 1; i < chain.length; i++) {
          const node = chain[i];
          // Subtle whip-inertia coupling when handle accelerates
          node.vx = (node.vx - handVx * 0.04) * damp;
          node.vy = (node.vy - handVy * 0.04 + grav) * damp;
          node.x += node.vx * dt;
          node.y += node.vy * dt;
        }

        const segLen = WHIP_SEG_LEN;
        for (let iter = 0; iter < 6; iter++) {
          chain[0].x = anchorX;
          chain[0].y = anchorY;
          for (let i = 0; i < chain.length - 1; i++) {
            const a = chain[i];
            const b = chain[i + 1];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 0.001;
            const diff = (dist - segLen) / dist;
            if (i === 0) {
              b.x -= dx * diff;
              b.y -= dy * diff;
              b.vx -= (dx * diff) * 0.35;
              b.vy -= (dy * diff) * 0.35;
            } else {
              a.x += dx * diff * 0.5;
              a.y += dy * diff * 0.5;
              b.x -= dx * diff * 0.5;
              b.y -= dy * diff * 0.5;
              a.vx += (dx * diff) * 0.18;
              a.vy += (dy * diff) * 0.18;
              b.vx -= (dx * diff) * 0.18;
              b.vy -= (dy * diff) * 0.18;
            }
          }
        }

        const tip = chain[chain.length - 1];
        const tipSpeed = Math.hypot(tip.vx, tip.vy);
        const handSpeed = Math.hypot(handVx, handVy);
        if (!calm && tipSpeed > 3.2 && Math.random() < 0.35 * dt) {
          spawnParticles('sparkle', 1, tip.x, tip.y);
        }

        // Swing-to-whip: works on both desktop hover AND touch finger swipe!
        const canSwipeWhip =
          toolRef.current === 'whip' &&
          pointerRef.current.active &&
          (whipStartRef.current.active || !pointerRef.current.isTouch);
        if (canSwipeWhip && (handSpeed > 1.05 || tipSpeed > 1.5)) {
          const hitRadius = pointerRef.current.isTouch ? 42 : 36;
          let hoverHits = 0;
          for (const p of petsList) {
            if (p.whipCooldown > 0) continue;
            const cx = p.x + PET_W / 2;
            const cy = p.y + PET_H / 2;
            const dWhip = distanceToSegment(cx, cy, anchorX, anchorY, tip.x, tip.y);
            if (dWhip <= hitRadius) {
              hoverHits += 1;
              p.whipCooldown = 32;
              const swingDx = Math.abs(handVx) > 0.3 ? handVx : tip.vx || (cx < anchorX ? -1 : 1);
              const pushDir = Math.sign(swingDx) || 1;
              p.vx = pushDir * (3.1 + Math.min(2.1, handSpeed * 0.28));
              p.vy = -3.4 - Math.random() * 1.1;
              p.vAngle = pushDir * (0.15 + Math.random() * 0.1);
              p.squash = -0.16;
              p.grounded = false;
              p.behavior = 'bonked';
              p.bonkTimer = 75;
              p.facing = pushDir > 0 ? -1 : 1;
              setPetSpeech(p, pickInteractionDialogue(scene.id, p.species, 'whipped'), 190);
              spawnParticles('star', 5, cx, cy);
              addComic(pickComicWord(scene.id), cx, p.y - 6, '#FF2E63');
            }
          }
          if (hoverHits > 0) {
            chiptune.whip();
            whipCrackRef.current = {
              timer: 14,
              tipX: tip.x,
              tipY: tip.y,
              trail: [chain.map((n) => ({ x: n.x, y: n.y }))],
            };
            onBonk(hoverHits);
            onStatus(`Kena pecut ${hoverHits}x!`);
          }
        }
      }

      if (wheelSpinRef.current > 0) {
        wheelSpinRef.current = Math.max(0, wheelSpinRef.current - dt);
      }
      if (!calm) {
        featherPhaseRef.current += 0.05 * dt;
      }

      comicsRef.current = comicsRef.current
        .map((c) => ({ ...c, y: c.y - 0.25 * dt, life: c.life - dt }))
        .filter((c) => c.life > 0);
      particlesRef.current = particlesRef.current
        .map((pt) => ({ ...pt, x: pt.x + pt.vx * dt, y: pt.y + pt.vy * dt, life: pt.life + dt }))
        .filter((pt) => pt.life < pt.maxLife);

      // 5. Render Canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, metrics.w, metrics.h);

          drawSceneBackdrop(
            ctx,
            scene,
            metrics,
            layout,
            propsRef.current,
            wheelSpinRef.current > 0,
            featherPhaseRef.current,
            tick,
            calm
          );

          for (const s of snacksRef.current) {
            const spec = SNACK_SPRITES[s.kind];
            drawSprite(ctx, spec.grid, s.x, s.y, ENTITY_SCALE, spec.pal);
          }

          for (const p of petsList) {
            if (!p.grounded) {
              const heightAboveFloor = Math.max(0, floorY - (p.y + PET_H));
              const shadowW = Math.max(12, Math.round(PET_W - 16 - heightAboveFloor * 0.08));
              ctx.fillStyle = 'rgba(58, 40, 56, 0.16)';
              ctx.fillRect(Math.round(p.x + (PET_W - shadowW) / 2), floorY - 3, shadowW, 3);
            }
            const sx = 1 + p.squash;
            const sy = 1 - p.squash * 0.8;
            if (p.angle !== 0 || p.squash !== 0) {
              ctx.save();
              ctx.translate(p.x + PET_W / 2, p.y + PET_H);
              ctx.rotate(p.angle);
              ctx.scale(sx, sy);
              drawPetEntity(
                ctx,
                p.species,
                p.variant,
                p.accessory,
                p.behavior,
                p.animFrame,
                -PET_W / 2,
                -PET_H,
                p.facing,
                ENTITY_SCALE
              );
              ctx.restore();
            } else {
              drawPetEntity(
                ctx,
                p.species,
                p.variant,
                p.accessory,
                p.behavior,
                p.animFrame,
                p.x,
                p.y,
                p.facing,
                ENTITY_SCALE
              );
            }
            if (p.behavior === 'focus') {
              const lx = p.facing === 1 ? p.x + PET_W - 4 : p.x - 26;
              drawSprite(ctx, LAPTOP_SPRITE, lx, p.y + 18, ENTITY_SCALE, {
                K: '#3A2838',
                S: '#75B9E7',
                W: '#FFFDF7',
                G: '#B8B0C2',
              });
            }
          }

          for (const b of ballsRef.current) {
            ctx.save();
            ctx.translate(b.x + 12, b.y + 11);
            ctx.rotate(b.angle);
            drawSprite(ctx, BALL_SPRITE, -12, -11, ENTITY_SCALE, {
              K: '#3A2838',
              B: b.color,
              D: '#A72444',
              W: '#FFFDF7',
            });
            ctx.restore();
          }

          if (laserPosRef.current.active && toolRef.current === 'laser') {
            const dotR = pointerRef.current.isTouch ? 7 : 4;
            ctx.fillStyle = 'rgba(255, 46, 84, 0.38)';
            ctx.fillRect(
              Math.round(laserPosRef.current.x - dotR),
              Math.round(laserPosRef.current.y - dotR),
              dotR * 2,
              dotR * 2
            );
            ctx.fillStyle = '#FFFDF7';
            ctx.fillRect(
              Math.round(laserPosRef.current.x - 3),
              Math.round(laserPosRef.current.y - 3),
              6,
              6
            );
            ctx.fillStyle = '#FF2E54';
            ctx.fillRect(
              Math.round(laserPosRef.current.x - 2),
              Math.round(laserPosRef.current.y - 2),
              4,
              4
            );
          }

          // Subtle touch grab ring so dragged pet stays clearly marked under fingertip
          if (dragRef.current.petId && pointerRef.current.isTouch) {
            const grabbed = petsList.find((pt) => pt.id === dragRef.current.petId);
            if (grabbed) {
              ctx.strokeStyle = '#FFFDF7';
              ctx.lineWidth = 2;
              ctx.strokeRect(
                Math.round(grabbed.x - 3),
                Math.round(grabbed.y - 3),
                PET_W + 6,
                PET_H + 6
              );
            }
          }

          // Unified Whip Crack Afterimage + Tip Flash (matches actual physics whip shape)
          if (whipCrackRef.current.timer > 0) {
            const crack = whipCrackRef.current;
            const alpha = Math.min(1, crack.timer / 16);
            ctx.save();
            for (const snapshot of crack.trail) {
              ctx.globalAlpha = alpha * 0.55;
              for (let i = 0; i < snapshot.length - 1; i++) {
                const a = snapshot[i];
                const b = snapshot[i + 1];
                const steps = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)));
                for (let s = 0; s <= steps; s++) {
                  const t = s / steps;
                  const sx = Math.round(a.x + (b.x - a.x) * t);
                  const sy = Math.round(a.y + (b.y - a.y) * t);
                  const thick = i < 2 ? 4 : i < 10 ? 3 : 2;
                  ctx.fillStyle = getWhipColor(i);
                  ctx.fillRect(sx, sy, thick, thick);
                }
              }
            }
            // Pixel starburst crack at the whip's tip
            const tx = Math.round(crack.tipX);
            const ty = Math.round(crack.tipY);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#140E1F';
            ctx.fillRect(tx - 9, ty - 2, 19, 5);
            ctx.fillRect(tx - 2, ty - 9, 5, 19);
            ctx.fillStyle = '#FFFDF7';
            ctx.fillRect(tx - 8, ty - 1, 17, 3);
            ctx.fillRect(tx - 1, ty - 8, 3, 17);
            ctx.fillStyle = '#FFE84D';
            ctx.fillRect(tx - 6, ty - 6, 4, 4);
            ctx.fillRect(tx + 3, ty - 6, 4, 4);
            ctx.fillRect(tx - 6, ty + 3, 4, 4);
            ctx.fillRect(tx + 3, ty + 3, 4, 4);
            ctx.restore();
          }

          for (const pt of particlesRef.current) {
            if (pt.kind === 'heart') {
              drawSprite(ctx, HEART_SPRITE, pt.x, pt.y, 1.5, { R: '#E55377' });
            } else {
              drawSprite(ctx, SPARKLE_SPRITE, pt.x, pt.y, 1.5, { Y: '#FFD65A' });
            }
          }

          for (const c of comicsRef.current) {
            ctx.font = 'bold 11px monospace';
            ctx.fillStyle = '#3A2838';
            ctx.fillText(c.text, Math.round(c.x - 18) + 1, Math.round(c.y) + 1);
            ctx.fillStyle = c.color;
            ctx.fillText(c.text, Math.round(c.x - 18), Math.round(c.y));
          }

          // 5b. Custom Pixel Tool Cursors (desktop hover, active touch whip, OR active whip crack)
          const showWhip =
            (toolRef.current === 'whip' &&
              pointerRef.current.active &&
              (whipStartRef.current.active || !pointerRef.current.isTouch)) ||
            whipCrackRef.current.timer > 0;
          if (showWhip) {
            const chain = whipChainRef.current;
            const px = Math.round(chain[0].x);
            const py = Math.round(chain[0].y);
            // Draw high-contrast pixel rope segments from handle to tip
            for (let i = 0; i < chain.length - 1; i++) {
              const a = chain[i];
              const b = chain[i + 1];
              const steps = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)));
              for (let s = 0; s <= steps; s++) {
                const t = s / steps;
                const sx = Math.round(a.x + (b.x - a.x) * t);
                const sy = Math.round(a.y + (b.y - a.y) * t);
                const thick = i < 2 ? 5 : i < 10 ? 4 : 3;
                ctx.fillStyle = '#140E1F';
                ctx.fillRect(sx - 1, sy - 1, thick + 2, thick + 2);
                ctx.fillStyle = getWhipColor(i);
                ctx.fillRect(sx, sy, thick, thick);
              }
            }
            // Whip handle at origin
            ctx.fillStyle = '#140E1F';
            ctx.fillRect(px - 4, py - 4, 9, 9);
            ctx.fillStyle = '#FFB830';
            ctx.fillRect(px - 3, py - 3, 7, 7);
            ctx.fillStyle = '#FFFDF7';
            ctx.fillRect(px - 1, py - 1, 3, 3);

            // Bright tip cracker
            const tip = chain[chain.length - 1];
            const tipX = Math.round(tip.x);
            const tipY = Math.round(tip.y);
            ctx.fillStyle = '#140E1F';
            ctx.fillRect(tipX - 3, tipY - 3, 7, 7);
            ctx.fillStyle = '#FFE84D';
            ctx.fillRect(tipX - 2, tipY - 2, 5, 5);
            ctx.fillStyle = '#FFFDF7';
            ctx.fillRect(tipX - 1, tipY - 1, 3, 3);
          } else if (pointerRef.current.active && !pointerRef.current.isTouch) {
            const px = Math.round(pointerRef.current.x);
            const py = Math.round(pointerRef.current.y);

            if (toolRef.current === 'hand') {
              const grabbing = dragRef.current.petId !== null;
              const glove = grabbing
                ? ['.KKKKKK.', 'KWWWWWWK', 'KWWWWWWK', 'KWWWWWWK', '.KKKKKK.']
                : [
                    '..KK.KK...',
                    '.KWWKWWKK.',
                    '.KWWKWWKWK',
                    'KKWWWWWWWK',
                    'KWWWWWWWWK',
                    'KWWWWWWWWK',
                    '.KWWWWWWK.',
                    '..KKKKKK..',
                  ];
              drawSprite(ctx, glove, px - 9, py - 8, 2, { K: '#3A2838', W: '#FFFDF7' });
            } else if (toolRef.current === 'ball') {
              ctx.globalAlpha = 0.85;
              drawSprite(ctx, BALL_SPRITE, px - 12, py - 11, ENTITY_SCALE, {
                K: '#3A2838',
                B: '#E55377',
                D: '#A72444',
                W: '#FFFDF7',
              });
              ctx.globalAlpha = 1;
            } else if (toolRef.current === 'snack') {
              ctx.globalAlpha = 0.88;
              const spec = SNACK_SPRITES.berry;
              drawSprite(ctx, spec.grid, px - 12, py - 10, ENTITY_SCALE, spec.pal);
              ctx.globalAlpha = 1;
            }
          }
        }
      }

      // 6. Sync Speech Bubbles Overlay (~12fps)
      if (tick - lastBubbleSync >= 5) {
        lastBubbleSync = tick;
        const nextBubbles: BubbleView[] = entitiesRef.current
          .filter((p) => p.speech !== null)
          .map((p) => ({
            id: p.id,
            text: p.speech ?? '',
            xPct: Math.max(12, Math.min(88, ((p.x + PET_W / 2) / metrics.w) * 100)),
            yPct: Math.max(18, (p.y / metrics.h) * 100),
            tone: p.bonkTimer > 0 ? 'bonk' : p.behavior === 'focus' ? 'focus' : 'normal',
          }));
        setBubbles(nextBubbles);
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [addComic, onBonk, onStatus, setPetSpeech, spawnParticles]);

  const toStageCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const { w, h } = metricsRef.current;
    if (!canvas) return { x: w / 2, y: h / 2 };
    const r = canvas.getBoundingClientRect();
    return {
      x: ((clientX - r.left) / r.width) * w,
      y: ((clientY - r.top) / r.height) * h,
    };
  };

  const syncPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = toStageCoords(e.clientX, e.clientY);
    const wasActive = pointerRef.current.active;
    pointerRef.current.active = true;
    pointerRef.current.x = x;
    pointerRef.current.y = y;
    pointerRef.current.isTouch = e.pointerType !== 'mouse';
    if (!wasActive) {
      pointerRef.current.prevX = x;
      pointerRef.current.prevY = y;
      whipChainRef.current.forEach((node, idx) => {
        node.x = x;
        node.y = y + idx * 5.2;
        node.vx = 0;
        node.vy = 0;
      });
    }
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = syncPointer(e);
    const isTouch = e.pointerType !== 'mouse';
    e.currentTarget.setPointerCapture(e.pointerId);

    if (tool === 'hand') {
      const hitPad = isTouch ? 18 : 6;
      const hit = [...entitiesRef.current]
        .reverse()
        .find(
          (p) =>
            x >= p.x - hitPad &&
            x <= p.x + PET_W + hitPad &&
            y >= p.y - hitPad &&
            y <= p.y + PET_H + hitPad
        );
      if (hit) {
        hit.behavior = 'dragged';
        hit.vx = 0;
        hit.vy = 0;
        hit.angle = 0;
        hit.vAngle = 0;
        hit.squash = -0.1;
        hit.bonkTimer = 0;
        dragRef.current = {
          petId: hit.id,
          startX: x,
          startY: y,
          samples: [{ x, y, t: performance.now() }],
          startTime: Date.now(),
        };
        setPetSpeech(hit, pickInteractionDialogue(sceneRef.current.id, hit.species, 'dragged'), 90);
      }
    } else if (tool === 'whip') {
      whipStartRef.current = { x, y, active: true };
    } else if (tool === 'ball') {
      spawnBallAt(x, y);
    } else if (tool === 'snack') {
      spawnSnackAt(x, y);
    } else if (tool === 'laser') {
      laserPosRef.current = { x, y, active: true };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = syncPointer(e);
    const { w, floorY } = metricsRef.current;

    if (tool === 'laser') {
      laserPosRef.current = { x, y, active: true };
      return;
    }

    if (tool === 'hand' && dragRef.current.petId) {
      const pet = entitiesRef.current.find((p) => p.id === dragRef.current.petId);
      if (pet) {
        const now = performance.now();
        dragRef.current.samples = [
          ...dragRef.current.samples.filter((s) => now - s.t < 80),
          { x, y, t: now },
        ];
        pet.x = Math.max(2, Math.min(w - PET_W - 2, x - PET_W / 2));
        pet.y = Math.max(4, Math.min(floorY - PET_H, y - PET_H / 2));
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = toStageCoords(e.clientX, e.clientY);
    const isTouch = e.pointerType !== 'mouse';

    if (tool === 'hand' && dragRef.current.petId) {
      const pet = entitiesRef.current.find((p) => p.id === dragRef.current.petId);
      const moved = Math.hypot(x - dragRef.current.startX, y - dragRef.current.startY);
      const elapsed = Date.now() - dragRef.current.startTime;
      const tapMaxMove = isTouch ? 14 : 6;
      const tapMaxMs = isTouch ? 360 : 260;

      if (pet) {
        if (moved < tapMaxMove && elapsed < tapMaxMs) {
          pet.behavior = 'idle';
          pet.behaviorTimer = 60;
          pet.squash = 0.16;
          chiptune.pet();
          spawnParticles('heart', 4, pet.x + PET_W / 2, pet.y);
          setPetSpeech(pet, pickInteractionDialogue(sceneRef.current.id, pet.species, 'petted'), 130);
          onStatus(`${pet.name} senang banget dielus!`);
        } else {
          // Compute true throw velocity from rolling pointer samples
          const now = performance.now();
          const recent = dragRef.current.samples.filter((s) => now - s.t < 90);
          let throwVx = 0;
          let throwVy = 0;
          if (recent.length >= 2) {
            const first = recent[0];
            const last = recent[recent.length - 1];
            const dtFrames = Math.max(1, ((last.t - first.t) / 1000) * 60);
            throwVx = ((last.x - first.x) / dtFrames) * 0.72;
            throwVy = ((last.y - first.y) / dtFrames) * 0.72;
          }
          pet.vx = Math.max(-7.5, Math.min(7.5, throwVx));
          pet.vy = Math.max(-6.5, Math.min(5.5, throwVy));
          pet.grounded = false;
          if (Math.hypot(pet.vx, pet.vy) > 2.2) {
            pet.behavior = 'bonked';
            pet.bonkTimer = 50;
            pet.vAngle = Math.sign(pet.vx || 1) * Math.min(0.22, Math.abs(pet.vx) * 0.04);
            setPetSpeech(pet, pickInteractionDialogue(sceneRef.current.id, pet.species, 'thrown'), 120);
            chiptune.boing();
          } else {
            pet.behavior = isFlyingSpecies(pet.species) ? 'fly' : 'idle';
            pet.behaviorTimer = 50;
          }
        }
      }
      dragRef.current.petId = null;
    } else if (tool === 'whip' && whipStartRef.current.active) {
      const sx = whipStartRef.current.x;
      const sy = whipStartRef.current.y;
      whipStartRef.current.active = false;
      const moved = Math.hypot(x - sx, y - sy);
      if (moved < (isTouch ? 14 : 8)) {
        executeWhipAt(x - 42, y - 18, x + 42, y + 10, isTouch);
      } else {
        executeWhipAt(sx, sy, x, y, isTouch);
      }
    }

    if (isTouch) {
      laserPosRef.current.active = false;
      pointerRef.current.active = false;
    }
  };

  const handlePointerCancel = () => {
    if (dragRef.current.petId) {
      const pet = entitiesRef.current.find((p) => p.id === dragRef.current.petId);
      if (pet && pet.behavior === 'dragged') {
        pet.behavior = isFlyingSpecies(pet.species) ? 'fly' : 'idle';
        pet.behaviorTimer = 40;
      }
      dragRef.current.petId = null;
    }
    whipStartRef.current.active = false;
    laserPosRef.current.active = false;
    pointerRef.current.active = false;
  };

  return (
    <div ref={containerRef} className="playground-frame-full">
      <canvas
        ref={canvasRef}
        width={stageMetrics.w}
        height={stageMetrics.h}
        className={`playground-canvas-full tool-${tool}`}
        aria-label="Arena bermain virtual pet layar penuh"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={() => {
          laserPosRef.current.active = false;
          pointerRef.current.active = false;
        }}
      />

      <div className="speech-overlay" aria-hidden="true">
        {bubbles.map((b) => (
          <div
            key={b.id}
            className={`speech-bubble tone-${b.tone}`}
            style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
          >
            {b.text}
          </div>
        ))}
      </div>
    </div>
  );
};
