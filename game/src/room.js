// The one room, drawn whole in a single frame: flooded archive reading room at 2 a.m.
// Deep teal shadows, amber lamp light, rain-blue window, one red catalogue drawer.
import { W } from './config.js';
import { drawIcon } from './inventory.js';
const rr = (c, x, y, w, h, r = 4) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function txt(c, t, x, y, size = 14, col = '#e8e0cc', align = 'center', bold = false) {
  c.font = `${bold ? '700 ' : ''}${size}px Georgia, serif`; c.fillStyle = col; c.textAlign = align; c.fillText(t, x, y); c.textAlign = 'left';
}
export function drawRoom(c, s, t) {
  const f = s.flags, water = 0.12 + 0.5 * (1 - s.timeLeft / 720);
  // wall + wainscot + floor
  const g = c.createLinearGradient(0, 54, 0, 632); g.addColorStop(0, '#173a3c'); g.addColorStop(0.72, '#10282c'); g.addColorStop(1, '#0a1c22');
  c.fillStyle = g; c.fillRect(0, 54, W, 578);
  c.fillStyle = '#0d2226'; c.fillRect(0, 452, W, 52);
  c.strokeStyle = 'rgba(120,170,160,.18)'; for (let x = 30; x < W; x += 90) { c.strokeRect(x, 460, 70, 36); }
  const fg = c.createLinearGradient(0, 504, 0, 632); fg.addColorStop(0, '#2a1d12'); fg.addColorStop(1, '#120b06');
  c.fillStyle = fg; c.fillRect(0, 504, W, 128);
  c.strokeStyle = 'rgba(0,0,0,.5)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 518 + i * 15); c.lineTo(W, 512 + i * 16); c.stroke(); }
  // rug
  c.fillStyle = '#4a1f24'; c.beginPath(); c.moveTo(360, 540); c.lineTo(900, 540); c.lineTo(980, 626); c.lineTo(280, 626); c.closePath(); c.fill();
  c.strokeStyle = '#8a6a3a'; c.lineWidth = 3; c.stroke();
  c.strokeStyle = 'rgba(200,160,90,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(400, 552); c.lineTo(865, 552); c.lineTo(930, 614); c.lineTo(335, 614); c.closePath(); c.stroke();

  drawWindow(c, s, t); drawShelf(c, s); drawPortrait(c, s, t); drawClock(c, s);
  drawCatalogue(c, s); drawSafe(c, s); drawDoor(c, s, t); drawGenerator(c, s, t);
  drawDesk(c, s, t); drawProps(c, s, t);

  // flood water over the floor, rising with the tide clock
  const wy = 632 - water * 92;
  const wg = c.createLinearGradient(0, wy, 0, 632); wg.addColorStop(0, 'rgba(70,150,170,.34)'); wg.addColorStop(1, 'rgba(20,70,95,.55)');
  c.fillStyle = wg; c.fillRect(0, wy, W, 632 - wy);
  c.strokeStyle = 'rgba(190,230,240,.65)'; c.lineWidth = 2; c.beginPath();
  for (let x = 0; x <= W; x += 16) c.lineTo(x, wy + Math.sin(x / 46 + t * 2.2) * 2.4);
  c.stroke();
  c.strokeStyle = 'rgba(255,205,120,.35)'; c.lineWidth = 3;
  for (let i = 0; i < 5; i++) { const y = wy + 12 + i * 16; c.beginPath(); c.moveTo(500 + Math.sin(t * 3 + i) * 14, y); c.lineTo(640 + Math.cos(t * 2.4 + i) * 18, y); c.stroke(); }
  // lightning + vignette + grain
  if (s.flash > 0) { c.fillStyle = `rgba(210,225,255,${s.flash * 0.35})`; c.fillRect(0, 54, W, 578); }
  const vg = c.createRadialGradient(640, 340, 320, 640, 340, 820); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
  c.fillStyle = vg; c.fillRect(0, 54, W, 578);
}
function drawWindow(c, s, t) {
  c.save(); c.beginPath(); c.moveTo(66, 392); c.lineTo(66, 168); c.quadraticCurveTo(66, 84, 148, 84); c.quadraticCurveTo(230, 84, 230, 168); c.lineTo(230, 392); c.closePath(); c.clip();
  const g = c.createLinearGradient(0, 80, 0, 392); g.addColorStop(0, '#12283e'); g.addColorStop(1, '#1d4258');
  c.fillStyle = g; c.fillRect(60, 78, 176, 320);
  c.fillStyle = '#e8eef2'; c.beginPath(); c.arc(196, 128, 21, 0, 7); c.fill();
  c.fillStyle = '#12283e'; c.beginPath(); c.arc(186, 120, 18, 0, 7); c.fill();
  c.fillStyle = 'rgba(10,20,32,.85)';
  c.beginPath(); c.moveTo(60, 392); c.lineTo(60, 330); c.lineTo(104, 306); c.lineTo(140, 338); c.lineTo(182, 312); c.lineTo(236, 346); c.lineTo(236, 392); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(180,215,240,.55)'; c.lineWidth = 1.4;
  for (let i = 0; i < 46; i++) { const x = 64 + ((i * 67 + t * 260) % 168), y = 84 + ((i * 113 + t * 430) % 308);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 15); c.stroke(); }
  c.restore();
  c.strokeStyle = '#3a2a18'; c.lineWidth = 9; c.beginPath(); c.moveTo(66, 392); c.lineTo(66, 168); c.quadraticCurveTo(66, 84, 148, 84); c.quadraticCurveTo(230, 84, 230, 168); c.lineTo(230, 392); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(148, 86); c.lineTo(148, 392); c.moveTo(66, 238); c.lineTo(230, 238); c.stroke();
  c.fillStyle = '#241708'; c.fillRect(52, 390, 192, 14);
  txt(c, 'rain, and the river rising', 148, 380, 12.5, '#b8d8e2');
}
const SPINES = ['#6a2a2a', '#24505a', '#7a5a22', '#2e4a2e', '#4a2e5a', '#8a4a22', '#20505a', '#5a2a3a'];
function drawShelf(c, s) {
  c.fillStyle = '#241708'; c.fillRect(252, 104, 196, 372);
  c.fillStyle = '#170e04'; c.fillRect(262, 114, 176, 352);
  for (let row = 0; row < 4; row++) {
    const y = 196 + row * 86; let x = 268;
    for (let i = 0; i < 11; i++) {
      const bw = 12 + ((i * 7 + row * 3) % 7), bh = 58 + ((i * 11 + row * 5) % 18);
      c.save(); c.translate(x + bw / 2, y); if (row === 1 && i === 8) c.rotate(0.16);
      c.fillStyle = SPINES[(i + row * 3) % SPINES.length]; c.fillRect(-bw / 2, -bh, bw, bh);
      c.fillStyle = 'rgba(232,200,130,.8)'; c.fillRect(-bw / 2 + 2, -bh + 8, bw - 4, 2.4); c.fillRect(-bw / 2 + 2, -14, bw - 4, 2.4);
      c.restore(); x += bw + 2.6;
    }
    c.fillStyle = '#33200e'; c.fillRect(262, y, 176, 9);
  }
  // the three call-number books the magnifier can read
  [[300, '#a33', '12'], [352, '#1e6a6a', '34'], [404, '#c9962e', '7']].forEach(([x, col, n]) => {
    c.fillStyle = col; c.fillRect(x, 122, 20, 72); c.strokeStyle = '#e8c87a'; c.lineWidth = 2; c.strokeRect(x + 2, 126, 16, 64);
    txt(c, n, x + 10, 166, 13, '#ffe9b0', 'center', true);
  });
  txt(c, 'STACKS', 350, 96, 12, '#9fc4bd', 'center', true);
}
function drawPortrait(c, s, t) {
  c.fillStyle = '#5a4322'; c.fillRect(462, 92, 96, 132); c.fillStyle = '#c9962e'; c.fillRect(468, 98, 84, 120);
  c.fillStyle = '#22303a'; c.fillRect(474, 104, 72, 108);
  c.fillStyle = '#c8a888'; c.beginPath(); c.ellipse(510, 146, 19, 24, 0, 0, 7); c.fill();
  c.fillStyle = '#2a2a30'; c.beginPath(); c.ellipse(510, 126, 21, 12, 0, Math.PI, 7); c.fill();
  c.fillStyle = '#14181c'; c.beginPath(); c.moveTo(484, 212); c.quadraticCurveTo(510, 168, 536, 212); c.closePath(); c.fill();
  c.fillStyle = '#e8e4da'; c.beginPath(); c.moveTo(502, 176); c.lineTo(510, 192); c.lineTo(518, 176); c.closePath(); c.fill();
  const look = Math.sin(t * 0.4) * 2.4;
  c.fillStyle = '#101418'; c.beginPath(); c.arc(503 + look, 144, 2.6, 0, 7); c.arc(517 + look, 144, 2.6, 0, 7); c.fill();
  c.strokeStyle = '#7a5a44'; c.lineWidth = 2; c.beginPath(); c.moveTo(503, 160); c.quadraticCurveTo(510, 163, 517, 160); c.stroke();
  c.fillStyle = '#3a2c14'; rr(c, 470, 230, 80, 30, 3); c.fill(); c.strokeStyle = '#c9962e'; c.lineWidth = 1.5; c.stroke();
  txt(c, 'E. MARLOW', 510, 244, 11.5, '#ffe9b0', 'center', true);
  txt(c, 'KEEPER 1847–1912', 510, 256, 9.5, '#d8c090');
}
function drawClock(c, s) {
  c.fillStyle = '#2c1c0c'; rr(c, 570, 96, 78, 386, 8); c.fill(); c.strokeStyle = '#5a3d1c'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(609, 152, 31, 0, 7); c.fill(); c.strokeStyle = '#8a6a2a'; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.strokeStyle = '#4a3a20'; c.lineWidth = i % 3 ? 1.5 : 3;
    c.beginPath(); c.moveTo(609 + Math.sin(a) * 24, 152 - Math.cos(a) * 24); c.lineTo(609 + Math.sin(a) * 29, 152 - Math.cos(a) * 29); c.stroke(); }
  const hand = (a, len, wdt) => { c.strokeStyle = '#1c1410'; c.lineWidth = wdt; c.beginPath(); c.moveTo(609, 152); c.lineTo(609 + Math.sin(a) * len, 152 - Math.cos(a) * len); c.stroke(); };
  hand((11.78 / 12) * Math.PI * 2, 17, 4.5); hand((47 / 60) * Math.PI * 2, 25, 3);   // stopped at 11:47
  c.fillStyle = '#8a6a2a'; c.beginPath(); c.arc(609, 152, 4, 0, 7); c.fill();
  txt(c, '11:47', 609, 206, 15, '#ffe9b0', 'center', true);
  c.fillStyle = '#120a04'; rr(c, 584, 222, 50, 196, 24); c.fill(); c.strokeStyle = '#5a3d1c'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = '#c9962e'; c.lineWidth = 3; c.beginPath(); c.moveTo(609, 232); c.lineTo(609, 356); c.stroke();
  c.fillStyle = '#c9962e'; c.beginPath(); c.arc(609, 372, 17, 0, 7); c.fill();
  c.fillStyle = '#241708'; c.fillRect(562, 478, 94, 12);
  txt(c, 'STOPPED', 609, 444, 10.5, '#c8a86a', 'center', true);
}
function drawCatalogue(c, s) {
  c.fillStyle = '#33200e'; c.fillRect(664, 256, 224, 216); c.strokeStyle = '#5a3d1c'; c.lineWidth = 3; c.strokeRect(664, 256, 224, 216);
  const labels = ['A–C', 'D–F', 'G–I', 'J–L', 'M–O', 'P–R', 'S–U', 'V–Z', 'MAPS', 'TIDES', 'FLOOD', 'KEYS'];
  labels.forEach((lab, i) => {
    const x = 674 + (i % 3) * 70, y = 266 + Math.floor(i / 3) * 52, red = lab === 'FLOOD';
    c.fillStyle = red ? '#7a1e22' : '#46301a'; rr(c, x, y, 62, 44, 3); c.fill();
    c.strokeStyle = red ? '#e86a5a' : '#241708'; c.lineWidth = red ? 2.5 : 1.5; c.stroke();
    c.fillStyle = red && s.flags.catalogueOpen ? '#1a0c0c' : '#e8dcc0'; rr(c, x + 12, y + 7, 38, 15, 2); c.fill();
    txt(c, lab, x + 31, y + 19, 10.5, red ? '#8a1616' : '#3a2c14', 'center', true);
    c.strokeStyle = '#c9962e'; c.lineWidth = 3; c.beginPath(); c.arc(x + 31, y + 34, 6, 0, Math.PI); c.stroke();
    if (red) txt(c, s.flags.catalogueOpen ? 'OPEN' : 'LOCKED', x + 31, y + 44, 8, '#ffb0a0', 'center', true);
  });
  txt(c, 'CARD CATALOGUE', 776, 250, 12, '#9fc4bd', 'center', true);
}
function drawSafe(c, s) {
  c.fillStyle = '#1c2a2e'; rr(c, 694, 104, 164, 140, 10); c.fill(); c.strokeStyle = '#4a6a6a'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#24363c'; rr(c, 706, 116, 140, 116, 8); c.fill();
  const cx = 758, cy = 174;
  c.fillStyle = '#10181c'; c.beginPath(); c.arc(cx, cy, 42, 0, 7); c.fill();
  c.strokeStyle = '#c9962e'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, 42, 0, 7); c.stroke();
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, big = i % 5 === 0;
    c.strokeStyle = '#d8c090'; c.lineWidth = big ? 3 : 1.4; c.beginPath();
    c.moveTo(cx + Math.sin(a) * (big ? 30 : 34), cy - Math.cos(a) * (big ? 30 : 34));
    c.lineTo(cx + Math.sin(a) * 39, cy - Math.cos(a) * 39); c.stroke(); }
  const a = s.dial.value / 40 * Math.PI * 2;
  c.strokeStyle = '#e86a5a'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * 34, cy - Math.cos(a) * 34); c.stroke();
  c.fillStyle = '#c9962e'; c.beginPath(); c.arc(cx, cy, 9, 0, 7); c.fill();
  txt(c, String(s.dial.value), cx, cy + 62, 15, '#ffe9b0', 'center', true);
  c.strokeStyle = '#9aa4ae'; c.lineWidth = 6; c.beginPath(); c.moveTo(824, 150); c.lineTo(824, 198); c.stroke();
  c.fillStyle = '#9aa4ae'; c.beginPath(); c.arc(824, 144, 7, 0, 7); c.arc(824, 204, 7, 0, 7); c.fill();
  txt(c, s.flags.safeOpen ? 'WALL SAFE — OPEN' : 'WALL SAFE · DIAL LOCK', 776, 96, 12, '#9fc4bd', 'center', true);
}
function drawDoor(c, s, t) {
  const open = s.mode === 'win';
  c.fillStyle = '#1a0f06'; c.fillRect(1076, 104, 154, 402);
  if (open) { const g = c.createLinearGradient(1086, 114, 1220, 500); g.addColorStop(0, '#ffe9b8'); g.addColorStop(1, '#e89a4a');
    c.fillStyle = g; c.fillRect(1086, 114, 134, 392);
    c.fillStyle = '#8a5a2b'; for (let i = 0; i < 5; i++) c.fillRect(1086, 452 - i * 34, 134 - i * 16, 12);
    txt(c, 'DAWN', 1153, 200, 26, '#7a4a16', 'center', true);
  } else {
    c.fillStyle = '#2e4a44'; c.fillRect(1086, 114, 134, 392);
    c.strokeStyle = '#16282a'; c.lineWidth = 4; c.strokeRect(1100, 132, 106, 150); c.strokeRect(1100, 306, 106, 168);
    c.fillStyle = 'rgba(160,210,230,.28)'; c.fillRect(1112, 144, 82, 54);
    c.strokeStyle = '#8a6a2a'; c.lineWidth = 3; c.strokeRect(1112, 144, 82, 54);
    c.fillStyle = '#c9962e'; c.beginPath(); c.arc(1202, 316, 9, 0, 7); c.fill();
    // water seeping under the door
    c.fillStyle = 'rgba(90,170,200,.75)'; c.fillRect(1086, 496, 134, 10);
    c.strokeStyle = 'rgba(210,240,250,.8)'; c.lineWidth = 2; c.beginPath();
    for (let x = 1086; x <= 1220; x += 10) c.lineTo(x, 497 + Math.sin(x / 18 + t * 4) * 1.6); c.stroke();
  }
  c.fillStyle = '#5a1216'; rr(c, 1106, 66, 94, 30, 5); c.fill(); c.strokeStyle = '#e86a5a'; c.lineWidth = 2; c.stroke();
  txt(c, 'EXIT →', 1153, 88, 19, '#ffd8d0', 'center', true);
  // keypad beside the door
  c.fillStyle = '#141e24'; rr(c, 1028, 238, 42, 96, 6); c.fill();
  c.strokeStyle = s.flags.powered ? '#5ad88a' : '#546a72'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = s.flags.powered ? '#123a22' : '#0a1216'; c.fillRect(1034, 246, 30, 18);
  txt(c, s.flags.powered ? (s.keypadEntry || '····') : '----', 1049, 260, 12, s.flags.powered ? '#8affb0' : '#546a72', 'center', true);
  for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
    c.fillStyle = '#2a3c44'; rr(c, 1035 + col * 12, 270 + r * 15, 9, 11, 2); c.fill(); }
  txt(c, 'KEYPAD', 1049, 230, 10.5, '#9fc4bd', 'center', true);
  // flood marks on the wall — clue in plain sight
  txt(c, 'FLOOD', 1049, 354, 10.5, '#9fc4bd', 'center', true);
  txt(c, 'MARKS', 1049, 368, 10.5, '#9fc4bd', 'center', true);
  ['III', 'V', 'VII', 'IX'].forEach((m, i) => { const y = 388 + i * 24, cur = m === 'VII';
    c.strokeStyle = cur ? '#e86a5a' : '#7a9a94'; c.lineWidth = cur ? 3.5 : 2;
    c.beginPath(); c.moveTo(1026, y); c.lineTo(1044, y); c.stroke();
    txt(c, m, 1048, y + 5, 13, cur ? '#ffb0a0' : '#cfe3de', 'left', cur); });
  txt(c, 'water now →', 1049, 486, 11, '#ffb0a0', 'center', true);
}
function drawGenerator(c, s, t) {
  c.fillStyle = '#26323a'; rr(c, 902, 420, 142, 92, 8); c.fill(); c.strokeStyle = '#546a72'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#141e24'; rr(c, 914, 434, 62, 44, 5); c.fill();
  txt(c, 'GEN', 945, 452, 12, '#9fc4bd', 'center', true);
  c.fillStyle = s.flags.fuseIn ? '#5ad88a' : '#5a2a2a'; c.beginPath(); c.arc(945, 466, 6, 0, 7); c.fill();
  txt(c, s.flags.fuseIn ? 'FUSE ✓' : 'NO FUSE', 945, 492, 10.5, s.flags.fuseIn ? '#8affb0' : '#e89a8a', 'center', true);
  const cx = 1006, cy = 458, a = s.crankAnim;
  c.strokeStyle = '#9aa4ae'; c.lineWidth = 7; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30); c.stroke();
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 9; c.beginPath();
  c.moveTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30); c.lineTo(cx + Math.cos(a) * 30 + 16, cy + Math.sin(a) * 30); c.stroke();
  c.fillStyle = '#6a747e'; c.beginPath(); c.arc(cx, cy, 9, 0, 7); c.fill();
  c.fillStyle = '#0a1216'; rr(c, 914, 496, 118, 10, 5); c.fill();
  c.fillStyle = s.flags.powered ? '#5ad88a' : '#e8b84b'; rr(c, 916, 498, 114 * Math.min(1, s.charge / 100), 6, 3); c.fill();
  txt(c, s.flags.powered ? 'POWERED' : 'HAND GENERATOR', 973, 412, 11.5, s.flags.powered ? '#8affb0' : '#9fc4bd', 'center', true);
}
function drawDesk(c, s, t) {
  const flick = 0.92 + Math.sin(t * 23) * 0.03 + Math.sin(t * 7.3) * 0.05;
  const lg = c.createRadialGradient(452, 440, 10, 452, 440, 300);
  lg.addColorStop(0, `rgba(255,205,120,${0.42 * flick})`); lg.addColorStop(1, 'rgba(255,205,120,0)');
  c.fillStyle = lg; c.fillRect(140, 140, 640, 492);
  c.fillStyle = '#3a2410'; c.fillRect(318, 486, 452, 22);
  c.fillStyle = '#2c1a0a'; c.fillRect(330, 508, 428, 104);
  c.strokeStyle = '#170e04'; c.lineWidth = 3; c.strokeRect(330, 508, 428, 104);
  // centre drawer with combination wheels — lock No.1, in plain sight
  const open = s.flags.drawerOpen;
  c.fillStyle = open ? '#120a04' : '#46301a'; rr(c, 452, 520, 196, 76, 5); c.fill();
  c.strokeStyle = '#c9962e'; c.lineWidth = 2.5; c.stroke();
  if (open) { txt(c, 'DRAWER OPEN', 512, 552, 14, '#ffe9b0', 'center', true);
    txt(c, 'key + tide table taken', 512, 574, 12, '#c8b088');
    s.drawerDigits.forEach((d, i) => { const x = 578 + i * 17;
      c.fillStyle = '#10181c'; rr(c, x, 534, 15, 22, 3); c.fill(); c.strokeStyle = '#c9962e'; c.lineWidth = 1.5; c.stroke();
      txt(c, String(d), x + 7.5, 551, 14, '#ffd98a', 'center', true); });
    txt(c, 'combination', 612, 574, 10.5, '#c8b088'); }
  else {
    txt(c, 'DESK DRAWER · COMBINATION', 550, 538, 11, '#ffe9b0', 'center', true);
    s.drawerDigits.forEach((d, i) => { const x = 492 + i * 34;
      c.fillStyle = '#10181c'; rr(c, x, 546, 28, 36, 4); c.fill(); c.strokeStyle = '#c9962e'; c.lineWidth = 2; c.stroke();
      txt(c, String(d), x + 14, 572, 22, '#ffd98a', 'center', true); });
  }
  // side drawers + handles
  [346, 668].forEach((x) => { c.fillStyle = '#3a2812'; rr(c, x, 520, 92, 76, 5); c.fill(); c.strokeStyle = '#170e04'; c.stroke();
    c.strokeStyle = '#c9962e'; c.lineWidth = 3; c.beginPath(); c.arc(x + 46, 552, 10, 0, Math.PI); c.stroke(); });
  // banker's lamp
  c.strokeStyle = '#8a6a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(452, 486); c.lineTo(452, 446); c.stroke();
  c.fillStyle = '#1e6a4a'; c.beginPath(); c.ellipse(452, 440, 44, 20, 0, Math.PI, 7); c.fill();
  c.fillStyle = `rgba(255,220,140,${0.95 * flick})`; c.beginPath(); c.ellipse(452, 442, 36, 9, 0, 0, 7); c.fill();
  c.fillStyle = '#5a4322'; c.beginPath(); c.ellipse(452, 488, 26, 7, 0, 0, 7); c.fill();
  // typewriter + paper
  c.fillStyle = '#1c242a'; rr(c, 556, 452, 118, 36, 6); c.fill();
  c.fillStyle = '#e8e0cc'; c.fillRect(584, 414, 62, 46); txt(c, 'LAST SHIFT', 615, 432, 9.5, '#5a4a30', 'center', true);
  txt(c, 'the tide—', 615, 446, 9.5, '#5a4a30');
  c.fillStyle = '#d8d2c4'; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(570 + i * 12, 464 + r * 8, 3.4, 0, 7); c.fill(); }
  // papers, ink, magnifier waiting to be taken
  c.fillStyle = '#d8cdb2'; c.save(); c.translate(382, 472); c.rotate(-0.12); c.fillRect(-34, -12, 68, 24); c.restore();
  c.fillStyle = '#c8bda2'; c.save(); c.translate(716, 474); c.rotate(0.09); c.fillRect(-30, -11, 60, 22); c.restore();
  if (!s.inventory.includes('magnifier')) { drawIcon(c, 'magnifier', 716, 466, 1.15); txt(c, 'magnifier', 716, 500, 11, '#ffe9b0', 'center', true); }
}
function drawProps(c, s, t) {
  // globe
  c.strokeStyle = '#5a4322'; c.lineWidth = 5; c.beginPath(); c.moveTo(120, 506); c.lineTo(120, 452); c.stroke();
  c.fillStyle = '#2b5a72'; c.beginPath(); c.arc(120, 420, 34, 0, 7); c.fill();
  c.fillStyle = '#4a7a4a'; c.beginPath(); c.ellipse(108, 410, 15, 10, 0.5, 0, 7); c.ellipse(134, 434, 12, 8, -0.4, 0, 7); c.fill();
  c.strokeStyle = '#c9962e'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(120, 420, 38, 34, 0.4, 0, 7); c.stroke();
  // coat stand + dripping coat
  c.strokeStyle = '#33200e'; c.lineWidth = 6; c.beginPath(); c.moveTo(884, 506); c.lineTo(884, 330); c.stroke();
  c.lineWidth = 4; [[-26, -16], [26, -16], [0, -30]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(884, 344); c.lineTo(884 + dx, 344 + dy); c.stroke(); });
  c.fillStyle = '#24343c'; c.beginPath(); c.moveTo(884, 330); c.lineTo(908, 356); c.lineTo(902, 452); c.lineTo(866, 452); c.lineTo(860, 356); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(170,215,240,.8)'; c.lineWidth = 2;
  const dy = (t * 60) % 34; c.beginPath(); c.moveTo(884, 456 + dy); c.lineTo(884, 464 + dy); c.stroke();
  // leaning ladder of books by the shelf
  c.fillStyle = '#5a2a2a'; c.save(); c.translate(286, 500); c.rotate(-0.06); c.fillRect(-26, -16, 52, 16); c.restore();
  c.fillStyle = '#24505a'; c.save(); c.translate(290, 484); c.rotate(0.05); c.fillRect(-22, -14, 44, 14); c.restore();
}
