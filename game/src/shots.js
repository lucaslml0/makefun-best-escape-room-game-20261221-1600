// Deterministic staged scenes for screenshots: ?shot=room|dial|keypad|escape&seed=1
// Real game states, frozen timer — the same code paths a player reaches.
import { objective } from './puzzles.js';
import { HOTSPOTS } from './hotspots.js';
export function applyShot(s, name) {
  s.shot = name; s.mode = 'play'; s.paused = false;
  const f = s.flags;
  if (name === 'room') {
    s.inventory = ['magnifier', 'key', 'tide', 'card']; s.selected = 'key';
    f.drawerOpen = true; f.catalogueOpen = true; f.sawClock = f.sawPortrait = f.sawCard = f.sawSpines = true;
    s.drawerDigits = [1, 1, 4, 7];
    s.timeLeft = 587; s.elapsed = 133; s.hover = HOTSPOTS.find((h) => h.id === 'safe'); s.focusIdx = 4;
    s.message = 'Drawer and red catalogue drawer open — now the wall-safe dial: R–L–R to 12 · 34 · 7.';
  } else if (name === 'dial') {
    s.inventory = ['magnifier', 'key', 'tide', 'card']; s.selected = 'card';
    f.drawerOpen = true; f.catalogueOpen = true; f.sawClock = f.sawPortrait = f.sawCard = f.sawSpines = true;
    s.dial = { value: 34, step: 1, lastDir: -1, spin: -22 };
    s.timeLeft = 512; s.elapsed = 208; s.view = 'dial';
    s.message = 'A tumbler falls (1 of 3). Now turn counter-clockwise to the next shelf number.';
  } else if (name === 'keypad') {
    s.inventory = ['magnifier', 'key', 'tide', 'card']; s.selected = 'tide';
    Object.assign(f, { drawerOpen: true, catalogueOpen: true, safeOpen: true, fuseIn: true,
      crankIn: true, powered: true, sawClock: true, sawPortrait: true, sawCard: true,
      sawSpines: true, sawTide: true, sawMarks: true });
    s.charge = 100; s.keypadEntry = '318'; s.timeLeft = 431; s.elapsed = 289; s.view = 'keypad';
    s.message = 'Lights! The keypad wakes. High water 3:18, flood at mark VII…';
  } else if (name === 'escape') {
    s.inventory = ['magnifier', 'key', 'tide', 'card'];
    Object.assign(f, { drawerOpen: true, catalogueOpen: true, safeOpen: true, fuseIn: true,
      crankIn: true, powered: true, sawTide: true, sawMarks: true });
    s.charge = 100; s.timeLeft = 342; s.elapsed = 378; s.hintsUsed = 1; s.mode = 'win';
    s.message = '3:18 and mark VII. The bolt draws back on a stairwell full of dawn.';
  }
  objective(s);
  return s;
}
