// room.js — draws the cartographer's study: one room in a single frame.
// Everything is painted with the 2D canvas API; state flags change what the room shows.

export const W = 1280;
export const H = 720;

// Hotspot rectangles in canvas coordinates, shared with puzzles.js.
export const SPOTS = {
  prints:  { x: 238, y: 84,  w: 330, h: 190, label: 'Three framed prints' },
  clock:   { x: 606, y: 74,  w: 86,  h: 110, label: 'The wall clock' },
  drawer:  { x: 292, y: 428, w: 236, h: 96,  label: 'Desk drawer — three dials' },
  rug:     { x: 452, y: 572, w: 320, h: 96,  label: 'The rug' },
  cabinet: { x: 836, y: 196, w: 150, h: 150, label: 'Glass cabinet' },
  globe:   { x: 648, y: 330, w: 150, h: 210, label: 'The globe' },
  door:    { x: 1064, y: 210, w: 176, h: 360, label: 'The door — keypad' },
  window:  { x: 58,  y: 96,  w: 130, h: 250, label: 'The window' },
};

const DIAL_COLOURS = ['#c0392b', '#d9a441', '#2e8b8b'];

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function woodPanel(ctx, x, y, w, h, tone) {
  rect(ctx, x, y, w, h, tone);
  ctx.strokeStyle = 'rgba(0,0,0,.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
  ctx.strokeStyle = 'rgba(255,230,180,.10)';
  ctx.strokeRect(x + 9, y + 9, w - 18, h - 18);
}

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, '#1d2b3a');
  g.addColorStop(0.6, '#16222f');
  g.addColorStop(1, '#101a26');
  rect(ctx, 0, 0, W, 560, g);
  // wainscoting panels
  for (let i = 0; i < 8; i++) {
    woodPanel(ctx, 18 + i * 158, 402, 140, 140, '#1a2a3a');
  }
  rect(ctx, 0, 392, W, 12, '#0c141f');
  rect(ctx, 0, 390, W, 3, 'rgba(255,230,180,.12)');
  // faint map lines on the wall, the cartographer's trade
  ctx.strokeStyle = 'rgba(190,170,120,.07)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 120); ctx.bezierCurveTo(300, 60, 700, 180, 1280, 90);
  ctx.moveTo(0, 300); ctx.bezierCurveTo(400, 240, 800, 330, 1280, 270);
  ctx.stroke();
}

function drawFloor(ctx) {
  const g = ctx.createLinearGradient(0, 545, 0, H);
  g.addColorStop(0, '#4a3421');
  g.addColorStop(1, '#2c1e11');
  rect(ctx, 0, 545, W, H - 545, g);
  ctx.strokeStyle = 'rgba(0,0,0,.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + (i - 5) * 90, 545);
    ctx.lineTo(640 + (i - 5) * 190, H);
    ctx.stroke();
  }
  for (let y = 566; y < H; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
}

