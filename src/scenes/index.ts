import { ARENA_PROPS } from '../data/catalog';
import {
  BEANBAG_SPRITE,
  BOOMBOX_SPRITE_A,
  BOOMBOX_SPRITE_B,
  BOWL_SPRITE,
  BOX_SPRITE,
  drawSprite,
  NOTE_SPRITE,
  SCRATCHER_BASE_SPRITE,
  TRAMPOLINE_SPRITE,
  WHEEL_SPRITE_A,
  WHEEL_SPRITE_B,
} from '../sprites/pixelData';
import type { ArenaPropId, PlatformRect, SceneConfig, SceneId } from '../types/pet';
import { SCENES } from './configs';
import { beachRenderer } from './renderers/beach';
import { castleRenderer } from './renderers/castle';
import { deskRenderer } from './renderers/desk';
import { galauRenderer } from './renderers/galau';
import { sakuraRenderer } from './renderers/sakura';
import type { SceneLayout, SceneRenderContext, SceneRenderer, StageMetrics } from './types';

export { SCENES };
export type { SceneLayout, SceneRenderContext, SceneRenderer, StageMetrics };

const ENTITY_SCALE = 2;

const SCENE_RENDERERS: Record<SceneId, SceneRenderer> = {
  desk: deskRenderer,
  sakura: sakuraRenderer,
  beach: beachRenderer,
  castle: castleRenderer,
  galau: galauRenderer,
};

export function getPropX(propId: ArenaPropId, w: number): number {
  const cfg = ARENA_PROPS[propId];
  return Math.max(8, Math.min(w - cfg.width - 8, Math.round(cfg.xRatio * w)));
}

export function computeSceneLayout(scene: SceneConfig, w: number, floorY: number): SceneLayout {
  const platforms: PlatformRect[] = scene.platforms.map((spec) => {
    const pw = Math.max(48, Math.round(spec.wRatio * w));
    const px = Math.max(8, Math.min(w - pw - 8, Math.round(spec.xRatio * w)));
    const py = Math.max(42, Math.round(spec.yRatio * floorY));
    return { id: spec.id, x: px, y: py, w: pw };
  });
  return { platforms };
}

function drawActiveArenaProps(
  ctx: CanvasRenderingContext2D,
  w: number,
  floorY: number,
  activeProps: ArenaPropId[],
  wheelSpinning: boolean,
  featherPhase: number,
  tick: number,
  calmMotion: boolean
): void {
  for (const propId of activeProps) {
    const px = getPropX(propId, w);
    if (propId === 'trampoline') {
      drawSprite(ctx, TRAMPOLINE_SPRITE, px, floorY - 14, ENTITY_SCALE, {
        K: '#3A2838',
        R: '#E55377',
        W: '#FFFDF7',
      });
    } else if (propId === 'box') {
      drawSprite(ctx, BOX_SPRITE, px, floorY - 22, ENTITY_SCALE, {
        K: '#3A2838',
        L: '#F2C99A',
        T: '#D9A773',
        D: '#B37D4E',
      });
    } else if (propId === 'bowl') {
      drawSprite(ctx, BOWL_SPRITE, px, floorY - 16, ENTITY_SCALE, {
        K: '#3A2838',
        S: '#62B6E5',
        W: '#FFFDF7',
        Y: '#FFD65A',
        R: '#E55377',
      });
    } else if (propId === 'beanbag') {
      drawSprite(ctx, BEANBAG_SPRITE, px, floorY - 20, ENTITY_SCALE, {
        K: '#3A2838',
        P: '#FFB3C6',
        W: '#FFFDF7',
        S: '#E55377',
      });
    } else if (propId === 'wheel') {
      const spinAlt = calmMotion
        ? false
        : Math.floor(tick / (wheelSpinning ? 6 : 26)) % 2 === 0;
      drawSprite(ctx, spinAlt ? WHEEL_SPRITE_A : WHEEL_SPRITE_B, px, floorY - 34, ENTITY_SCALE, {
        K: '#3A2838',
        Y: '#FFD65A',
      });
    } else if (propId === 'boombox') {
      const beatAlt = calmMotion ? false : Math.floor(tick / 16) % 2 === 0;
      drawSprite(ctx, beatAlt ? BOOMBOX_SPRITE_A : BOOMBOX_SPRITE_B, px, floorY - 18, ENTITY_SCALE, {
        K: '#3A2838',
        G: '#6D6580',
        Y: '#FFD65A',
        R: '#E55377',
        W: '#FFFDF7',
      });
      if (!calmMotion) {
        const noteLift = Math.floor(tick * 0.35) % 22;
        drawSprite(ctx, NOTE_SPRITE, px + 16 + (noteLift % 6), floorY - 30 - noteLift, 1.5, {
          K: '#3A2838',
          Y: '#FFD65A',
        });
      }
    } else if (propId === 'scratcher') {
      drawSprite(ctx, SCRATCHER_BASE_SPRITE, px, floorY - 26, ENTITY_SCALE, {
        K: '#3A2838',
        T: '#E5B994',
        D: '#B37D4E',
        P: '#E55377',
      });
      const swing = calmMotion ? 0 : Math.round(Math.sin(featherPhase) * 7);
      const topX = px + 16;
      const topY = floorY - 26;
      ctx.fillStyle = '#3A2838';
      ctx.fillRect(topX, topY - 14, 3, 14);
      ctx.fillRect(topX + 2, topY - 15, 9 + Math.max(0, swing), 2);
      const fx = topX + 9 + swing;
      const fy = topY - 13;
      ctx.fillStyle = '#3A2838';
      ctx.fillRect(fx, fy, 2, 8);
      ctx.fillStyle = '#FF8FA3';
      ctx.fillRect(fx - 2, fy + 7, 7, 7);
      ctx.fillStyle = '#FFD65A';
      ctx.fillRect(fx, fy + 9, 3, 3);
    }
  }
}

export function drawSceneBackdrop(
  ctx: CanvasRenderingContext2D,
  scene: SceneConfig,
  metrics: StageMetrics,
  layout: SceneLayout,
  activeProps: ArenaPropId[],
  wheelSpinning: boolean,
  featherPhase: number,
  tick: number,
  calmMotion: boolean
): void {
  const { w, h, floorY } = metrics;
  const horizonY = Math.round(floorY * 0.52);

  // Sky / Wall bands
  ctx.fillStyle = scene.skyTop;
  ctx.fillRect(0, 0, w, horizonY);
  ctx.fillStyle = scene.skyBottom;
  ctx.fillRect(0, horizonY, w, floorY - horizonY);

  const renderCtx: SceneRenderContext = { ctx, scene, metrics, layout, tick, calmMotion };
  const renderer = SCENE_RENDERERS[scene.id];
  renderer.backdrop(renderCtx);

  // Floor covering bottom of viewport behind dock
  ctx.fillStyle = scene.floorColor;
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(0, floorY, w, 2);
  ctx.fillStyle = scene.floorAccent;
  ctx.fillRect(0, floorY + 9, w, 2);

  // Floor surface accents drawn AFTER floor so they are always visible
  renderer.floorAccent?.(renderCtx);

  // Platforms
  for (const plat of layout.platforms) {
    ctx.fillStyle = '#3A2838';
    ctx.fillRect(plat.x, plat.y, plat.w, 8);
    ctx.fillStyle = scene.platformColor;
    ctx.fillRect(plat.x + 1, plat.y + 1, plat.w - 2, 5);
  }

  // Interactive Arena Props
  drawActiveArenaProps(ctx, w, floorY, activeProps, wheelSpinning, featherPhase, tick, calmMotion);
}
