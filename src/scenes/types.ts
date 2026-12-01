import type { PlatformRect, SceneConfig } from '../types/pet';

export interface StageMetrics {
  w: number;
  h: number;
  floorY: number;
}

export interface SceneLayout {
  platforms: PlatformRect[];
}

export interface SceneRenderContext {
  ctx: CanvasRenderingContext2D;
  scene: SceneConfig;
  metrics: StageMetrics;
  layout: SceneLayout;
  tick: number;
  calmMotion: boolean;
}

export interface SceneRenderer {
  backdrop: (rc: SceneRenderContext) => void;
  floorAccent?: (rc: SceneRenderContext) => void;
}
