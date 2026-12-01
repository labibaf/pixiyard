import type { SceneRenderContext, SceneRenderer } from '../types';

function drawGalauBackdrop({ ctx, metrics, layout, tick, calmMotion }: SceneRenderContext): void {
  const { w, floorY } = metrics;

  // Dim hazy crescent moon peeking through clouds
  const moonX = Math.round(w * 0.78);
  const moonY = Math.max(16, Math.round(floorY * 0.13));
  ctx.fillStyle = 'rgba(180, 205, 245, 0.14)';
  ctx.fillRect(moonX - 5, moonY - 5, 22, 22);
  ctx.fillStyle = '#CFE0FA';
  ctx.fillRect(moonX, moonY, 12, 12);
  ctx.fillStyle = '#0F1629';
  ctx.fillRect(moonX + 4, moonY, 8, 8);

  // Slow drifting overcast clouds
  const cloudDrift = calmMotion ? 0 : Math.floor(tick * 0.035) % (w + 60);
  ctx.fillStyle = '#18233B';
  for (const [baseX, cy, cw] of [
    [24, 18, 46],
    [130, 28, 56],
    [245, 16, 42],
  ]) {
    const cx = ((baseX + cloudDrift) % (w + 60)) - 48;
    ctx.fillRect(cx, cy, cw, 10);
    ctx.fillRect(cx + 8, cy - 5, Math.max(14, cw - 16), 6);
  }

  // Overhead sagging utility power lines across the rainy sky
  ctx.fillStyle = '#222E4A';
  for (let x = 0; x < w; x += 3) {
    const sag1 = Math.round(Math.sin((x / Math.max(1, w)) * Math.PI) * 8);
    ctx.fillRect(x, 14 + sag1, 3, 1);
    ctx.fillRect(x, 22 + Math.round(sag1 * 0.7), 3, 1);
  }

  // Distant midnight city skyline silhouettes & scattered lonely windows
  const buildings = [
    { xRatio: 0.0, wRatio: 0.14, h: 72 },
    { xRatio: 0.13, wRatio: 0.15, h: 94 },
    { xRatio: 0.27, wRatio: 0.12, h: 64 },
    { xRatio: 0.38, wRatio: 0.17, h: 102 },
    { xRatio: 0.54, wRatio: 0.14, h: 76 },
    { xRatio: 0.67, wRatio: 0.16, h: 88 },
    { xRatio: 0.82, wRatio: 0.18, h: 68 },
  ];

  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    const bx = Math.round(b.xRatio * w);
    const bw = Math.max(24, Math.round(b.wRatio * w) + 2);
    const bh = Math.min(floorY - 24, b.h);
    const by = floorY - bh;

    ctx.fillStyle = i % 2 === 0 ? '#131B2E' : '#162038';
    ctx.fillRect(bx, by, bw, bh);

    // Rooftop antenna / blinking red tower beacon on tallest building
    if (i === 3) {
      ctx.fillStyle = '#273554';
      ctx.fillRect(bx + Math.floor(bw / 2), by - 10, 2, 10);
      const beacon = calmMotion ? true : Math.floor(tick / 35) % 2 === 0;
      ctx.fillStyle = beacon ? '#FF6B8B' : '#5E2434';
      ctx.fillRect(bx + Math.floor(bw / 2), by - 12, 2, 2);
    }

    // Sparse dim apartment windows
    for (let wy = by + 8; wy < floorY - 22; wy += 12) {
      for (let wx = bx + 5; wx < bx + bw - 6; wx += 9) {
        const hash = (wx * 13 + wy * 7 + i * 19) % 11;
        if (hash === 0 || hash === 3) {
          ctx.fillStyle = hash === 0 ? 'rgba(255, 210, 122, 0.55)' : 'rgba(130, 190, 240, 0.45)';
          ctx.fillRect(wx, wy, 3, 4);
        }
      }
    }
  }

  // Softly glowing late-night 24H konbini / ramen signboard in background right-center
  const shopX = Math.round(w * 0.63);
  ctx.fillStyle = '#1D2945';
  ctx.fillRect(shopX, floorY - 34, 24, 34);
  ctx.fillStyle = 'rgba(255, 143, 177, 0.16)';
  ctx.fillRect(shopX - 3, floorY - 30, 30, 16);
  ctx.fillStyle = '#FF8FA3';
  ctx.fillRect(shopX + 3, floorY - 28, 18, 6);
  ctx.fillStyle = '#7CE0FF';
  ctx.fillRect(shopX + 4, floorY - 18, 16, 12);

  // Rainy bus shelter on the left (supporting platforms[0] roof & platforms[1] wet bench)
  const roof = layout.platforms[0];
  const bench = layout.platforms[1];
  const shelterX = roof ? roof.x + 2 : Math.round(w * 0.05);
  const shelterW = roof ? roof.w - 4 : Math.round(w * 0.26);
  const shelterTopY = roof ? roof.y + 6 : Math.round(floorY * 0.5);

  // Translucent rainy glass back panel + framed route poster inside shelter
  ctx.fillStyle = 'rgba(105, 145, 195, 0.14)';
  ctx.fillRect(shelterX + 4, shelterTopY, shelterW - 8, floorY - shelterTopY);
  ctx.fillStyle = '#22314F';
  ctx.fillRect(shelterX + 10, shelterTopY + 8, 18, 22);
  ctx.fillStyle = '#4E709D';
  ctx.fillRect(shelterX + 12, shelterTopY + 10, 14, 18);
  ctx.fillStyle = 'rgba(170, 210, 255, 0.12)';
  for (let gx = shelterX + 10; gx < shelterX + shelterW - 10; gx += 12) {
    ctx.fillRect(gx, shelterTopY + 6, 1, Math.max(8, floorY - shelterTopY - 14));
  }

  // Bus shelter steel posts + shelter roof edge trim
  ctx.fillStyle = '#2B364F';
  ctx.fillRect(shelterX + 2, shelterTopY, 4, floorY - shelterTopY);
  ctx.fillRect(shelterX + shelterW - 6, shelterTopY, 4, floorY - shelterTopY);

  // Bench support legs under platform 1
  if (bench) {
    ctx.fillStyle = '#252E42';
    ctx.fillRect(bench.x + 6, bench.y + 6, 4, floorY - (bench.y + 6));
    ctx.fillRect(bench.x + bench.w - 10, bench.y + 6, 4, floorY - (bench.y + 6));
  }

  // Bus stop signpost + forgotten leaning umbrella next to shelter
  const signX = shelterX + shelterW + 8;
  ctx.fillStyle = '#384663';
  ctx.fillRect(signX, floorY - 56, 3, 56);
  ctx.fillStyle = '#293754';
  ctx.fillRect(signX - 5, floorY - 66, 13, 12);
  ctx.fillStyle = '#80BFFF';
  ctx.fillRect(signX - 3, floorY - 64, 9, 8);
  ctx.fillStyle = '#172036';
  ctx.fillRect(signX - 1, floorY - 62, 5, 4);

  // Roadside metal trash bin & leaning umbrella
  ctx.fillStyle = '#2B364F';
  ctx.fillRect(signX + 7, floorY - 14, 9, 14);
  ctx.fillStyle = '#4B5B80';
  ctx.fillRect(signX + 6, floorY - 15, 11, 2);
  ctx.fillStyle = '#FF7B9C';
  ctx.fillRect(signX - 4, floorY - 15, 2, 15);
  ctx.fillStyle = '#FFD65A';
  ctx.fillRect(signX - 5, floorY - 17, 3, 2);

  // Glowing retro vending machine under platform 2
  const p2 = layout.platforms[2];
  if (p2) {
    const vmW = Math.min(34, Math.max(26, p2.w - 12));
    const vmX = p2.x + Math.floor((p2.w - vmW) / 2);
    const vmY = p2.y + 6;
    const vmH = Math.max(24, floorY - vmY);

    // Soft cyan neon spill around machine
    ctx.fillStyle = 'rgba(108, 203, 255, 0.10)';
    ctx.fillRect(vmX - 6, vmY, vmW + 12, vmH);

    // Machine body
    ctx.fillStyle = '#24304A';
    ctx.fillRect(vmX, vmY, vmW, vmH);
    ctx.fillStyle = '#354566';
    ctx.fillRect(vmX + 2, vmY + 2, vmW - 4, vmH - 4);

    // Illuminated beverage display window
    const winH = Math.max(10, Math.round(vmH * 0.44));
    ctx.fillStyle = '#7CE0FF';
    ctx.fillRect(vmX + 4, vmY + 5, vmW - 8, winH);
    ctx.fillStyle = '#FF7B9C';
    ctx.fillRect(vmX + 6, vmY + 7, 4, 5);
    ctx.fillStyle = '#FFD65A';
    ctx.fillRect(vmX + 12, vmY + 7, 4, 5);
    ctx.fillStyle = '#78E0A8';
    ctx.fillRect(vmX + 18, vmY + 7, 4, 5);

    const blinkOn = calmMotion ? true : Math.floor(tick / 45) % 4 !== 0;
    ctx.fillStyle = blinkOn ? '#FFD65A' : '#8C6D30';
    ctx.fillRect(vmX + vmW - 8, vmY + winH + 8, 3, 3);
    ctx.fillStyle = '#141B2D';
    ctx.fillRect(vmX + 5, floorY - 9, vmW - 10, 6);
  }

  // Overpass guardrail posts supporting platform 3 (railing-right)
  const p3 = layout.platforms[3];
  if (p3) {
    ctx.fillStyle = '#2B364F';
    ctx.fillRect(p3.x + 5, p3.y + 6, 4, floorY - (p3.y + 6));
    ctx.fillRect(p3.x + p3.w - 9, p3.y + 6, 4, floorY - (p3.y + 6));
    // Guardrail bars above balcony platform
    ctx.fillStyle = '#3C4D70';
    ctx.fillRect(p3.x + 2, p3.y - 10, p3.w - 4, 2);
    ctx.fillRect(p3.x + 4, p3.y - 10, 2, 10);
    ctx.fillRect(p3.x + Math.floor(p3.w / 2), p3.y - 10, 2, 10);
    ctx.fillRect(p3.x + p3.w - 6, p3.y - 10, 2, 10);
  }

  // Tall streetlamp on the right with pale amber light cone
  const lampX = Math.round(w * 0.86);
  const lampHeadY = Math.max(26, Math.round(floorY * 0.24));
  const flickerAlpha = calmMotion
    ? 0.12
    : Math.floor(tick / 19) % 17 === 0
      ? 0.06
      : 0.12;

  ctx.fillStyle = `rgba(255, 212, 130, ${flickerAlpha})`;
  ctx.beginPath();
  ctx.moveTo(lampX - 10, lampHeadY + 6);
  ctx.lineTo(lampX - 42, floorY);
  ctx.lineTo(lampX + 22, floorY);
  ctx.lineTo(lampX, lampHeadY + 6);
  ctx.closePath();
  ctx.fill();

  // Streetlamp pole and arm
  ctx.fillStyle = '#2B364F';
  ctx.fillRect(lampX + 4, lampHeadY, 4, floorY - lampHeadY);
  ctx.fillRect(lampX - 10, lampHeadY, 16, 3);
  ctx.fillStyle = '#FFE29A';
  ctx.fillRect(lampX - 10, lampHeadY + 3, 10, 4);

  // Diagonal downpour rain streaks across the night air
  ctx.fillStyle = 'rgba(155, 200, 255, 0.34)';
  const rainCount = 34;
  for (let i = 0; i < rainCount; i++) {
    const rxBase = (i * 37) % w;
    const ryBase = (i * 29) % Math.max(30, floorY - 10);
    const shiftX = calmMotion ? 0 : Math.floor(tick * 0.65);
    const shiftY = calmMotion ? 0 : Math.floor(tick * 2.3);
    const rx = (((rxBase - shiftX) % w) + w) % w;
    const ry = (ryBase + shiftY) % Math.max(30, floorY - 8);
    ctx.fillRect(rx, ry, 1, 7);
    ctx.fillRect(rx - 1, ry + 5, 1, 4);
  }
}