function drawWindow(ctx, t) {
  const x = 58, y = 96, w = 130, h = 250;
  roundRect(ctx, x - 8, y - 8, w + 16, h + 16, 60, '#0c141f');
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#0b1830');
  g.addColorStop(1, '#1a2c4a');
  roundRect(ctx, x, y, w, h, 52, g);
  // moon + stars
  ctx.fillStyle = '#e9eef5';
  ctx.beginPath(); ctx.arc(x + 88, y + 52, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0e1c34';
  ctx.beginPath(); ctx.arc(x + 97, y + 46, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  const stars = [[22, 30], [48, 70], [30, 120], [100, 130], [66, 170], [24, 200], [104, 210], [52, 24]];
  for (const [sx, sy] of stars) {
    const tw = 0.6 + 0.4 * Math.sin(t / 700 + sx);
    ctx.globalAlpha = tw;
    ctx.fillRect(x + sx, y + sy, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
  // frame bars
  ctx.strokeStyle = '#0c141f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // moonlight shaft
  const shaft = ctx.createLinearGradient(x, y, x + 330, y + 420);
  shaft.addColorStop(0, 'rgba(160,190,235,.16)');
  shaft.addColorStop(1, 'rgba(160,190,235,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + h - 6); ctx.lineTo(x + w - 6, y + h - 6);
  ctx.lineTo(x + 330, 640); ctx.lineTo(x + 90, 660);
  ctx.closePath(); ctx.fill();
}

export function drawPrint(ctx, x, y, w, h, kind, dotColour) {
  // gilt frame
  roundRect(ctx, x, y, w, h, 4, '#6d5326');
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 3, '#8a6f3c');
  const px = x + 12, py = y + 12, pw = w - 24, ph = h - 24;
  const sky = ctx.createLinearGradient(0, py, 0, py + ph);
  sky.addColorStop(0, '#cfd8c9');
  sky.addColorStop(1, '#a8b394');
  rect(ctx, px, py, pw, ph, sky);
  ctx.save();
  ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
  if (kind === 'ship') {
    rect(ctx, px, py + ph * 0.62, pw, ph * 0.38, '#5d7d8c');
    ctx.fillStyle = '#f4ecd8';
    ctx.beginPath();
    ctx.moveTo(px + pw * 0.42, py + ph * 0.18);
    ctx.lineTo(px + pw * 0.42, py + ph * 0.6);
    ctx.lineTo(px + pw * 0.66, py + ph * 0.6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8c3b2e';
    ctx.font = `bold ${Math.round(ph * 0.3)}px Georgia`;
    ctx.fillText('4', px + pw * 0.47, py + ph * 0.52);
    ctx.fillStyle = '#3a2c1c';
    ctx.beginPath();
    ctx.moveTo(px + pw * 0.24, py + ph * 0.62);
    ctx.lineTo(px + pw * 0.74, py + ph * 0.62);
    ctx.lineTo(px + pw * 0.66, py + ph * 0.78);
    ctx.lineTo(px + pw * 0.32, py + ph * 0.78);
    ctx.closePath(); ctx.fill();
  } else if (kind === 'lighthouse') {
    rect(ctx, px, py + ph * 0.7, pw, ph * 0.3, '#6d7d5d');
    ctx.fillStyle = '#e8e2d2';
    ctx.fillRect(px + pw * 0.4, py + ph * 0.22, pw * 0.2, ph * 0.5);
    ctx.fillStyle = '#a63d2d';
    ctx.fillRect(px + pw * 0.4, py + ph * 0.34, pw * 0.2, ph * 0.1);
    ctx.fillRect(px + pw * 0.4, py + ph * 0.54, pw * 0.2, ph * 0.1);
    ctx.fillStyle = '#f7d774';
    ctx.beginPath(); ctx.arc(px + pw * 0.5, py + ph * 0.16, ph * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33404f';
    ctx.font = `bold ${Math.round(ph * 0.26)}px Georgia`;
    ctx.fillText('7', px + pw * 0.455, py + ph * 0.68);
  } else {
    // the house
    rect(ctx, px, py + ph * 0.72, pw, ph * 0.28, '#7d8c5d');
    ctx.fillStyle = '#e3d5b8';
    ctx.fillRect(px + pw * 0.28, py + ph * 0.42, pw * 0.44, ph * 0.32);
    ctx.fillStyle = '#7a4632';
    ctx.beginPath();
    ctx.moveTo(px + pw * 0.22, py + ph * 0.42);
    ctx.lineTo(px + pw * 0.5, py + ph * 0.2);
    ctx.lineTo(px + pw * 0.78, py + ph * 0.42);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(px + pw * 0.45, py + ph * 0.55, pw * 0.1, ph * 0.19);
    ctx.fillStyle = '#f7d774';
    ctx.font = `bold ${Math.round(ph * 0.2)}px Georgia`;
    ctx.fillText('2', px + pw * 0.47, py + ph * 0.5);
  }
  ctx.restore();
  // coloured dot under the frame
  ctx.fillStyle = dotColour;
  ctx.beginPath(); ctx.arc(x + w / 2, y + h + 11, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawPrints(ctx) {
  drawPrint(ctx, 246, 92, 96, 150, 'ship', DIAL_COLOURS[0]);
  drawPrint(ctx, 356, 84, 96, 158, 'lighthouse', DIAL_COLOURS[1]);
  drawPrint(ctx, 466, 92, 96, 150, 'house', DIAL_COLOURS[2]);
}

function drawClock(ctx) {
  const cx = 649, cy = 128;
  ctx.fillStyle = '#6d5326';
  ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9dfc8';
  ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * 31, cy - Math.cos(a) * 31);
    ctx.lineTo(cx + Math.sin(a) * 35, cy - Math.cos(a) * 35);
    ctx.stroke();
  }
  // stopped at 11:47 — a cartographer who never came home
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 16, cy - 20); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 26, cy - 8); ctx.stroke();
  ctx.fillStyle = '#8c3b2e';
  ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
}

function drawDesk(ctx, state, t) {
  // desk body
  woodPanel(ctx, 262, 400, 300, 150, '#4a3421');
  rect(ctx, 252, 388, 320, 16, '#5d4228');
  // legs shadow
  rect(ctx, 270, 550, 16, 30, '#2c1e11');
  rect(ctx, 538, 550, 16, 30, '#2c1e11');
  // lamp with warm glow
  const flicker = 0.9 + 0.1 * Math.sin(t / 160) * Math.sin(t / 47);
  const glow = ctx.createRadialGradient(330, 360, 8, 330, 360, 190);
  glow.addColorStop(0, `rgba(255,196,96,${0.5 * flicker})`);
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(130, 170, 400, 380);
  ctx.fillStyle = '#2c1e11';
  ctx.fillRect(324, 352, 10, 38);
  ctx.fillStyle = '#b98a3e';
  ctx.beginPath();
  ctx.moveTo(306, 352); ctx.lineTo(352, 352); ctx.lineTo(342, 322); ctx.lineTo(316, 322);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe6a8';
  ctx.beginPath(); ctx.arc(329, 344, 6, 0, Math.PI * 2); ctx.fill();
  // charts on the desk
  ctx.save();
  ctx.translate(430, 386); ctx.rotate(-0.06);
  rect(ctx, -52, -10, 104, 20, '#d8c9a3');
  ctx.strokeStyle = 'rgba(90,70,40,.6)';
  ctx.beginPath(); ctx.moveTo(-44, 2); ctx.bezierCurveTo(-10, -6, 16, 6, 44, -2); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(500, 382); ctx.rotate(0.12);
  rect(ctx, -34, -8, 68, 16, '#cbbd97');
  ctx.restore();
  // the drawer with three dials
  const dx = 292, dy = 428, dw = 236, dh = 96;
  if (state.drawerOpen) {
    rect(ctx, dx, dy, dw, dh, '#241708');
    rect(ctx, dx + 8, dy + 34, dw - 16, 54, '#5d4228');
    rect(ctx, dx + 8, dy + 34, dw - 16, 10, '#6d4f30');
    ctx.fillStyle = '#d8c9a3';
    ctx.font = 'italic 15px Georgia';
    ctx.fillText('the drawer stands open', dx + 26, dy + 68);
  } else {
    woodPanel(ctx, dx, dy, dw, dh, '#5d4228');
    for (let i = 0; i < 3; i++) {
      const cx = dx + 48 + i * 70;
      const cy = dy + dh / 2;
      ctx.fillStyle = '#1c1508';
      ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b98a3e';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffeec4';
      ctx.font = 'bold 24px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText(String(state.dials[i]), cx, cy + 8);
      ctx.textAlign = 'left';
      ctx.fillStyle = DIAL_COLOURS[i];
      ctx.beginPath(); ctx.arc(cx, cy + 33, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawBookshelf(ctx, state) {
  const x = 806, y = 150, w = 210, h = 400;
  woodPanel(ctx, x, y, w, h, '#3c2a18');
  const bookColours = ['#7a3b2e', '#2e5d6b', '#5d6b2e', '#6b2e4a', '#8a6f3c', '#33404f', '#7a5d2e'];
  // top shelf: a row of atlases above the cabinet
  let tx = x + 16;
  for (let b = 0; b < 8; b++) {
    const bw = 13 + ((b * 5) % 8);
    const bh = 26 + ((b * 7) % 8);
    rect(ctx, tx, 190 - bh, bw, bh, bookColours[(b + 3) % bookColours.length]);
    rect(ctx, tx + 2, 190 - bh + 5, bw - 4, 3, 'rgba(255,240,200,.35)');
    tx += bw + 3;
  }
  rect(ctx, x + 10, 190, w - 20, 6, '#2c1e11');
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 34 + shelf * 128;
    rect(ctx, x + 10, sy + 92, w - 20, 8, '#2c1e11');
    if (shelf === 1) continue; // the cabinet shelf
    let bx = x + 16;
    for (let b = 0; b < 9; b++) {
      const bw = 12 + ((b * 7 + shelf * 3) % 9);
      const bh = 62 + ((b * 11 + shelf) % 22);
      rect(ctx, bx, sy + 92 - bh, bw, bh, bookColours[(b + shelf * 2) % bookColours.length]);
      rect(ctx, bx + 2, sy + 92 - bh + 8, bw - 4, 3, 'rgba(255,240,200,.35)');
      bx += bw + 3;
      if (bx > x + w - 30) break;
    }
  }
  // glass cabinet on the middle shelf
  const cx = 836, cy = 196, cw = 150, ch = 150;
  rect(ctx, cx - 6, cy - 6, cw + 12, ch + 12, '#2c1e11');
  const glass = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
  glass.addColorStop(0, 'rgba(180,215,230,.30)');
  glass.addColorStop(0.5, 'rgba(180,215,230,.10)');
  glass.addColorStop(1, 'rgba(180,215,230,.22)');
  rect(ctx, cx, cy, cw, ch, state.cabinetOpen ? '#1a1208' : glass);
  if (!state.hasCrank) {
    // the iron crank inside
    ctx.strokeStyle = '#9aa4ae';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + 45, cy + 105);
    ctx.lineTo(cx + 45, cy + 60);
    ctx.lineTo(cx + 85, cy + 60);
    ctx.lineTo(cx + 85, cy + 88);
    ctx.stroke();
    ctx.fillStyle = '#c8cfd6';
    ctx.beginPath(); ctx.arc(cx + 85, cy + 92, 7, 0, Math.PI * 2); ctx.fill();
  }
  if (state.cabinetOpen) {
    ctx.strokeStyle = 'rgba(200,220,235,.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 26, cy + 4, 26, ch - 8);
  } else {
    ctx.fillStyle = '#d9b96a';
    ctx.beginPath(); ctx.arc(cx + cw - 14, cy + ch / 2, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(cx + cw - 16, cy + ch / 2, 4, 10);
  }
  ctx.strokeStyle = '#8a6f3c';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx, cy, cw, ch);
}

function drawGlobe(ctx, state) {
  const cx = 723, cy = 428, r = 66;
  // stand
  ctx.fillStyle = '#2c1e11';
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy + r - 4); ctx.lineTo(cx + 8, cy + r - 4);
  ctx.lineTo(cx + 26, cy + r + 44); ctx.lineTo(cx - 26, cy + r + 44);
  ctx.closePath(); ctx.fill();
  rect(ctx, cx - 40, cy + r + 44, 80, 8, '#1c1208');
  // sphere
  const g = ctx.createRadialGradient(cx - 22, cy - 24, 10, cx, cy, r + 6);
  g.addColorStop(0, '#7fa3b8');
  g.addColorStop(0.7, '#4a7089');
  g.addColorStop(1, '#2c4a5e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  // continents shift with crank turns
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#a8a06b';
  const shift = (state.crankTurns % 4) * 34;
  const blobs = [[-40, -28, 26], [-8, 6, 20], [26, -14, 17], [8, 30, 14], [-30, 26, 12]];
  for (const [bx, by, br] of blobs) {
    let px = cx + bx + shift;
    if (px > cx + r) px -= r * 2;
    ctx.beginPath(); ctx.arc(px, cy + by, br, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.18)';
  ctx.lineWidth = 1.5;
  for (const off of [-44, -22, 0, 22, 44]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(off) + 8, r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  // meridian ring + digit marker at the north
  ctx.strokeStyle = '#b98a3e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(cx, cy, r + 7, r + 7, 0.4, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#d9b96a';
  ctx.beginPath();
  ctx.moveTo(cx - 7, cy - r - 14); ctx.lineTo(cx + 7, cy - r - 14); ctx.lineTo(cx, cy - r - 4);
  ctx.closePath(); ctx.fill();
  if (state.crankTurns > 0) {
    ctx.fillStyle = '#ffeec4';
    ctx.font = 'bold 26px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText(String(state.digitsSeen[state.digitsSeen.length - 1]), cx, cy - r - 20);
    ctx.textAlign = 'left';
  }
  // the screwed plate at the base
  if (!state.plateOff) {
    roundRect(ctx, cx - 20, cy + r + 16, 40, 16, 3, '#8a6f3c');
    ctx.fillStyle = '#3a2c1c';
    ctx.beginPath(); ctx.arc(cx, cy + r + 24, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawDoor(ctx, state, t) {
  const x = 1064, y = 210, w = 176, h = 360;
  rect(ctx, x - 10, y - 10, w + 20, h + 10, '#0c141f');
  if (state.won) {
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#f7d774');
    dawn.addColorStop(1, '#e8a34e');
    rect(ctx, x, y, w, h, dawn);
    ctx.fillStyle = 'rgba(255,250,230,.85)';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 120, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d4228';
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + 46, y + 30); ctx.lineTo(x + 46, y + h); ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
    const spill = ctx.createLinearGradient(x, y + h, x - 260, y + h + 120);
    spill.addColorStop(0, 'rgba(247,215,116,.35)');
    spill.addColorStop(1, 'rgba(247,215,116,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x - 120, H); ctx.lineTo(x - 260, H);
    ctx.closePath(); ctx.fill();
    return;
  }
  woodPanel(ctx, x, y, w, h, '#4a3421');
  woodPanel(ctx, x + 18, y + 22, w - 36, 130, '#3c2a18');
  woodPanel(ctx, x + 18, y + 176, w - 36, 150, '#3c2a18');
  // handle
  ctx.fillStyle = '#d9b96a';
  ctx.beginPath(); ctx.arc(x + 26, y + h / 2, 9, 0, Math.PI * 2); ctx.fill();
  // keypad
  const kx = x + w - 62, ky = y + 120;
  roundRect(ctx, kx, ky, 46, 84, 5, '#101623');
  ctx.strokeStyle = '#2e6b4f';
  ctx.lineWidth = 2;
  ctx.strokeRect(kx, ky, 46, 84);
  const pulse = 0.65 + 0.35 * Math.sin(t / 500);
  ctx.fillStyle = `rgba(125,255,176,${pulse})`;
  ctx.font = 'bold 13px Courier New';
  ctx.fillText('····', kx + 7, ky + 22);
  ctx.fillStyle = 'rgba(125,255,176,.5)';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) ctx.fillRect(kx + 8 + c * 12, ky + 34 + r * 14, 8, 8);
  }
}

function drawRug(ctx, state) {
  const x = 452, y = 572, w = 320, h = 96;
  ctx.fillStyle = '#5d2e35';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x + 26, y); ctx.lineTo(x + w - 26, y); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6f3c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + h - 8); ctx.lineTo(x + 36, y + 10); ctx.lineTo(x + w - 36, y + 10); ctx.lineTo(x + w - 14, y + h - 8);
  ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = 'rgba(217,185,106,.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, 70, 22, 0, 0, Math.PI * 2); ctx.stroke();
  if (state.rugLifted) {
    ctx.fillStyle = '#7a4250';
    ctx.beginPath();
    ctx.moveTo(x + w - 90, y + h); ctx.lineTo(x + w - 30, y + 26); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    if (!state.hasCoin) {
      ctx.fillStyle = '#f7d774';
      ctx.beginPath(); ctx.ellipse(x + w - 52, y + h - 14, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b98a3e';
      ctx.font = 'bold 10px Georgia';
      ctx.fillText('¢', x + w - 55, y + h - 10);
    }
  }
}

function drawDust(ctx, t) {
  ctx.fillStyle = 'rgba(255,240,200,.35)';
  for (let i = 0; i < 26; i++) {
    const px = (i * 173 + t / 30) % W;
    const py = 120 + ((i * 97 + t / 55) % 420);
    ctx.fillRect(px, py, 2, 2);
  }
}

export function drawRoom(ctx, state, hover, t) {
  drawWall(ctx);
  drawFloor(ctx);
  drawWindow(ctx, t);
  drawPrints(ctx);
  drawClock(ctx);
  drawDesk(ctx, state, t);
  drawBookshelf(ctx, state);
  drawGlobe(ctx, state);
  drawDoor(ctx, state, t);
  drawRug(ctx, state);
  drawDust(ctx, t);
  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
  if (hover) {
    const s = SPOTS[hover];
    ctx.strokeStyle = 'rgba(255,238,196,.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 5]);
    ctx.strokeRect(s.x - 4, s.y - 4, s.w + 8, s.h + 8);
    ctx.setLineDash([]);
    ctx.font = 'italic 19px Georgia';
    const label = s.label;
    const tw = ctx.measureText(label).width;
    const lx = Math.min(Math.max(s.x + s.w / 2 - tw / 2 - 10, 8), W - tw - 28);
    const ly = Math.max(s.y - 34, 56);
    roundRect(ctx, lx, ly, tw + 20, 28, 6, 'rgba(10,14,22,.85)');
    ctx.fillStyle = '#ffeec4';
    ctx.fillText(label, lx + 10, ly + 20);
  }
}

// Detail scenes for the zoom card.
export function drawZoom(ctx, kind, state) {
  const w = 760, h = 440;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#22344a');
  g.addColorStop(1, '#141f2e');
  rect(ctx, 0, 0, w, h, g);
  if (kind === 'prints') {
    drawPrint(ctx, 60, 60, 190, 290, 'ship', DIAL_COLOURS[0]);
    drawPrint(ctx, 285, 48, 190, 302, 'lighthouse', DIAL_COLOURS[1]);
    drawPrint(ctx, 510, 60, 190, 290, 'house', DIAL_COLOURS[2]);
    ctx.fillStyle = '#e8dcc3';
    ctx.font = 'italic 21px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('Each print hides a number. Each frame wears a coloured dot.', w / 2, 410);
    ctx.textAlign = 'left';
  } else if (kind === 'cabinet') {
    rect(ctx, 230, 50, 300, 320, '#2c1e11');
    const glass = ctx.createLinearGradient(230, 50, 530, 370);
    glass.addColorStop(0, 'rgba(180,215,230,.30)');
    glass.addColorStop(1, 'rgba(180,215,230,.10)');
    rect(ctx, 246, 66, 268, 288, state.cabinetOpen ? '#1a1208' : glass);
    if (!state.hasCrank) {
      ctx.strokeStyle = '#c8cfd6';
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(330, 300); ctx.lineTo(330, 170); ctx.lineTo(430, 170); ctx.lineTo(430, 250);
      ctx.stroke();
      ctx.fillStyle = '#e8edf2';
      ctx.beginPath(); ctx.arc(430, 262, 15, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#8a6f3c';
    ctx.lineWidth = 5;
    ctx.strokeRect(246, 66, 268, 288);
    if (!state.cabinetOpen) {
      ctx.fillStyle = '#d9b96a';
      ctx.beginPath(); ctx.arc(492, 210, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(488, 210, 8, 20);
    }
  } else if (kind === 'globe') {
    const cx = 380, cy = 205, r = 150;
    const gg = ctx.createRadialGradient(cx - 50, cy - 55, 20, cx, cy, r + 10);
    gg.addColorStop(0, '#7fa3b8');
    gg.addColorStop(1, '#2c4a5e');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#a8a06b';
    const shift = (state.crankTurns % 4) * 76;
    for (const [bx, by, br] of [[-90, -60, 58], [-18, 14, 44], [58, -30, 38], [18, 66, 30], [-66, 58, 26]]) {
      let px = cx + bx + shift;
      if (px > cx + r) px -= r * 2;
      ctx.beginPath(); ctx.arc(px, cy + by, br, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = '#b98a3e';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.ellipse(cx, cy, r + 14, r + 14, 0.4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#d9b96a';
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - r - 30); ctx.lineTo(cx + 14, cy - r - 30); ctx.lineTo(cx, cy - r - 8);
    ctx.closePath(); ctx.fill();
    if (state.crankTurns > 0) {
      ctx.fillStyle = '#ffeec4';
      ctx.font = 'bold 54px Georgia';
      ctx.textAlign = 'center';
      ctx.fillText(String(state.digitsSeen[state.digitsSeen.length - 1]), cx, cy - r - 40);
      ctx.font = 'italic 20px Georgia';
      ctx.fillText(`meridian reads: ${state.digitsSeen.join(' · ')}`, cx, 412);
      ctx.textAlign = 'left';
    }
    if (!state.plateOff) {
      roundRect(ctx, cx - 46, cy + r + 26, 92, 34, 5, '#8a6f3c');
      ctx.fillStyle = '#3a2c1c';
      ctx.beginPath(); ctx.arc(cx, cy + r + 43, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e8dcc3';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx - 6, cy + r + 43); ctx.lineTo(cx + 6, cy + r + 43); ctx.stroke();
    } else if (state.hasCrank) {
      ctx.strokeStyle = '#c8cfd6';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cx, cy + r + 30); ctx.lineTo(cx, cy + r + 58); ctx.lineTo(cx + 42, cy + r + 58);
      ctx.stroke();
    }
  } else if (kind === 'clock') {
    const cx = 380, cy = 200;
    ctx.fillStyle = '#6d5326';
    ctx.beginPath(); ctx.arc(cx, cy, 130, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e9dfc8';
    ctx.beginPath(); ctx.arc(cx, cy, 114, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2c1c';
    ctx.font = 'bold 26px Georgia';
    ctx.textAlign = 'center';
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillText(String(i), cx + Math.sin(a) * 92, cy - Math.cos(a) * 92 + 9);
    }
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 46, cy - 58); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 76, cy - 24); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e8dcc3';
    ctx.font = 'italic 21px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('Stopped at 11:47. Whatever happened here, it happened then.', cx, 396);
    ctx.textAlign = 'left';
  } else if (kind === 'window') {
    roundRect(ctx, 280, 40, 200, 340, 90, '#0c141f');
    const wg = ctx.createLinearGradient(0, 40, 0, 380);
    wg.addColorStop(0, '#0b1830');
    wg.addColorStop(1, '#1a2c4a');
    roundRect(ctx, 292, 52, 176, 316, 80, wg);
    ctx.fillStyle = '#e9eef5';
    ctx.beginPath(); ctx.arc(412, 128, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0e1c34';
    ctx.beginPath(); ctx.arc(428, 116, 25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8dcc3';
    ctx.font = 'italic 21px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('Barred. The only way out is the door.', 380, 420);
    ctx.textAlign = 'left';
  }
}
