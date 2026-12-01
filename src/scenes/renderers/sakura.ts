import type { SceneRenderContext, SceneRenderer } from '../types';

function drawSakuraBackdrop({ ctx, metrics, layout, tick, calmMotion }: SceneRenderContext): void {
  const { w, floorY } = metrics;

  // Soft spring sun halo in upper-left sky
  const sunX = Math.round(w * 0.19);
  const sunY = Math.max(18, Math.round(floorY * 0.14));
  ctx.fillStyle = 'rgba(255, 245, 210, 0.42)';
  ctx.fillRect(sunX - 4, sunY - 4, 24, 24);
  ctx.fillStyle = '#FFF6C8';
  ctx.fillRect(sunX, sunY, 16, 16);

  // Fluffy drifting clouds
  const cloudOffset = calmMotion ? 0 : Math.floor(tick * 0.05) % w;
  ctx.fillStyle = '#FFFDF7';
  for (const [cxBase, cy] of [
    [35, 22],
    [170, 32],
    [295, 20],
  ]) {
    const cx = ((cxBase + cloudOffset) % (w + 48)) - 24;
    ctx.fillRect(cx, cy, 32, 9);
    ctx.fillRect(cx + 6, cy - 5, 18, 6);
  }

  // Distant layered hillside + Pagoda roof peeking on left
  ctx.fillStyle = '#C9DCEB';
  ctx.fillRect(0, floorY - 56, Math.round(w * 0.42), 18);
  const pagX = Math.round(w * 0.17);
  ctx.fillStyle = '#8F576A';
  ctx.fillRect(pagX + 6, floorY - 76, 14, 22);
  ctx.fillStyle = '#533C4F';
  ctx.fillRect(pagX, floorY - 68, 26, 4);
  ctx.fillRect(pagX + 3, floorY - 78, 20, 4);
  ctx.fillRect(pagX + 11, floorY - 84, 4, 6);

  // Distant Mt. Fuji silhouette & rolling hills
  const fujiX = Math.round(w * 0.72);
  ctx.fillStyle = '#B4C7E7';
  ctx.beginPath();
  ctx.moveTo(fujiX - 62, floorY - 30);
  ctx.lineTo(fujiX - 12, floorY - 86);
  ctx.lineTo(fujiX + 12, floorY - 86);
  ctx.lineTo(fujiX + 62, floorY - 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.moveTo(fujiX - 21, floorY - 70);
  ctx.lineTo(fujiX - 12, floorY - 86);
  ctx.lineTo(fujiX + 12, floorY - 86);
  ctx.lineTo(fujiX + 21, floorY - 70);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#CBEBC0';
  ctx.fillRect(0, floorY - 42, w, 16);
  ctx.fillStyle = '#B8E0A8';
  ctx.fillRect(0, floorY - 28, w, 28);

  // Wooden park fence
  ctx.fillStyle = '#A87954';
  ctx.fillRect(0, floorY - 14, w, 3);
  for (let fx = 6; fx < w; fx += 18) {
    ctx.fillRect(fx, floorY - 19, 4, 19);
  }

  // Traditional Red Torii Gate in background (under platform 2)
  const toriiX = Math.round(w * 0.54);
  ctx.fillStyle = '#C43256';
  ctx.fillRect(toriiX, floorY - 64, 5, 64);
  ctx.fillRect(toriiX + 36, floorY - 64, 5, 64);
  ctx.fillRect(toriiX - 7, floorY - 70, 55, 6);
  ctx.fillRect(toriiX - 3, floorY - 56, 47, 4);
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(toriiX - 8, floorY - 72, 57, 2);

  // Japanese Stone Lantern (Toro) on left
  const toroX = Math.round(w * 0.24);
  ctx.fillStyle = '#9C96A6';
  ctx.fillRect(toroX + 3, floorY - 22, 6, 22);
  ctx.fillRect(toroX + 1, floorY - 32, 10, 10);
  ctx.fillStyle = '#FFD65A';
  ctx.fillRect(toroX + 4, floorY - 30, 4, 6);
  ctx.fillStyle = '#756F80';
  ctx.fillRect(toroX - 2, floorY - 36, 16, 4);

  // Hanami picnic mat with bento & tea set in center-left meadow
  const matX = Math.round(w * 0.35);
  ctx.fillStyle = '#E55377';
  ctx.fillRect(matX, floorY - 5, 42, 5);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(matX + 3, floorY - 4, 36, 2);
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(matX + 10, floorY - 10, 10, 5);
  ctx.fillStyle = '#FFD65A';
  ctx.fillRect(matX + 12, floorY - 9, 6, 3);
  ctx.fillStyle = '#78C268';
  ctx.fillRect(matX + 26, floorY - 9, 5, 4);

  // Wooden park bench legs & backrest supporting platform 3 (bench-right)
  const p3 = layout.platforms[3];
  if (p3) {
    ctx.fillStyle = '#6E452F';
    ctx.fillRect(p3.x + 4, p3.y + 6, 4, floorY - (p3.y + 6));
    ctx.fillRect(p3.x + p3.w - 8, p3.y + 6, 4, floorY - (p3.y + 6));
    ctx.fillStyle = '#A87954';
    ctx.fillRect(p3.x + 2, p3.y - 10, p3.w - 4, 4);
    ctx.fillRect(p3.x + 5, p3.y - 10, 3, 10);
    ctx.fillRect(p3.x + p3.w - 8, p3.y - 10, 3, 10);
  }

  // 2 Sakura Trees with branch bridges connecting platforms[0] & platforms[1]
  const tree1X = Math.round(w * 0.08);
  ctx.fillStyle = '#734B34';
  ctx.fillRect(tree1X, 30, 16, floorY - 30);
  ctx.fillRect(tree1X + 14, 54, 58, 7);
  const p0 = layout.platforms[0];
  if (p0) {
    ctx.fillRect(tree1X + 6, p0.y + 2, Math.max(8, p0.x + 12 - tree1X), 5);
  }
  const p1 = layout.platforms[1];
  if (p1) {
    ctx.fillRect(tree1X + 14, p1.y + 3, Math.max(12, p1.x - tree1X), 5);
  }
  ctx.fillStyle = '#FFB3C6';
  ctx.fillRect(4, 10, Math.round(w * 0.44), 34);
  ctx.fillRect(Math.round(w * 0.28), 22, Math.round(w * 0.28), 24);
  ctx.fillStyle = '#FFD9E3';
  ctx.fillRect(18, 16, Math.round(w * 0.24), 16);

  const tree2X = Math.round(w * 0.86);
  ctx.fillStyle = '#734B34';
  ctx.fillRect(tree2X, 46, 13, floorY - 46);
  ctx.fillStyle = '#FFB3C6';
  ctx.fillRect(tree2X - 38, 18, 82, 36);
  ctx.fillStyle = '#FFD9E3';
  ctx.fillRect(tree2X - 24, 24, 44, 16);

  // Hanging paper lanterns
  for (const lx of [Math.round(w * 0.32), Math.round(w * 0.78)]) {
    ctx.fillStyle = '#3A2838';
    ctx.fillRect(lx + 3, 44, 2, 6);
    ctx.fillStyle = '#E55377';
    ctx.fillRect(lx, 50, 8, 11);
    ctx.fillStyle = '#FFD65A';
    ctx.fillRect(lx + 2, 52, 4, 7);
  }

  // Blooming bushes & wildflowers
  for (let gx = 14, idx = 0; gx < w - 12; gx += 22, idx++) {
    ctx.fillStyle = '#4B9440';
    ctx.fillRect(gx, floorY - 4, 3, 4);
    ctx.fillRect(gx + 4, floorY - 5, 2, 5);
    ctx.fillStyle = idx % 3 === 0 ? '#FFFDF7' : idx % 3 === 1 ? '#FFD65A' : '#FF9EB8';
    ctx.fillRect(gx + 1, floorY - 7, 3, 3);
  }

  // Falling petals
  if (!calmMotion) {
    ctx.fillStyle = '#FF9EB8';
    for (let i = 0; i < 26; i++) {
      const px = (i * 39 + Math.floor(tick * 0.28)) % w;
      const py = 18 + ((i * 29 + Math.floor(tick * 0.42)) % Math.max(40, floorY - 22));
      ctx.fillRect(px, py, 3, 2);
    }
  }
}

function drawSakuraFloorAccent({ ctx, metrics }: SceneRenderContext): void {
  const { w, floorY } = metrics;
  // Garden stepping stones & fallen pink petals on lawn
  ctx.fillStyle = '#D7CEDB';
  for (const ratio of [0.16, 0.32, 0.48, 0.64, 0.8]) {
    const sx = Math.round(w * ratio);
    ctx.fillRect(sx, floorY + 4, 14, 5);
  }
  ctx.fillStyle = '#FFB3C6';
  for (let px = 12; px < w - 12; px += 27) {
    ctx.fillRect(px, floorY + 12, 3, 2);
    ctx.fillRect(px + 9, floorY + 6, 2, 2);
  }
}

export const sakuraRenderer: SceneRenderer = {
  backdrop: drawSakuraBackdrop,
  floorAccent: drawSakuraFloorAccent,
};