function drawGalauFloorAccent({ ctx, metrics, tick, calmMotion }: SceneRenderContext): void {
  const { w, floorY } = metrics;

  // Faint road dashed divider
  ctx.fillStyle = '#4B5670';
  for (let x = 10; x < w - 16; x += 32) {
    ctx.fillRect(x, floorY + 12, 14, 2);
  }

  // Wet asphalt puddles reflecting vending cyan, konbini pink & streetlamp amber
  const puddles = [
    { x: Math.round(w * 0.16), w: 38, color: 'rgba(124, 198, 255, 0.32)' },
    { x: Math.round(w * 0.46), w: 46, color: 'rgba(124, 224, 255, 0.36)' },
    { x: Math.round(w * 0.64), w: 30, color: 'rgba(255, 143, 177, 0.28)' },
    { x: Math.round(w * 0.8), w: 44, color: 'rgba(255, 214, 128, 0.32)' },
  ];

  for (let i = 0; i < puddles.length; i++) {
    const pd = puddles[i];
    ctx.fillStyle = '#182236';
    ctx.fillRect(pd.x, floorY + 3, pd.w, 6);
    ctx.fillStyle = pd.color;
    ctx.fillRect(pd.x + 4, floorY + 4, pd.w - 8, 3);

    if (!calmMotion) {
      const ripplePhase = Math.floor(tick / 14 + i * 3) % 3;
      ctx.fillStyle = 'rgba(225, 240, 255, 0.45)';
      ctx.fillRect(pd.x + 8 + ripplePhase * 6, floorY + 5, 4, 1);
    }
  }
}

export const galauRenderer: SceneRenderer = {
  backdrop: drawGalauBackdrop,
  floorAccent: drawGalauFloorAccent,
};
