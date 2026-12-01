import type { SceneRenderContext, SceneRenderer } from '../types';

function drawDeskBackdrop({ ctx, scene, metrics, layout, tick, calmMotion }: SceneRenderContext): void {
  const { w, floorY } = metrics;

  // Subtle striped wallpaper + proportional wood wainscoting
  ctx.fillStyle = scene.wallColor;
  ctx.fillRect(0, 0, w, floorY);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  for (let sx = 0; sx < w; sx += 16) {
    ctx.fillRect(sx, 0, 8, floorY);
  }
  const wainscotY = Math.round(floorY * 0.78);
  ctx.fillStyle = '#382E4D';
  ctx.fillRect(0, wainscotY, w, floorY - wainscotY);
  ctx.fillStyle = '#4B3E66';
  ctx.fillRect(0, wainscotY - 2, w, 2);
  // Subtle wainscoting panel ribs
  ctx.fillStyle = '#302642';
  for (let px = 12; px < w - 12; px += 36) {
    ctx.fillRect(px, wainscotY + 3, 2, floorY - wainscotY - 5);
  }

  // Fairy lights across upper wall
  ctx.fillStyle = '#4E4266';
  for (let x = 6; x < w - 6; x += 4) {
    const sag = Math.round(Math.abs(Math.sin((x / 28) * Math.PI) * 4));
    ctx.fillRect(x, 10 + sag, 4, 1);
  }
  const lightStep = calmMotion ? 0 : Math.floor(tick / 40) % 2;
  for (let x = 12, idx = 0; x < w - 10; x += 20, idx++) {
    const sag = Math.round(Math.abs(Math.sin((x / 28) * Math.PI) * 4));
    const lit = (idx + lightStep) % 2 === 0;
    ctx.fillStyle = lit ? '#FFD65A' : '#FF8FA3';
    ctx.fillRect(x, 11 + sag, 3, 3);
    if (lit) {
      ctx.fillStyle = 'rgba(255, 214, 90, 0.22)';
      ctx.fillRect(x - 1, 10 + sag, 5, 5);
    }
  }

  // Pegboard with sticky notes & hanging cable (upper-left)
  const pegX = Math.max(10, Math.round(w * 0.06));
  const pegY = Math.max(22, Math.round(floorY * 0.14));
  ctx.fillStyle = '#5B486B';
  ctx.fillRect(pegX, pegY, 36, 26);
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(pegX + 2, pegY + 2, 32, 22);
  ctx.fillStyle = '#4E3D5E';
  ctx.fillRect(pegX + 3, pegY + 3, 30, 20);
  ctx.fillStyle = '#FFD65A';
  ctx.fillRect(pegX + 5, pegY + 5, 9, 8);
  ctx.fillStyle = '#FF8FA3';
  ctx.fillRect(pegX + 17, pegY + 6, 9, 8);
  ctx.fillStyle = '#75B9E7';
  ctx.fillRect(pegX + 9, pegY + 15, 10, 6);

  // Framed pixel heart poster + mini sprint kanban card beside it
  const posterX = Math.round(w * 0.24);
  const posterY = Math.max(24, Math.round(floorY * 0.16));
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(posterX, posterY, 26, 22);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(posterX + 2, posterY + 2, 22, 18);
  ctx.fillStyle = '#E55377';
  ctx.fillRect(posterX + 6, posterY + 6, 5, 4);
  ctx.fillRect(posterX + 15, posterY + 6, 5, 4);
  ctx.fillRect(posterX + 8, posterY + 10, 10, 4);
  ctx.fillRect(posterX + 11, posterY + 14, 4, 2);

  // Wall-mounted headphone hook & retro calendar between poster and clock
  const hookX = Math.round(w * 0.36);
  const hookY = Math.max(26, Math.round(floorY * 0.18));
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(hookX, hookY, 16, 18);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(hookX + 2, hookY + 2, 12, 14);
  ctx.fillStyle = '#E55377';
  ctx.fillRect(hookX + 2, hookY + 2, 12, 4);
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(hookX + 4, hookY + 8, 3, 2);
  ctx.fillRect(hookX + 9, hookY + 8, 3, 2);
  ctx.fillRect(hookX + 4, hookY + 12, 8, 2);

  // Round pixel wall clock in center
  const clockX = Math.round(w * 0.51);
  const clockY = Math.max(24, Math.round(floorY * 0.16));
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(clockX - 9, clockY - 9, 18, 18);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(clockX - 7, clockY - 7, 14, 14);
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(clockX, clockY - 4, 2, 5);
  ctx.fillRect(clockX, clockY, 5, 2);

  // Tall panoramic night window (right)
  const winW = Math.max(76, Math.round(w * 0.27));
  const winH = Math.max(54, Math.round(floorY * 0.38));
  const winX = Math.round(w * 0.65);
  const winY = Math.max(20, Math.round(floorY * 0.13));
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(winX, winY, winW, winH);
  ctx.fillStyle = '#182040';
  ctx.fillRect(winX + 3, winY + 3, winW - 6, winH - 6);
  // Subtle night skyline inside window
  ctx.fillStyle = '#121830';
  ctx.fillRect(winX + 5, winY + winH - 16, 14, 13);
  ctx.fillRect(winX + 21, winY + winH - 22, 16, 19);
  ctx.fillRect(winX + 40, winY + winH - 13, 18, 10);
  ctx.fillStyle = '#FFF5B8';
  ctx.fillRect(winX + winW - 20, winY + 9, 10, 10);
  ctx.fillStyle = '#182040';
  ctx.fillRect(winX + winW - 16, winY + 9, 6, 6);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(winX + 10, winY + 12, 2, 2);
  ctx.fillRect(winX + 28, winY + 24, 2, 2);
  ctx.fillRect(winX + 18, winY + Math.round(winH * 0.52), 2, 2);
  if (!calmMotion) {
    ctx.fillStyle = '#75B9E7';
    for (let i = 0; i < 12; i++) {
      const rx = winX + 6 + ((i * 11 + Math.floor(tick * 0.25)) % Math.max(12, winW - 14));
      const ry = winY + 6 + ((i * 17 + Math.floor(tick * 0.85)) % Math.max(12, winH - 14));
      ctx.fillRect(rx, ry, 1, 4);
    }
  }
  ctx.fillStyle = '#534366';
  ctx.fillRect(winX + Math.floor(winW / 2), winY + 3, 2, winH - 6);
  ctx.fillRect(winX + 3, winY + Math.floor(winH / 2), winW - 6, 2);
  ctx.fillStyle = '#6E452F';
  ctx.fillRect(winX - 2, winY + winH, winW + 4, 4);

  // Far-right mini wall shelf / hanging ivy accent next to window
  const vineX = Math.min(w - 14, winX + winW + 8);
  if (vineX < w - 8) {
    ctx.fillStyle = '#3D7A52';
    ctx.fillRect(vineX, winY + 4, 3, 24);
    ctx.fillStyle = '#62B676';
    ctx.fillRect(vineX - 3, winY + 8, 4, 4);
    ctx.fillRect(vineX + 2, winY + 15, 4, 4);
    ctx.fillRect(vineX - 2, winY + 22, 4, 4);
  }

  // Floor-level furniture: Cat tower (far left) & Mini bookshelf under left shelf
  const catTreeX = Math.max(4, Math.round(w * 0.02));
  ctx.fillStyle = '#8C5843';
  ctx.fillRect(catTreeX + 6, floorY - 38, 5, 38);
  ctx.fillStyle = '#E5B994';
  ctx.fillRect(catTreeX, floorY - 40, 17, 5);
  ctx.fillRect(catTreeX + 2, floorY - 20, 15, 4);
  ctx.fillRect(catTreeX, floorY - 4, 18, 4);

  // Low storage cabinet / vinyl crate at left-mid floor
  const crateX = Math.round(w * 0.24);
  ctx.fillStyle = '#6E452F';
  ctx.fillRect(crateX, floorY - 14, 24, 14);
  ctx.fillStyle = '#B57B56';
  ctx.fillRect(crateX + 2, floorY - 12, 20, 10);
  ctx.fillStyle = '#E55377';
  ctx.fillRect(crateX + 4, floorY - 11, 3, 8);
  ctx.fillStyle = '#75B9E7';
  ctx.fillRect(crateX + 8, floorY - 11, 3, 8);
  ctx.fillStyle = '#FFD65A';
  ctx.fillRect(crateX + 12, floorY - 11, 3, 8);

  // Cozy swivel chair & under-desk PC tower under center desk (Platform 2)
  const p2 = layout.platforms[2];
  if (p2) {
    // Desk legs supporting platform 2
    ctx.fillStyle = '#4B3228';
    ctx.fillRect(p2.x + 3, p2.y + 6, 4, floorY - (p2.y + 6));
    ctx.fillRect(p2.x + p2.w - 7, p2.y + 6, 4, floorY - (p2.y + 6));

    // Mini PC tower tucked under right side of desk
    const pcX = p2.x + p2.w - 22;
    ctx.fillStyle = '#252033';
    ctx.fillRect(pcX, floorY - 22, 13, 22);
    ctx.fillStyle = '#3B334F';
    ctx.fillRect(pcX + 2, floorY - 20, 9, 18);
    const ledOn = calmMotion ? true : Math.floor(tick / 25) % 2 === 0;
    ctx.fillStyle = ledOn ? '#62C370' : '#3D7A52';
    ctx.fillRect(pcX + 4, floorY - 17, 2, 2);
    ctx.fillStyle = '#75B9E7';
    ctx.fillRect(pcX + 4, floorY - 11, 5, 2);
  }

  const chairX = Math.round(w * 0.48);
  ctx.fillStyle = '#C43256';
  ctx.fillRect(chairX - 10, floorY - 30, 20, 18);
  ctx.fillStyle = '#3A2838';
  ctx.fillRect(chairX - 10, floorY - 14, 20, 5);
  ctx.fillRect(chairX - 2, floorY - 9, 4, 9);
  ctx.fillRect(chairX - 9, floorY - 2, 18, 2);

  // Tall potted floor plant on right & trash basket beside desk
  const plantX = Math.round(w * 0.71);
  ctx.fillStyle = '#D98258';
  ctx.fillRect(plantX, floorY - 12, 12, 12);
  ctx.fillStyle = '#3D7A52';
  ctx.fillRect(plantX + 4, floorY - 32, 4, 20);
  ctx.fillStyle = '#62B676';
  ctx.fillRect(plantX - 2, floorY - 28, 7, 5);
  ctx.fillRect(plantX + 7, floorY - 24, 7, 5);
  ctx.fillRect(plantX + 1, floorY - 36, 10, 6);

  // Platform 0 (low left): Books + Succulent + Wall Bracket
  const p0 = layout.platforms[0];
  if (p0) {
    ctx.fillStyle = '#4B3228';
    ctx.fillRect(p0.x + 4, p0.y + 6, 3, 6);
    ctx.fillRect(p0.x + p0.w - 7, p0.y + 6, 3, 6);
    ctx.fillStyle = '#E55377';
    ctx.fillRect(p0.x + 6, p0.y - 16, 7, 16);
    ctx.fillStyle = '#FFD65A';
    ctx.fillRect(p0.x + 14, p0.y - 13, 6, 13);
    ctx.fillStyle = '#62B676';
    ctx.fillRect(p0.x + 21, p0.y - 18, 7, 18);
    const cx = p0.x + p0.w - 18;
    ctx.fillStyle = '#D98258';
    ctx.fillRect(cx, p0.y - 7, 10, 7);
    ctx.fillStyle = '#62B676';
    ctx.fillRect(cx + 2, p0.y - 14, 6, 7);
  }

  // Platform 1 (high left): Golden trophy & pixel figurine + brackets
  const p1 = layout.platforms[1];
  if (p1) {
    ctx.fillStyle = '#4B3228';
    ctx.fillRect(p1.x + 4, p1.y + 6, 3, 5);
    ctx.fillRect(p1.x + p1.w - 7, p1.y + 6, 3, 5);
    ctx.fillStyle = '#FFD65A';
    ctx.fillRect(p1.x + 10, p1.y - 13, 8, 7);
    ctx.fillRect(p1.x + 13, p1.y - 6, 2, 4);
    ctx.fillStyle = '#3A2838';
    ctx.fillRect(p1.x + 10, p1.y - 2, 8, 2);
    ctx.fillStyle = '#75B9E7';
    ctx.fillRect(p1.x + p1.w - 20, p1.y - 12, 10, 12);
  }

  // Platform 2 (center): Retro Monitor + Steaming Coffee Mug
  if (p2) {
    const mx = p2.x + Math.floor((p2.w - 38) / 2) - 4;
    ctx.fillStyle = '#3A2838';
    ctx.fillRect(mx, p2.y - 34, 38, 28);
    ctx.fillStyle = '#1D3338';
    ctx.fillRect(mx + 3, p2.y - 31, 32, 22);
    const codeTick = calmMotion ? 0 : Math.floor(tick / 30) % 2;
    ctx.fillStyle = '#62C370';
    ctx.fillRect(mx + 6, p2.y - 28, 12, 2);
    ctx.fillStyle = '#FFD65A';
    ctx.fillRect(mx + 6, p2.y - 24, 18, 2);
    ctx.fillStyle = '#75B9E7';
    ctx.fillRect(mx + 9, p2.y - 20, 14, 2);
    ctx.fillStyle = '#FF8FA3';
    ctx.fillRect(mx + 6, p2.y - 16, 10 + codeTick * 4, 2);
    ctx.fillStyle = '#3A2838';
    ctx.fillRect(mx + 15, p2.y - 6, 8, 6);

    const mugX = mx + 41;
    if (mugX + 8 < p2.x + p2.w) {
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(mugX, p2.y - 8, 7, 8);
      ctx.fillRect(mugX + 7, p2.y - 6, 2, 4);
      ctx.fillStyle = '#8C5843';
      ctx.fillRect(mugX + 1, p2.y - 8, 5, 2);
      if (!calmMotion) {
        const steamY = Math.floor(tick / 18) % 4;
        ctx.fillStyle = 'rgba(255, 253, 247, 0.55)';
        ctx.fillRect(mugX + 2, p2.y - 12 - steamY, 2, 2);
        ctx.fillRect(mugX + 4, p2.y - 15 - (steamY % 2), 2, 2);
      }
    }
  }

  // Platform 3 (right): Warm Desk Lamp + Light Cone + Speaker + Side Table Legs
  const p3 = layout.platforms[3];
  if (p3) {
    ctx.fillStyle = '#4B3228';
    ctx.fillRect(p3.x + 3, p3.y + 6, 3, floorY - (p3.y + 6));
    ctx.fillRect(p3.x + p3.w - 6, p3.y + 6, 3, floorY - (p3.y + 6));

    const lx = p3.x + p3.w - 22;
    ctx.fillStyle = 'rgba(255, 224, 120, 0.14)';
    ctx.beginPath();
    ctx.moveTo(lx + 2, p3.y - 12);
    ctx.lineTo(lx - 18, floorY);
    ctx.lineTo(lx + 26, floorY);
    ctx.lineTo(lx + 12, p3.y - 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFD65A';
    ctx.fillRect(lx, p3.y - 20, 14, 8);
    ctx.fillStyle = '#3A2838';
    ctx.fillRect(lx + 6, p3.y - 12, 3, 12);
    ctx.fillRect(lx + 1, p3.y - 2, 13, 2);

    ctx.fillStyle = '#3A2838';
    ctx.fillRect(p3.x + 8, p3.y - 12, 10, 12);
    ctx.fillStyle = '#6E5A7A';
    ctx.fillRect(p3.x + 10, p3.y - 10, 6, 4);
    ctx.fillRect(p3.x + 10, p3.y - 5, 6, 4);
  }
}

function drawDeskFloorAccent({ ctx, metrics }: SceneRenderContext): void {
  const { w, floorY } = metrics;
  const rugW = Math.min(144, Math.round(w * 0.38));
  const rugX = Math.round((w - rugW) / 2);
  ctx.fillStyle = '#C43256';
  ctx.fillRect(rugX, floorY + 2, rugW, 12);
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(rugX + 4, floorY + 4, rugW - 8, 8);
  ctx.fillStyle = '#E55377';
  ctx.fillRect(rugX + 8, floorY + 6, rugW - 16, 4);

  // Hardwood floor plank seams
  ctx.fillStyle = '#5C3826';
  for (let x = 18; x < w; x += 42) {
    ctx.fillRect(x, floorY + 2, 2, 7);
    ctx.fillRect(x + 20, floorY + 11, 2, 8);
  }
}

export const deskRenderer: SceneRenderer = {
  backdrop: drawDeskBackdrop,
  floorAccent: drawDeskFloorAccent,
};
