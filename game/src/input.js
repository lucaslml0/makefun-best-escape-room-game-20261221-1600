// Mouse and keyboard, full alternatives: click hotspots / drag the dial / click keypad,
// or Tab+Enter, digits, 1–6 inventory, H hint, P pause, R restart, M mute, C crank.
import { HOTSPOTS, hotspotAt } from './hotspots.js';
import { buttonsFor } from './closeups.js';
import { inventoryHit } from './inventory.js';
import { ITEM_ORDER, ITEMS } from './config.js';
import { interact, examineItem, submitDrawer, dialTurn, dialSet, keypadPress, crankOnce, fitCrank, hint, say } from './puzzles.js';
import { audioInit, setMuted, sfx } from './audio.js';

export function attachInput(canvas, s, api) {
  let dragDial = null;
  const pos = (e) => { const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height }; };
  const buttonAt = (x, y) => buttonsFor(s).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);

  function pressButton(id) {
    if (id === 'close') { s.view = null; sfx.click(); }
    else if (id.startsWith('dw-up-')) { const i = +id.slice(6); s.drawerFocus = i; s.drawerDigits[i] = (s.drawerDigits[i] + 1) % 10; sfx.dialTick(); }
    else if (id.startsWith('dw-dn-')) { const i = +id.slice(6); s.drawerFocus = i; s.drawerDigits[i] = (s.drawerDigits[i] + 9) % 10; sfx.dialTick(); }
    else if (id === 'dw-open') submitDrawer(s);
    else if (id === 'dial-cw') dialTurn(s, 1);
    else if (id === 'dial-ccw') dialTurn(s, -1);
    else if (id === 'dial-set') dialSet(s);
    else if (id.startsWith('kp-')) keypadPress(s, id.slice(3));
    else if (id === 'gen-fuse') { s.selected = 'fuse'; interact(s, 'generator'); }
    else if (id === 'gen-fit') { s.selected = 'crank'; fitCrank(s); }
    else if (id === 'gen-crank') crankOnce(s);
    else if (id === 'gen-door') { s.view = 'keypad'; }
    else if (id === 'cat-key') { s.selected = 'key'; interact(s, 'catalogue'); }
    else if (id === 'books-mag') { s.selected = 'magnifier'; interact(s, 'books'); }
  }
  api.pressButton = pressButton;

  canvas.addEventListener('pointermove', (e) => {
    const { x, y } = pos(e);
    if (dragDial && s.view === 'dial') {
      const ang = Math.atan2(y - 322, x - 545);
      let d = ang - dragDial.ang;
      if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
      dragDial.acc += d; dragDial.ang = ang;
      const step = Math.PI * 2 / 40;
      while (dragDial.acc >= step) { dialTurn(s, 1); dragDial.acc -= step; }
      while (dragDial.acc <= -step) { dialTurn(s, -1); dragDial.acc += step; }
      return;
    }
    s.hoverBtn = s.view ? (buttonAt(x, y)?.id || null) : null;
    s.hover = !s.view && s.mode === 'play' ? hotspotAt(x, y) : null;
    canvas.style.cursor = (s.hover || s.hoverBtn) ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerdown', (e) => {
    audioInit();
    const { x, y } = pos(e);
    if (s.mode === 'title') { api.start(); return; }
    if (s.mode === 'win' || s.mode === 'lose') { api.restart(); return; }
    if (s.paused) { s.paused = false; return; }
    if (s.view === 'dial' && Math.hypot(x - 545, y - 322) < 175 && !buttonAt(x, y)) {
      dragDial = { ang: Math.atan2(y - 322, x - 545), acc: 0 }; return;
    }
    const item = inventoryHit(s, x, y);
    if (item && s.inventory.includes(item)) {
      if (s.selected === item) examineItem(s, item);
      else { s.selected = item; sfx.click(); say(s, `Selected: ${ITEMS[item].name}. Click a thing in the room to use it, or click it again to examine.`); }
      return;
    }
    if (s.view) { const b = buttonAt(x, y); if (b) pressButton(b.id); return; }
    const h = hotspotAt(x, y);
    if (h) { s.focusIdx = HOTSPOTS.indexOf(h); interact(s, h.id); }
  });
  window.addEventListener('pointerup', () => { dragDial = null; });

  window.addEventListener('keydown', (e) => {
    audioInit();
    const k = e.key;
    if (k === 'Tab') { e.preventDefault();
      s.focusIdx = (s.focusIdx + (e.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length;
      s.hover = HOTSPOTS[s.focusIdx]; say(s, `▸ ${s.hover.label} — Enter to use.`); return; }
    if (s.mode === 'title' && (k === 'Enter' || k === ' ')) { api.start(); return; }
    if ((s.mode === 'win' || s.mode === 'lose') && (k === 'r' || k === 'R' || k === 'Enter')) { api.restart(); return; }
    if (k === 'm' || k === 'M') { s.muted = !s.muted; setMuted(s.muted); say(s, s.muted ? 'Sound off.' : 'Sound on.'); return; }
    if (k === 'p' || k === 'P') { if (s.mode === 'play') s.paused = !s.paused; return; }
    if (s.paused) return;
    if (k === 'r' || k === 'R') { api.restart(); return; }
    if (k === 'h' || k === 'H') { hint(s); return; }
    if (k === 'Escape') { if (s.view) s.view = null; else s.selected = null; return; }
    if (/^[1-6]$/.test(k) && !s.view) { const id = ITEM_ORDER[+k - 1];
      if (s.inventory.includes(id)) {
        if (s.selected === id && (id === 'tide' || id === 'card')) examineItem(s, id);
        else { s.selected = s.selected === id ? null : id; sfx.click();
          if (s.selected) say(s, `Selected: ${ITEMS[id].name}. Enter/click a target to use it.`); }
      } return; }
    if (s.view === 'drawer') {
      if (/^[0-9]$/.test(k)) { s.drawerDigits[s.drawerFocus] = +k; s.drawerFocus = Math.min(3, s.drawerFocus + 1); sfx.dialTick(); }
      else if (k === 'ArrowRight') s.drawerFocus = Math.min(3, s.drawerFocus + 1);
      else if (k === 'ArrowLeft') s.drawerFocus = Math.max(0, s.drawerFocus - 1);
      else if (k === 'ArrowUp') { s.drawerDigits[s.drawerFocus] = (s.drawerDigits[s.drawerFocus] + 1) % 10; sfx.dialTick(); }
      else if (k === 'ArrowDown') { s.drawerDigits[s.drawerFocus] = (s.drawerDigits[s.drawerFocus] + 9) % 10; sfx.dialTick(); }
      else if (k === 'Enter') submitDrawer(s);
      return;
    }
    if (s.view === 'dial') {
      if (k === 'ArrowRight') dialTurn(s, 1);
      else if (k === 'ArrowLeft') dialTurn(s, -1);
      else if (k === 'Enter' || k === ' ') dialSet(s);
      return;
    }
    if (s.view === 'keypad') {
      if (/^[0-9]$/.test(k)) keypadPress(s, k);
      else if (k === 'Enter') keypadPress(s, 'E');
      else if (k === 'Backspace' || k === 'c' || k === 'C') keypadPress(s, 'C');
      return;
    }
    if (s.view === 'generator' && (k === 'c' || k === 'C' || k === 'Enter')) { crankOnce(s); return; }
    if (s.view) { if (k === 'Enter') s.view = null; return; }
    if ((k === 'ArrowRight' || k === 'ArrowDown') && s.mode === 'play') {
      s.focusIdx = (s.focusIdx + 1) % HOTSPOTS.length; s.hover = HOTSPOTS[s.focusIdx]; return; }
    if ((k === 'ArrowLeft' || k === 'ArrowUp') && s.mode === 'play') {
      s.focusIdx = (s.focusIdx + HOTSPOTS.length - 1) % HOTSPOTS.length; s.hover = HOTSPOTS[s.focusIdx]; return; }
    if (k === 'Enter' && s.focusIdx >= 0) interact(s, HOTSPOTS[s.focusIdx].id);
    if ((k === 'e' || k === 'E') && s.selected) examineItem(s, s.selected);
  });
}
