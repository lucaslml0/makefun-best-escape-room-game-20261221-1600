// Close-up panels over the room: drawer wheels, safe dial, door keypad, and the
// examine views (clock, portrait, spines, catalogue card, tide table, flood marks).
import { drawIcon } from './inventory.js';
export const PANEL = { x: 215, y: 62, w: 850, h: 518 };
const rr = (c, x, y, w, h, r = 6) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function txt(c, t, x, y, size = 16, col = '#e8e0cc', align = 'center', bold = false) {
  c.font = `${bold ? '700 ' : ''}${size}px Georgia, serif`; c.fillStyle = col; c.textAlign = align; c.fillText(t, x, y); c.textAlign = 'left';
}
function wrap(c, text, x, y, maxW, lh, size = 17, col = '#d8e4de') {
  c.font = `${size}px Georgia, serif`; c.fillStyle = col; let line = '', yy = y;
  for (const word of text.split(' ')) {
    if (c.measureText(line + word).width > maxW && line) { c.fillText(line, x, yy); yy += lh; line = ''; }
    line += word + ' ';
  }
  if (line) c.fillText(line, x, yy);
  return yy + lh;
}
export function buttonsFor(s) {
  const B = [{ id: 'close', x: 1008, y: 76, w: 42, h: 38, label: '✕' }];
  if (s.view === 'drawer') {
    for (let i = 0; i < 4; i++) { const x = 452 + i * 96;
      B.push({ id: `dw-up-${i}`, x, y: 268, w: 72, h: 40, label: '▲' });
      B.push({ id: `dw-dn-${i}`, x, y: 404, w: 72, h: 40, label: '▼' }); }
    B.push({ id: 'dw-open', x: 540, y: 472, w: 200, h: 54, label: 'TRY THE DRAWER' });
  }
  if (s.view === 'dial') {
    B.push({ id: 'dial-ccw', x: 330, y: 492, w: 120, h: 52, label: '◀ TURN L' });
    B.push({ id: 'dial-set', x: 470, y: 492, w: 150, h: 52, label: 'SET ▸' });
    B.push({ id: 'dial-cw', x: 640, y: 492, w: 120, h: 52, label: 'TURN R ▶' });
  }
  if (s.view === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
    keys.forEach((k, i) => B.push({ id: `kp-${k}`, x: 468 + (i % 3) * 86, y: 292 + Math.floor(i / 3) * 62, w: 74, h: 52, label: k === 'E' ? '⏎' : k }));
  }
  if (s.view === 'generator') {
    if (!s.flags.fuseIn && s.inventory.includes('fuse')) B.push({ id: 'gen-fuse', x: 380, y: 478, w: 220, h: 52, label: 'FIT THE FUSE' });
    if (s.flags.fuseIn && !s.flags.crankIn && s.inventory.includes('crank')) B.push({ id: 'gen-fit', x: 380, y: 478, w: 220, h: 52, label: 'FIT THE CRANK' });
    if (s.flags.crankIn && !s.flags.powered) B.push({ id: 'gen-crank', x: 380, y: 478, w: 220, h: 52, label: '⟳ CRANK!' });
    if (s.flags.powered) B.push({ id: 'gen-door', x: 380, y: 478, w: 220, h: 52, label: 'TO THE KEYPAD →' });
  }
  if (s.view === 'catalogue' && !s.flags.catalogueOpen && s.inventory.includes('key'))
    B.push({ id: 'cat-key', x: 520, y: 478, w: 240, h: 52, label: 'USE BRASS KEY' });
  if (s.view === 'books' && !s.flags.sawSpines && s.inventory.includes('magnifier'))
    B.push({ id: 'books-mag', x: 520, y: 478, w: 240, h: 52, label: 'USE MAGNIFIER' });
  return B;
}
function frame(c, title) {
  c.fillStyle = 'rgba(4,10,12,.72)'; c.fillRect(0, 54, 1280, 578);
  const p = PANEL, g = c.createLinearGradient(0, p.y, 0, p.y + p.h);
  g.addColorStop(0, '#1a3236'); g.addColorStop(1, '#0e2126');
  c.fillStyle = g; rr(c, p.x, p.y, p.w, p.h, 16); c.fill();
  c.strokeStyle = '#c9962e'; c.lineWidth = 3; c.stroke();
  txt(c, title, 640, 108, 27, '#ffe9b0', 'center', true);
  txt(c, 'Esc / ✕ to step back', 640, 570, 13.5, '#8fb8b2');
}
function drawButtons(c, s, hoverId) {
  for (const b of buttonsFor(s)) {
    const hot = hoverId === b.id;
    c.fillStyle = b.id === 'close' ? '#4a1f24' : hot ? '#5a4322' : '#243c40';
    rr(c, b.x, b.y, b.w, b.h, 9); c.fill();
    c.strokeStyle = hot ? '#ffd98a' : '#7a9a94'; c.lineWidth = hot ? 3 : 2; c.stroke();
    txt(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 7, b.w > 90 ? 17 : 20, '#ffe9b0', 'center', true);
  }
}
export function drawCloseup(c, s, t, hoverId) {
  if (!s.view) return;
  const f = s.flags;
  if (s.view === 'drawer') {
    frame(c, 'LOCK 1 · THE DESK DRAWER');
    txt(c, 'Four brass wheels. Click ▲▼ or type digits; ←→ chooses a wheel.', 640, 142, 16.5, '#cfe3de');
    s.drawerDigits.forEach((d, i) => { const x = 452 + i * 96;
      c.fillStyle = '#10181c'; rr(c, x, 316, 72, 80, 8); c.fill();
      c.strokeStyle = s.drawerFocus === i ? '#ffd98a' : '#c9962e'; c.lineWidth = s.drawerFocus === i ? 4 : 2.5; c.stroke();
      txt(c, String(d), x + 36, 372, 52, '#ffd98a', 'center', true); });
    txt(c, f.sawClock && f.sawPortrait ? 'Clue: clock stopped 11:47 · keeper 1847–1912 · “hours before years”.'
      : 'The code is in plain sight somewhere in this room…', 640, 462, 16, '#ffb0a0', 'center', true);
  } else if (s.view === 'dial') {
    frame(c, 'LOCK 2 · THE WALL SAFE DIAL');
    const cx = 545, cy = 322, R = 148;
    c.fillStyle = '#10181c'; c.beginPath(); c.arc(cx, cy, R + 18, 0, 7); c.fill();
    c.strokeStyle = '#c9962e'; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, R + 18, 0, 7); c.stroke();
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, big = i % 5 === 0;
      c.strokeStyle = '#d8c090'; c.lineWidth = big ? 4 : 2; c.beginPath();
      c.moveTo(cx + Math.sin(a) * (R - (big ? 26 : 15)), cy - Math.cos(a) * (R - (big ? 26 : 15)));
      c.lineTo(cx + Math.sin(a) * R, cy - Math.cos(a) * R); c.stroke();
      if (big) txt(c, String(i), cx + Math.sin(a) * (R - 46), cy - Math.cos(a) * (R - 46) + 7, 19, '#ffe9b0', 'center', true); }
    const a = s.dial.value / 40 * Math.PI * 2;
    c.strokeStyle = '#e86a5a'; c.lineWidth = 7; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * (R - 8), cy - Math.cos(a) * (R - 8)); c.stroke();
    c.fillStyle = '#c9962e'; c.beginPath(); c.arc(cx, cy, 26, 0, 7); c.fill();
    txt(c, String(s.dial.value), cx, cy + 10, 30, '#241708', 'center', true);
    c.fillStyle = '#e86a5a'; c.beginPath(); c.moveTo(cx - 12, cy - R - 34); c.lineTo(cx + 12, cy - R - 34); c.lineTo(cx, cy - R - 14); c.closePath(); c.fill();
    for (let i = 0; i < 3; i++) { c.fillStyle = i < s.dial.step ? '#5ad88a' : '#243c40';
      c.beginPath(); c.arc(500 + i * 46, 150, 13, 0, 7); c.fill(); c.strokeStyle = '#7a9a94'; c.lineWidth = 2; c.stroke();
      txt(c, ['R', 'L', 'R'][i], 500 + i * 46, 156, 14, i < s.dial.step ? '#0a2414' : '#cfe3de', 'center', true); }
    // clue card at the side
    c.fillStyle = '#e8dcc0'; rr(c, 800, 170, 228, 290, 8); c.fill(); c.strokeStyle = '#7a6a4a'; c.lineWidth = 2.5; c.stroke();
    txt(c, 'CATALOGUE CARD', 914, 202, 15, '#8a1616', 'center', true);
    if (f.sawCard) { txt(c, 'SAFE: turn', 914, 240, 17, '#3a2c14'); txt(c, 'RIGHT – LEFT – RIGHT', 914, 268, 17, '#8a1616', 'center', true);
      txt(c, 'to the shelf numbers.', 914, 296, 16, '#3a2c14'); }
    else txt(c, '(not found yet)', 914, 252, 15, '#7a6a4a');
    if (f.sawSpines) { txt(c, 'SHELF NUMBERS', 914, 344, 14, '#3a2c14', 'center', true);
      txt(c, '12 · 34 · 7', 914, 384, 34, '#1e4a5a', 'center', true); }
    else txt(c, 'shelf numbers: unread', 914, 360, 15, '#7a6a4a');
    txt(c, 'Drag the dial in a circle,', 914, 412, 14.5, '#5a4a30');
    txt(c, 'or use ◀ ▶ arrow keys,', 914, 432, 14.5, '#5a4a30');
    txt(c, 'then SET at each number.', 914, 452, 14.5, '#5a4a30');
  } else if (s.view === 'keypad') {
    frame(c, 'LOCK 3 · THE DOOR KEYPAD');
    c.fillStyle = '#141e24'; rr(c, 440, 132, 400, 440, 14); c.fill();
    c.strokeStyle = f.powered ? '#5ad88a' : '#546a72'; c.lineWidth = 4; c.stroke();
    c.fillStyle = f.powered ? '#123a22' : '#0a1216'; rr(c, 468, 156, 344, 76, 8); c.fill();
    txt(c, f.powered ? (s.keypadEntry.padEnd(4, '·')) : 'NO POWER', 640, 208, f.powered ? 46 : 34,
      f.powered ? '#8affb0' : '#e89a8a', 'center', true);
    txt(c, f.powered ? 'type digits, ⏎ to try · C clears' : 'fit fuse + crank to the generator, then crank it up', 640, 262, 15.5, '#cfe3de');
    if (f.sawTide) { c.fillStyle = '#e8dcc0'; rr(c, 262, 170, 150, 250, 8); c.fill();
      txt(c, 'TIDE TABLE', 337, 200, 14, '#1e4a5a', 'center', true);
      txt(c, 'high water', 337, 238, 15, '#3a2c14'); txt(c, '3:18', 337, 276, 32, '#8a1616', 'center', true);
      txt(c, 'keeper’s rule:', 337, 318, 14, '#3a2c14'); txt(c, 'hour · minutes', 337, 342, 14, '#3a2c14');
      txt(c, '· flood mark', 337, 366, 14, '#3a2c14'); }
    if (f.sawMarks) { txt(c, 'FLOOD NOW:', 935, 220, 15, '#9fc4bd', 'center', true);
      txt(c, 'VII', 935, 268, 44, '#ffb0a0', 'center', true);
      txt(c, '(mark seven)', 935, 300, 15, '#cfe3de'); }
  } else if (s.view === 'clock') {
    frame(c, 'THE STOPPED CLOCK');
    c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(640, 320, 128, 0, 7); c.fill();
    c.strokeStyle = '#8a6a2a'; c.lineWidth = 8; c.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
      txt(c, String(i === 0 ? 12 : i), 640 + Math.sin(a) * 100, 320 - Math.cos(a) * 100 + 8, 24, '#4a3a20', 'center', true); }
    const hand = (a, len, w) => { c.strokeStyle = '#1c1410'; c.lineWidth = w; c.beginPath(); c.moveTo(640, 320); c.lineTo(640 + Math.sin(a) * len, 320 - Math.cos(a) * len); c.stroke(); };
    hand((11.78 / 12) * Math.PI * 2, 66, 10); hand((47 / 60) * Math.PI * 2, 96, 7);
    txt(c, 'It stopped at 11:47 — the minute the river came over the quay.', 640, 500, 19, '#ffe9b0', 'center', true);
    txt(c, 'A clue hidden in plain sight, ticking at nobody.', 640, 532, 16, '#cfe3de');
  } else if (s.view === 'portrait') {
    frame(c, 'E. MARLOW, KEEPER OF THE ARCHIVE');
    c.fillStyle = '#22303a'; rr(c, 540, 140, 200, 260, 6); c.fill(); c.strokeStyle = '#c9962e'; c.lineWidth = 6; c.stroke();
    c.fillStyle = '#c8a888'; c.beginPath(); c.ellipse(640, 246, 46, 58, 0, 0, 7); c.fill();
    c.fillStyle = '#2a2a30'; c.beginPath(); c.ellipse(640, 200, 50, 28, 0, Math.PI, 7); c.fill();
    c.fillStyle = '#14181c'; c.beginPath(); c.moveTo(578, 400); c.quadraticCurveTo(640, 296, 702, 400); c.closePath(); c.fill();
    const look = Math.sin(t * 0.4) * 5;
    c.fillStyle = '#101418'; c.beginPath(); c.arc(624 + look, 242, 5.5, 0, 7); c.arc(656 + look, 242, 5.5, 0, 7); c.fill();
    txt(c, 'Plaque: “E. MARLOW · KEEPER 1847–1912 · hours before years.”', 640, 452, 19, '#ffe9b0', 'center', true);
    txt(c, 'Her eyes follow you. The plaque is the useful part.', 640, 486, 16, '#cfe3de');
  } else if (s.view === 'books') {
    frame(c, 'THE STACKS — CALL NUMBERS');
    const cols = ['#6a2a2a', '#24505a', '#7a5a22', '#2e4a2e', '#4a2e5a', '#8a4a22'];
    for (let i = 0; i < 12; i++) { c.fillStyle = cols[i % 6]; c.fillRect(330 + i * 54, 190, 46, 210);
      c.fillStyle = 'rgba(232,200,130,.85)'; c.fillRect(336 + i * 54, 212, 34, 4); c.fillRect(336 + i * 54, 362, 34, 4); }
    [[420, '#a33', '12'], [606, '#1e6a6a', '34'], [792, '#c9962e', '7']].forEach(([x, col, n]) => {
      c.fillStyle = col; c.fillRect(x, 176, 58, 238); c.strokeStyle = '#ffe9b0'; c.lineWidth = 3; c.strokeRect(x + 5, 184, 48, 222);
      txt(c, f.sawSpines ? n : '?', x + 29, 310, 40, '#ffe9b0', 'center', true); });
    txt(c, f.sawSpines ? 'Through the magnifier, three spines stand out: 12 · 34 · 7 — shelf numbers.'
      : 'Three spines are banded in bright colours, but the print is far too small to read bare-eyed.',
      640, 452, 18.5, '#ffe9b0', 'center', true);
  } else if (s.view === 'catalogue') {
    frame(c, 'THE CARD CATALOGUE');
    txt(c, 'Eleven drawers by letter. One in red: FLOOD. It is locked —', 640, 190, 19, '#cfe3de');
    txt(c, 'and a small brass key would fit it exactly.', 640, 222, 19, '#cfe3de');
    c.fillStyle = '#7a1e22'; rr(c, 490, 262, 300, 150, 10); c.fill(); c.strokeStyle = '#e86a5a'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#e8dcc0'; rr(c, 560, 292, 160, 48, 4); c.fill();
    txt(c, 'FLOOD', 640, 326, 30, '#8a1616', 'center', true);
    drawIcon(c, 'key', 640, 378, 1.3);
  } else if (s.view === 'card') {
    frame(c, 'CATALOGUE CARD — RED INK');
    c.fillStyle = '#e8dcc0'; rr(c, 390, 160, 500, 320, 10); c.fill(); c.strokeStyle = '#7a6a4a'; c.lineWidth = 3; c.stroke();
    txt(c, 'FLOOD — EMERGENCY', 640, 214, 24, '#8a1616', 'center', true);
    wrap(c, 'Wall safe: turn RIGHT, then LEFT, then RIGHT, to the shelf numbers on the banded spines. Fuse and crank inside. Power the door keypad; its code is the keeper’s rule on the tide table.',
      440, 268, 400, 34, 20, '#3a2c14');
    txt(c, '— E.M.', 800, 448, 20, '#8a1616', 'center', true);
  } else if (s.view === 'tide') {
    frame(c, 'TORN TIDE TABLE');
    c.fillStyle = '#e8dcc0'; rr(c, 400, 150, 480, 350, 10); c.fill(); c.strokeStyle = '#7a6a4a'; c.lineWidth = 3; c.stroke();
    txt(c, 'RIVER TIDES — TONIGHT', 640, 200, 23, '#1e4a5a', 'center', true);
    [['01:00', 'mark II'], ['02:00', 'mark V'], ['03:18', 'HIGH WATER'], ['04:40', 'mark IX']].forEach(([a, b], i) => {
      const hot = b === 'HIGH WATER';
      txt(c, a, 520, 252 + i * 42, 21, hot ? '#8a1616' : '#3a2c14', 'center', hot);
      txt(c, b, 720, 252 + i * 42, 21, hot ? '#8a1616' : '#3a2c14', 'center', hot); });
    txt(c, 'Keeper’s rule for the door: hour of high water,', 640, 442, 18.5, '#3a2c14', 'center', true);
    txt(c, 'its minutes, then the mark the flood has reached.', 640, 470, 18.5, '#3a2c14', 'center', true);
  } else if (s.view === 'marks') {
    frame(c, 'FLOOD MARKS');
    txt(c, 'Generations of keepers cut the river’s height into this wall.', 640, 168, 18.5, '#cfe3de');
    ['III', 'V', 'VII', 'IX'].forEach((m, i) => { const y = 230 + i * 74, cur = m === 'VII';
      c.strokeStyle = cur ? '#e86a5a' : '#7a9a94'; c.lineWidth = cur ? 7 : 4;
      c.beginPath(); c.moveTo(460, y); c.lineTo(640, y); c.stroke();
      txt(c, m + (cur ? '  ← the water now' : ''), 660, y + 10, 28, cur ? '#ffb0a0' : '#cfe3de', 'left', cur); });
    txt(c, 'Tonight the flood stands at mark VII — seven.', 640, 548, 19, '#ffe9b0', 'center', true);
  } else if (s.view === 'generator') {
    frame(c, 'THE HAND GENERATOR');
    c.fillStyle = '#26323a'; rr(c, 430, 180, 420, 220, 14); c.fill(); c.strokeStyle = '#546a72'; c.lineWidth = 4; c.stroke();
    drawIcon(c, 'fuse', 540, 272, 1.8);
    txt(c, f.fuseIn ? 'FUSE FITTED ✓' : 'FUSE SOCKET EMPTY', 540, 340, 17, f.fuseIn ? '#8affb0' : '#e89a8a', 'center', true);
    const cx = 730, cy = 272, a = s.crankAnim;
    c.strokeStyle = '#9aa4ae'; c.lineWidth = 12; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58); c.stroke();
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 16; c.beginPath();
    c.moveTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58); c.lineTo(cx + Math.cos(a) * 58 + 30, cy + Math.sin(a) * 58); c.stroke();
    c.fillStyle = '#6a747e'; c.beginPath(); c.arc(cx, cy, 17, 0, 7); c.fill();
    txt(c, f.crankIn ? 'CRANK FITTED' : 'SQUARE SOCKET', 730, 340, 17, f.crankIn ? '#8affb0' : '#cfe3de', 'center', true);
    c.fillStyle = '#0a1216'; rr(c, 430, 420, 420, 26, 13); c.fill();
    c.fillStyle = f.powered ? '#5ad88a' : '#e8b84b'; rr(c, 434, 424, 412 * Math.min(1, s.charge / 100), 18, 9); c.fill();
    txt(c, f.powered ? 'CHARGED — KEYPAD LIVE' : `CHARGE ${Math.round(s.charge)}% (it ebbs — crank fast!)`, 640, 472, 17, '#ffe9b0', 'center', true);
  }
  drawButtons(c, s, hoverId);
}
