import type { SceneRenderContext, SceneRenderer } from '../types';

function drawCastleBackdrop({
  ctx,
  scene,
  metrics,
  layout,
  tick,
  calmMotion,
}: SceneRenderContext): void {
  const { w, floorY } = metrics;

  // Stone bricks
  ctx.fillStyle = scene.wallColor;
  ctx.fillRect(0, 0, w, floorY);
  ctx.fillStyle = '#4B435E';
  for (let y = 18; y < floorY; y += 18) {
    ctx.fillRect(0, y, w, 1);
    const offset = (y / 18) % 2 === 0 ? 0 : 14;
    for (let x = offset; x < w; x += 28) {
      ctx.fillRect(x, y - 18, 1, 18);
    }
  }

  // Stone pillars on left & right
  ctx.fillStyle = '#574F6D';
  ctx.fillRect(Math.round(w * 0.04), 0, 12, floorY);
  ctx.fillRect(Math.round(w * 0.94) - 12, 0, 12, floorY);

  // Grand central Gothic Rose Window behind bridge
  const roseX = Math.round(w / 2);
  const roseY = Math.round(floorY * 0.34);
  ctx.fillStyle = '#241B35';
  ctx.fillRect(roseX - 18, roseY - 18, 36, 36);
  ctx.fillStyle = '#574F6D';
  ctx.fillRect(roseX - 16, roseY - 16, 32, 32);
  ctx.fillStyle = '#3B4D7A';
  ctx.fillRect(roseX - 13, roseY - 13, 26, 26);
  ctx.fillStyle = '#FFD65A';
  ctx.fillRect(roseX - 2, roseY - 13, 4, 26);
  ctx.fillRect(roseX - 13, roseY - 2, 26, 4);
  ctx.fillStyle = '#C43256';
  ctx.fillRect(roseX - 6, roseY - 6, 12, 12);

  // Hanging Chandelier from ceiling center
  const chandX = Math.round(w / 2);
  const chandY = Math.max(18, Math.round(floorY * 0.16));
  ctx.fillStyle = '#241B35';
  ctx.fillRect(chandX - 1, 0, 2, chandY);
  ctx.fillRect(chandX - 16, chandY, 32, 3);
  const flameAlt = calmMotion ? false : Math.floor(tick / 18) % 2 === 0;
  for (const cx of [chandX - 14, chandX, chandX + 13]) {
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(cx, chandY - 5, 2, 5);
    ctx.fillStyle = flameAlt ? '#FFD65A' : '#F28B30';
    ctx.fillRect(cx, chandY - 8, 2, 3);
  }

  // Royal banners & shields
  for (const bx of [Math.round(w * 0.14), Math.round(w * 0.82)]) {
    ctx.fillStyle = '#C43256';
    ctx.fillRect(bx, Math.round(floorY * 0.14), 18, 42);
    ctx.fillStyle = '#FFD65A';
    ctx.fillRect(bx + 7, Math.round(floorY * 0.14) + 10, 4, 22);
    ctx.fillRect(bx + 4, Math.round(floorY * 0.14) + 16, 10, 4);
  }

  // Two arched starry windows with stone frames
  for (const wx of [Math.round(w * 0.31), Math.round(w * 0.69) - 28]) {
    const wy = Math.round(floorY * 0.18);
    const wh = Math.round(floorY * 0.26);
    ctx.fillStyle = '#574F6D';
    ctx.fillRect(wx - 2, wy - 2, 32, wh + 4);
    ctx.fillStyle = '#241B35';
    ctx.fillRect(wx, wy, 28, wh);
    ctx.fillStyle = '#FFD65A';
    ctx.fillRect(wx + 8, wy + 8, 2, 2);
    ctx.fillRect(wx + 18, wy + 18, 2, 2);
  }

  // Stone arches & corbel supports under all castle platforms
  ctx.fillStyle = '#574F6D';
  for (const plat of layout.platforms) {
    ctx.fillRect(plat.x + 5, plat.y + 6, 6, floorY - (plat.y + 6));
    ctx.fillRect(plat.x + plat.w - 11, plat.y + 6, 6, floorY - (plat.y + 6));
    ctx.fillStyle = '#4B435E';
    ctx.fillRect(plat.x + 11, plat.y + 6, plat.w - 22, 6);
    ctx.fillStyle = '#574F6D';
  }

  // Potion shelf on far-left wall & wooden barrels on far-right
  const shelfX = Math.round(w * 0.08);
  const p0 = layout.platforms[0];
  if (p0) {
    ctx.fillStyle = '#E55377';
    ctx.fillRect(shelfX + 4, p0.y - 9, 5, 9);
    ctx.fillStyle = '#62C370';
    ctx.fillRect(shelfX + 11, p0.y - 11, 5, 11);
    ctx.fillStyle = '#75B9E7';
    ctx.fillRect(shelfX + 18, p0.y - 8, 5, 8);
  }

  // Armor statue (left) & Treasure chest + stacked barrels (right) on floor
  const armorX = Math.round(w * 0.2);
  ctx.fillStyle = '#9E97B2';
  ctx.fillRect(armorX, floorY - 26, 10, 18);
  ctx.fillRect(armorX + 2, floorY - 34, 6, 7);
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(armorX + 1, floorY - 8, 3, 8);
  ctx.fillRect(armorX + 6, floorY - 8, 3, 8);

  const chestX = Math.round(w * 0.72);
  ctx.fillStyle = '#8C5843';
  ctx.fillRect(chestX, floorY - 12, 18, 12);
  ctx.fillStyle = '#FFD65A';
  ctx.fillRect(chestX, floorY - 7, 18, 2);
  ctx.fillRect(chestX + 7, floorY - 9, 4, 4);

  const barrelX = Math.round(w * 0.85);
  ctx.fillStyle = '#7A4B2A';
  ctx.fillRect(barrelX, floorY - 16, 13, 16);
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(barrelX, floorY - 12, 13, 2);
  ctx.fillRect(barrelX, floorY - 5, 13, 2);

  // Flickering wall torches + rising embers
  for (const tx of [Math.round(w * 0.24), Math.round(w * 0.76)]) {
    ctx.fillStyle = 'rgba(255, 190, 80, 0.18)';
    ctx.fillRect(tx - 8, Math.round(floorY * 0.35), 20, 20);
    ctx.fillStyle = '#8C5843';
    ctx.fillRect(tx, Math.round(floorY * 0.35) + 12, 4, 14);
    ctx.fillStyle = flameAlt ? '#F28B30' : '#FFD65A';
    ctx.fillRect(tx - 1, Math.round(floorY * 0.35) + 5, 6, 7);
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(tx + 1, Math.round(floorY * 0.35) + 8, 2, 3);
    if (!calmMotion) {
      const ey = Math.floor(tick * 0.35) % 24;
      ctx.fillStyle = '#FFD65A';
      ctx.fillRect(tx + (ey % 3), Math.round(floorY * 0.35) - ey, 2, 2);
    }
  }
}

function drawCastleFloorAccent({ ctx, metrics }: SceneRenderContext): void {
  const { w, floorY } = metrics;
  // Stone tile mortar lines
  ctx.fillStyle = '#4B435E';
  for (let x = 22; x < w; x += 34) {
    ctx.fillRect(x, floorY + 2, 2, 18);
  }
  const carpW = Math.min(180, Math.round(w * 0.5));
  const carpX = Math.round((w - carpW) / 2);
  ctx.fillStyle = '#C43256';
  ctx.fillRect(carpX, floorY + 2, carpW, 10);
  ctx.fillStyle = '#FFD65A';
  ctx.fillRect(carpX, floorY + 2, carpW, 2);
  ctx.fillRect(carpX, floorY + 10, carpW, 2);
}

export const castleRenderer: SceneRenderer = {
  backdrop: drawCastleBackdrop,
  floorAccent: drawCastleFloorAccent,
};
