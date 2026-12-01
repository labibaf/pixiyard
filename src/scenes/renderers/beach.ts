import type { SceneRenderContext, SceneRenderer } from '../types';

function drawBeachBackdrop({ ctx, metrics, layout, tick, calmMotion }: SceneRenderContext): void {
  const { w, floorY } = metrics;

  // Clouds + seagulls
  const cloudOffset = calmMotion ? 0 : Math.floor(tick * 0.04) % w;
  ctx.fillStyle = '#FFFDF7';
  for (const [cxBase, cy] of [
    [35, 20],
    [140, 28],
    [245, 18],
  ]) {
    const cx = ((cxBase + cloudOffset) % (w + 48)) - 24;
    ctx.fillRect(cx, cy, 32, 9);
    ctx.fillRect(cx + 8, cy - 5, 16, 6);
  }
  for (let b = 0; b < 3; b++) {
    const birdX = calmMotion ? 75 + b * 48 : (60 + b * 58 + Math.floor(tick * 0.16)) % w;
    ctx.fillStyle = '#3A2838';
    ctx.fillRect(birdX, 28 + b * 9, 3, 1);
    ctx.fillRect(birdX + 4, 28 + b * 9, 3, 1);
    ctx.fillRect(birdX + 3, 29 + b * 9, 1, 1);
  }

  // Distant lighthouse headland on far left + tropical island center
  const capeX = Math.round(w * 0.06);
  ctx.fillStyle = '#6FB564';
  ctx.fillRect(capeX, floorY - 58, 30, 8);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(capeX + 8, floorY - 76, 7, 18);
  ctx.fillStyle = '#E55377';
  ctx.fillRect(capeX + 8, floorY - 71, 7, 4);
  ctx.fillStyle = '#FFE373';
  ctx.fillRect(capeX + 9, floorY - 80, 5, 4);

  const islX = Math.round(w * 0.34);
  ctx.fillStyle = '#7DC46E';
  ctx.fillRect(islX, floorY - 58, 38, 10);
  ctx.fillRect(islX + 8, floorY - 64, 20, 6);

  ctx.fillStyle = '#3B82C4';
  ctx.fillRect(0, floorY - 52, w, 52);

  // Sailboats on horizon
  for (const boatX of [Math.round(w * 0.58), Math.round(w * 0.76)]) {
    ctx.fillStyle = '#8C5843';
    ctx.fillRect(boatX, floorY - 52, 16, 4);
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(boatX + 6, floorY - 64, 2, 12);
    ctx.fillRect(boatX + 8, floorY - 63, 7, 8);
  }

  // Bright sun + shimmering sun reflection path on ocean
  ctx.fillStyle = '#FFE373';
  ctx.fillRect(w - 58, 22, 26, 26);
  ctx.fillStyle = '#FFF5B8';
  ctx.fillRect(w - 53, 27, 16, 16);
  ctx.fillStyle = 'rgba(255, 245, 184, 0.48)';
  ctx.fillRect(w - 52, floorY - 46, 14, 3);
  ctx.fillRect(w - 50, floorY - 34, 10, 2);
  ctx.fillRect(w - 48, floorY - 18, 8, 2);

  // Animated waves & shoreline foam
  ctx.fillStyle = '#75B9E7';
  const waveShift = calmMotion ? 0 : Math.floor(tick * 0.08) % 10;
  for (let x = -10; x < w; x += 20) {
    ctx.fillRect(x + waveShift, floorY - 40, 12, 3);
    ctx.fillRect(x + 6 - waveShift, floorY - 24, 10, 2);
  }
  ctx.fillStyle = '#E8F7FF';
  for (let x = 0; x < w; x += 14) {
    ctx.fillRect(x + (waveShift % 4), floorY - 3, 10, 3);
  }

  // Wooden pier pilings supporting platform 0 (pier-left) + cooler box
  const p0 = layout.platforms[0];
  if (p0) {
    ctx.fillStyle = '#7A4B22';
    ctx.fillRect(p0.x + 6, p0.y + 6, 5, floorY - (p0.y + 6));
    ctx.fillRect(p0.x + Math.floor(p0.w / 2) - 2, p0.y + 6, 5, floorY - (p0.y + 6));
    ctx.fillRect(p0.x + p0.w - 11, p0.y + 6, 5, floorY - (p0.y + 6));
    // Tiny ice cooler on pier
    ctx.fillStyle = '#E55377';
    ctx.fillRect(p0.x + 10, p0.y - 9, 12, 9);
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(p0.x + 10, p0.y - 9, 12, 3);
  }

  // Tall curved Coconut Palm Tree on left rising up to platform 1
  const palmX = Math.round(w * 0.24);
  const palmTopY = layout.platforms[1] ? layout.platforms[1].y : Math.round(floorY * 0.5);
  ctx.fillStyle = '#8C5843';
  for (let y = palmTopY; y < floorY; y += 6) {
    const bend = Math.round(
      Math.sin(((y - palmTopY) / Math.max(1, floorY - palmTopY)) * Math.PI) * 5
    );
    ctx.fillRect(palmX + 10 - bend, y, 7, 7);
  }
  ctx.fillStyle = '#4B9440';
  ctx.fillRect(palmX - 12, palmTopY - 8, 46, 8);
  ctx.fillStyle = '#62B676';
  ctx.fillRect(palmX - 6, palmTopY - 12, 34, 5);
  // Coconuts under palm fronds
  ctx.fillStyle = '#5C3820';
  ctx.fillRect(palmX + 6, palmTopY, 4, 4);
  ctx.fillRect(palmX + 12, palmTopY + 1, 4, 4);

  // Umbrella on platform 2
  const p2 = layout.platforms[2];
  if (p2) {
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(p2.x + Math.floor(p2.w / 2) - 2, p2.y, 4, floorY - p2.y);
    ctx.fillStyle = '#E55377';
    ctx.fillRect(p2.x, p2.y - 10, p2.w, 10);
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(p2.x + Math.floor(p2.w * 0.25), p2.y - 10, Math.floor(p2.w * 0.25), 10);
  }

  // Lifeguard stand wooden stilts & red lifebuoy supporting platform 3 (lifeguard-r)
  const p3 = layout.platforms[3];
  if (p3) {
    ctx.fillStyle = '#9C6B3B';
    ctx.fillRect(p3.x + 5, p3.y + 6, 4, floorY - (p3.y + 6));
    ctx.fillRect(p3.x + p3.w - 9, p3.y + 6, 4, floorY - (p3.y + 6));
    ctx.fillRect(p3.x + 9, p3.y + 18, p3.w - 18, 3);
    // Lifebuoy ring hanging on stand
    ctx.fillStyle = '#E55377';
    ctx.fillRect(p3.x + Math.floor(p3.w / 2) - 5, p3.y + 9, 10, 10);
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(p3.x + Math.floor(p3.w / 2) - 2, p3.y + 12, 4, 4);
  }

  // Surfboard, coconut drink & Sandcastle on sand
  const surfX = Math.round(w * 0.56);
  ctx.fillStyle = '#FFD65A';
  ctx.fillRect(surfX, floorY - 22, 6, 22);
  ctx.fillStyle = '#E55377';
  ctx.fillRect(surfX + 2, floorY - 20, 2, 18);

  const castleX = Math.max(12, Math.round(w * 0.88));
  ctx.fillStyle = '#E3B966';
  ctx.fillRect(castleX, floorY - 14, 18, 14);
  ctx.fillRect(castleX + 2, floorY - 19, 5, 5);
  ctx.fillRect(castleX + 11, floorY - 19, 5, 5);
  ctx.fillStyle = '#E55377';
  ctx.fillRect(castleX + 8, floorY - 24, 2, 10);
  ctx.fillRect(castleX + 10, floorY - 24, 5, 3);
}

function drawBeachFloorAccent({ ctx, metrics }: SceneRenderContext): void {
  const { w, floorY } = metrics;
  const towelX = Math.round(w * 0.44);
  ctx.fillStyle = '#E55377';
  ctx.fillRect(towelX, floorY + 3, 28, 9);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(towelX + 4, floorY + 3, 5, 9);
  ctx.fillRect(towelX + 16, floorY + 3, 5, 9);

  // Starfish & seashells scattered along warm sand
  ctx.fillStyle = '#FF8FA3';
  ctx.fillRect(Math.round(w * 0.16), floorY + 6, 5, 4);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(Math.round(w * 0.68), floorY + 5, 4, 3);
  ctx.fillRect(Math.round(w * 0.82), floorY + 12, 4, 3);
  ctx.fillStyle = '#E89B4D';
  ctx.fillRect(Math.round(w * 0.28), floorY + 13, 5, 3);
}

export const beachRenderer: SceneRenderer = {
  backdrop: drawBeachBackdrop,
  floorAccent: drawBeachFloorAccent,
};
