// The Night Archivist's Last Shift — boot, loop, HUD, title / win / lose screens.
// One flooded archive room, three locks, twelve minutes of tide.
import { W, H, makeState, fmtTime } from './config.js';
import { drawRoom } from './room.js';
import { drawCloseup } from './closeups.js';
import { drawInventory } from './inventory.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { interact, objective, stars, hint } from './puzzles.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const c = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
let s = makeState(seed);
if (params.get('shot')) applyShot(s, params.get('shot'));
objective(s);

const api = {
  start() { if (s.mode === 'title') { s.mode = 'play'; sfx.pickup();
    s.message = 'The door clicks shut behind you. Search the room — start with what is in plain sight.'; } },
  // Reset in place so the input handlers keep pointing at the one live state.
  restart() { const shot = s.shot; Object.assign(s, makeState(seed)); s.mode = 'play'; objective(s);
    if (shot) applyShot(s, shot); },
};
attachInput(canvas, s, api);
window.__game = { get state() { return s; }, interact: (id) => interact(s, id), hint: () => hint(s), api };

function txt(t, x, y, size = 16, col = '#e8e0cc', align = 'left', bold = false) {
  c.font = `${bold ? '700 ' : ''}${size}px Georgia, serif`; c.fillStyle = col; c.textAlign = align; c.fillText(t, x, y); c.textAlign = 'left';
}
function drawHud(t) {
  c.fillStyle = '#0a1a1e'; c.fillRect(0, 0, W, 54);
  c.fillStyle = '#2e4a4a'; c.fillRect(0, 54, W, 2);
  txt('THE NIGHT ARCHIVIST’S LAST SHIFT', 16, 24, 16.5, '#ffe9b0', 'left', true);
  txt(s.objective, 16, 45, 13.5, '#9fc4bd');
  const low = s.timeLeft < 120;
  txt('TIDE CLOCK', 968, 22, 11.5, '#9fc4bd', 'center', true);
  txt(fmtTime(s.timeLeft), 968, 47, 25, low && Math.floor(t * 2) % 2 ? '#ff8a7a' : '#ffd98a', 'center', true);
  txt(`hints ${s.hintsUsed} · H hint · P pause · R restart · M ${s.muted ? 'unmute' : 'mute'}`, 1264, 24, 12.5, '#7a9a94', 'right');
  txt('LOCKS', 806, 18, 10.5, '#9fc4bd', 'center', true);
  const locks = [s.flags.drawerOpen, s.flags.safeOpen, s.mode === 'win'];
  locks.forEach((open, i) => { const x = 768 + i * 38;
    c.fillStyle = open ? '#5ad88a' : '#4a2a2a'; c.beginPath(); c.arc(x, 36, 11, 0, 7); c.fill();
    txt(open ? '✓' : String(i + 1), x, 41, 12, open ? '#0a2414' : '#e8b0a0', 'center', true); });
}
function drawMessage() {
  c.fillStyle = 'rgba(6,16,18,.88)'; c.beginPath(); c.roundRect(190, 588, 900, 38, 10); c.fill();
  c.strokeStyle = '#33555a'; c.lineWidth = 1.5; c.stroke();
  txt(s.message, 640, 612, 15.5, '#f0e6cc', 'center');
}
function drawHover() {
  if (!s.hover || s.view || s.mode !== 'play') return;
  const h = s.hover;
  c.strokeStyle = 'rgba(255,217,138,.95)'; c.lineWidth = 3; c.setLineDash([8, 6]);
  c.beginPath(); c.roundRect(h.x, h.y, h.w, h.h, 8); c.stroke(); c.setLineDash([]);
  c.font = '700 15px Georgia, serif';
  const w = c.measureText(h.label).width + 24, x = Math.min(Math.max(h.x + h.w / 2 - w / 2, 8), W - w - 8);
  const y = h.y > 150 ? h.y - 40 : h.y + h.h + 8;
  c.fillStyle = 'rgba(10,24,26,.94)'; c.beginPath(); c.roundRect(x, y, w, 32, 8); c.fill();
  c.strokeStyle = '#c9962e'; c.lineWidth = 1.5; c.stroke();
  txt(h.label, x + w / 2, y + 21, 15, '#ffe9b0', 'center', true);
}
function overlay(title, lines, col = '#ffe9b0') {
  c.fillStyle = 'rgba(4,10,14,.62)'; c.fillRect(0, 54, W, 578);
  c.fillStyle = 'rgba(10,26,30,.94)'; c.beginPath(); c.roundRect(290, 130, 700, 400, 18); c.fill();
  c.strokeStyle = '#c9962e'; c.lineWidth = 3; c.stroke();
  txt(title, 640, 205, 40, col, 'center', true);
  lines.forEach((l, i) => txt(l, 640, 262 + i * 36, 18.5, '#d8e4de', 'center'));
}
function draw(t) {
  c.save();
  if (s.shake > 0) c.translate((Math.random() - 0.5) * 8 * s.shake, (Math.random() - 0.5) * 6 * s.shake);
  drawRoom(c, s, t);
  drawHover();
  if (s.view) drawCloseup(c, s, t, s.hoverBtn);
  c.restore();
  drawHud(t); drawInventory(c, s);
  if (s.mode === 'play' && !s.view) drawMessage();
  if (s.mode === 'play' && s.view) drawMessage();
  if (s.mode === 'title') overlay('THE NIGHT ARCHIVIST’S', [
    'LAST SHIFT', '',
    'Locked in the flooded archive at 2 a.m., water rising under the door.',
    'Three locks. One room. Twelve minutes of tide.',
    'Click to search · Tab + Enter works too · 1–6 select items',
    'H hint (once stalled) · P pause · R restart · M mute', '',
    '▶  CLICK OR PRESS ENTER TO BEGIN',
  ]);
  if (s.mode === 'win') overlay('YOU ESCAPED AT DAWN', [
    'The stairwell is dry, the sky is gold, the archive keeps its secrets.',
    `Time to spare: ${fmtTime(s.timeLeft)}   ·   Hints used: ${s.hintsUsed}`,
    '★'.repeat(stars(s)) + '☆'.repeat(3 - stars(s)),
    'Three locks, each answered by another corner of the room.',
    '', 'Press R or click to play again',
  ], '#8affb0');
  if (s.mode === 'lose') overlay('THE TIDE TOOK THE ROOM', [
    'Water over the desk, ink blooming off the catalogue cards…',
    'The clues were all in plain sight. They still are.',
    `Locks opened: ${[s.flags.drawerOpen, s.flags.safeOpen].filter(Boolean).length} of 3`,
    '', 'Press R or click to try again',
  ], '#ff9a8a');
  if (s.paused) overlay('PAUSED', ['The tide waits for no one — except now.', '', 'Press P or click to resume']);
}

let last = performance.now(), tickAcc = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = s.shot ? 12.5 : now / 1000;
  if (s.mode === 'play' && !s.paused && !s.shot) {
    s.elapsed += dt; s.timeLeft -= dt;
    if (!s.flags.powered && s.charge > 0) s.charge = Math.max(0, s.charge - dt * 7);
    tickAcc += dt;
    if (tickAcc > 1) { tickAcc = 0; if (s.timeLeft < 60) sfx.tick();
      if (Math.random() < 0.14) { s.flash = 1; setTimeout(() => sfx.thunder(), 350); } }
    if (s.timeLeft <= 0) { s.timeLeft = 0; s.mode = 'lose'; s.view = null; objective(s); sfx.lose(); }
  }
  s.shake = Math.max(0, s.shake - dt * 2.4);
  s.flash = Math.max(0, s.flash - dt * 3.2);
  draw(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
