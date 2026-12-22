// The Night Archivist's Last Shift — shared constants and the state factory.
// Author: Atlas build subagent (make.fun bounty, 2026-12-22). Original game, plain canvas 2D.
export const W = 1280, H = 720;
export const DRAWER_CODE = '1147';        // stopped clock hour 11 + keeper's year '47
export const DIAL_COMBO = [               // direction + number, from catalogue card + book spines
  { dir: 1, num: 12 }, { dir: -1, num: 34 }, { dir: 1, num: 7 },
];
export const KEYPAD_CODE = '3187';        // high water 3:18 + flood mark VII
export const TIME_LIMIT = 720;            // twelve minutes before the tide takes the room
export const STALL_SECONDS = 45;          // a hint is offered only once the player stalls

export const ITEMS = {
  magnifier: { name: 'Magnifier', hint: 'Use on the bookshelf spines.' },
  key:       { name: 'Brass key', hint: 'Fits a small catalogue drawer.' },
  tide:      { name: 'Torn tide table', hint: 'Click again to read it.' },
  card:      { name: 'Catalogue card', hint: 'Click again to read it.' },
  fuse:      { name: 'Ceramic fuse', hint: 'The generator by the door wants this.' },
  crank:     { name: 'Crank handle', hint: 'Fit it to the generator and turn.' },
};
export const ITEM_ORDER = ['magnifier', 'key', 'tide', 'card', 'fuse', 'crank'];

export function seededRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function makeState(seed = 1) {
  return {
    seed, rng: seededRng(seed), mode: 'title', paused: false, view: null,
    timeLeft: TIME_LIMIT, elapsed: 0, lastProgress: 0, hintsUsed: 0, failed: 0,
    inventory: [], selected: null, hover: null, focusIdx: -1,
    flags: { drawerOpen: false, catalogueOpen: false, safeOpen: false, fuseIn: false,
      crankIn: false, powered: false, sawClock: false, sawPortrait: false,
      sawCard: false, sawSpines: false, sawTide: false, sawMarks: false },
    drawerDigits: [0, 0, 0, 0], drawerFocus: 0,
    dial: { value: 0, step: 0, lastDir: 0, spin: 0 },
    keypadEntry: '', charge: 0, crankAnim: 0, shake: 0, flash: 0,
    message: 'Locked in. The water under the door is rising — find a way out.',
    objective: 'Search the reading room. Something here opens the way out.',
    shot: null, muted: false, startedAt: 0,
  };
}
export const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
