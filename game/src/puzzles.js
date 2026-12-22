// The three locks and how they answer each other:
//  1 desk drawer (clock 11 + keeper '47) -> brass key + torn tide table
//  2 red catalogue drawer (key) -> card R-L-R; magnifier on spines 12·34·7 -> wall safe dial
//     -> ceramic fuse + crank handle
//  3 generator (fuse + crank) powers the door keypad; code = high water 3:18 + flood mark VII
import { DRAWER_CODE, DIAL_COMBO, KEYPAD_CODE, ITEMS, STALL_SECONDS } from './config.js';
import { sfx } from './audio.js';

export function say(s, msg) { s.message = msg; }
function progress(s) { s.lastProgress = s.elapsed; }
export function give(s, id) { if (!s.inventory.includes(id)) s.inventory.push(id); }
function take(s, id) { s.inventory = s.inventory.filter((i) => i !== id); if (s.selected === id) s.selected = null; }

export function objective(s) {
  const f = s.flags;
  if (s.mode === 'win') { s.objective = 'Escaped — all three locks open, dawn on the stairwell.'; return s.objective; }
  if (s.mode === 'lose') { s.objective = 'The tide took the room. Press R to try again.'; return s.objective; }
  s.objective = !f.drawerOpen ? 'Lock 1 of 3 — the desk drawer. Its code is written somewhere in plain sight.'
    : !f.catalogueOpen ? 'Lock 2 of 3 — the brass key fits the red FLOOD drawer of the catalogue.'
    : !f.safeOpen ? 'Lock 2 of 3 — turn the wall-safe dial: card order, shelf numbers.'
    : !f.fuseIn ? 'Lock 3 of 3 — fit the fuse into the hand generator by the door.'
    : !f.powered ? 'Lock 3 of 3 — fit the crank and turn it until the keypad lights.'
    : 'Lock 3 of 3 — keypad live. The tide table and the flood marks know the code.';
  return s.objective;
}

const WRONG_USE = {
  magnifier: 'The magnifier shows nothing new there — try the tiny print on the bookshelf spines.',
  key: 'The brass key does not fit that. It is small, like a catalogue drawer key.',
  tide: 'You wave the tide table at it. Nothing. Read it instead (click it again).',
  card: 'The catalogue card is for reading, not for prying. Click it again to read.',
  fuse: 'The fuse belongs in the hand generator beside the door.',
  crank: 'The crank needs the generator’s square socket, by the door.',
};

export function interact(s, id) {
  const f = s.flags, sel = s.selected;
  if (s.mode !== 'play') return;
  const useOn = (item, target) => sel === item && id === target;
  // A selected tool used on the wrong lock answers specifically; examining the
  // room (clock, portrait, marks…) always works, whatever is in your hand.
  const USE_TARGETS = ['drawer', 'catalogue', 'books', 'safe', 'generator', 'keypad', 'door'];
  const rightPair = (sel === 'key' && id === 'catalogue') || (sel === 'magnifier' && id === 'books') ||
    (sel === 'fuse' && id === 'generator') || (sel === 'crank' && id === 'generator');
  if (sel && USE_TARGETS.includes(id) && !rightPair && sel !== 'tide' && sel !== 'card') {
    say(s, WRONG_USE[sel] + ' (Put away — click again to just look.)');
    s.selected = null; sfx.deny(); return;
  }
  switch (id) {
    case 'magnifier':
      if (!s.inventory.includes('magnifier')) { give(s, 'magnifier'); s.selected = 'magnifier'; progress(s); sfx.pickup();
        say(s, 'Taken: magnifier. Tiny print — like book-spine call numbers — will read clearly now.'); }
      else say(s, 'The desk holds papers, ink, and a typewriter still saying “the tide—”.');
      break;
    case 'window': say(s, 'Rain hammers the arch. The river is over the quay; the stairwell beyond the door is your only dry way up.'); sfx.thunder(); break;
    case 'portrait': f.sawPortrait = true; s.view = 'portrait'; sfx.click(); break;
    case 'clock': f.sawClock = true; s.view = 'clock'; sfx.click(); break;
    case 'books':
      s.view = 'books';
      if (s.inventory.includes('magnifier')) { if (!f.sawSpines) { f.sawSpines = true; progress(s); } }
      sfx.click(); break;
    case 'drawer': s.view = f.drawerOpen ? null : 'drawer';
      if (f.drawerOpen) say(s, 'The drawer is open and empty now — key and tide table are yours.');
      sfx.click(); break;
    case 'catalogue':
      if (!f.catalogueOpen && (sel === 'key' || s.inventory.includes('key'))) {
        if (sel !== 'key') { s.view = 'catalogue'; say(s, 'The red FLOOD drawer is locked. Select the brass key (2), then click it.'); break; }
        f.catalogueOpen = true; give(s, 'card'); s.selected = 'card'; progress(s); sfx.key(); setTimeout(() => sfx.drawer(), 120);
        say(s, 'The brass key turns. Inside the red drawer: one catalogue card, typed in red ink.');
        s.view = 'card'; f.sawCard = true;
      } else if (f.catalogueOpen) { s.view = 'card'; f.sawCard = true; }
      else { s.view = 'catalogue'; say(s, 'Twelve drawers. Eleven are labelled by letter; one, in red, says FLOOD — and it is locked.'); }
      break;
    case 'safe': s.view = 'dial'; sfx.click(); break;
    case 'marks': f.sawMarks = true; s.view = 'marks'; sfx.click(); break;
    case 'generator':
      if (useOn('fuse', 'generator') && !f.fuseIn) { f.fuseIn = true; take(s, 'fuse'); progress(s); sfx.clunk();
        say(s, 'The ceramic fuse seats with a clunk. Now the crank handle, and turn.'); s.view = 'generator'; }
      else if (useOn('crank', 'generator')) { fitCrank(s); s.view = 'generator'; }
      else { s.view = 'generator'; sfx.click(); }
      break;
    case 'keypad': case 'door':
      s.view = 'keypad';
      if (!f.powered) say(s, 'The keypad is dark. No power, no code — the generator beside it is the way.');
      sfx.click(); break;
  }
  objective(s);
}

export function examineItem(s, id) {
  if (id === 'tide') { s.flags.sawTide = true; s.view = 'tide'; }
  else if (id === 'card') { s.flags.sawCard = true; s.view = 'card'; }
  else say(s, `${ITEMS[id].name}: ${ITEMS[id].hint}`);
  sfx.click();
}

export function submitDrawer(s) {
  if (s.drawerDigits.join('') === DRAWER_CODE) {
    s.flags.drawerOpen = true; give(s, 'key'); give(s, 'tide'); progress(s); s.view = null;
    sfx.clunk(); setTimeout(() => sfx.drawer(), 150);
    say(s, '11:47 — hours before years. The drawer slides open: a brass key and a torn tide table.');
  } else {
    s.failed++; s.shake = 1; sfx.deny();
    say(s, s.flags.sawClock && s.flags.sawPortrait
      ? 'The wheels refuse. Hours first, then the keeper’s year — as the plaque puts it.'
      : 'Locked fast. The room itself must carry the code — clock, portrait, labels…');
  }
  objective(s);
}

export function dialTurn(s, delta) {
  s.dial.value = ((s.dial.value + delta) % 40 + 40) % 40;
  s.dial.lastDir = Math.sign(delta); s.dial.spin += delta; sfx.dialTick();
}
export function dialSet(s) {
  const want = DIAL_COMBO[s.dial.step];
  if (!want) return;
  if (s.dial.value === want.num && s.dial.lastDir === want.dir) {
    s.dial.step++; s.dial.lastDir = 0; progress(s); sfx.dialSet();
    if (s.dial.step >= DIAL_COMBO.length) {
      s.flags.safeOpen = true; give(s, 'fuse'); give(s, 'crank'); s.view = null; sfx.clunk();
      say(s, 'The safe sighs open: a ceramic fuse and a crank handle, wrapped in oilcloth.');
    } else say(s, `A tumbler falls (${s.dial.step} of 3). ${DIAL_COMBO[s.dial.step].dir > 0 ? 'Now turn clockwise' : 'Now turn counter-clockwise'} to the next shelf number.`);
  } else {
    s.failed++; s.shake = 1; s.dial.step = 0; sfx.deny();
    say(s, s.flags.sawCard && s.flags.sawSpines
      ? 'Wrong turn — the dial resets. Card order R–L–R, shelf numbers 12 · 34 · 7.'
      : 'The dial resets with a dull click. You need the order AND the numbers before this opens.');
  }
  objective(s);
}

export function fitCrank(s) {
  if (!s.flags.fuseIn) { say(s, 'Cranking without a fuse would spin a dead circuit. Fuse first.'); sfx.deny(); return; }
  if (!s.flags.crankIn) { s.flags.crankIn = true; take(s, 'crank'); progress(s); sfx.key();
    say(s, 'The crank fits the square socket. Click CRANK (or press C) again and again — charge decays!'); }
}
export function crankOnce(s) {
  if (!s.flags.crankIn) { fitCrank(s); return; }
  if (s.flags.powered) { say(s, 'The generator hums steadily. The keypad is live.'); return; }
  s.charge = Math.min(100, s.charge + 26); s.crankAnim += Math.PI / 2; sfx.crank();
  if (s.charge >= 100) { s.flags.powered = true; progress(s); sfx.power();
    say(s, 'Lights! The EXIT sign buzzes and the door keypad wakes. Now: the code.'); }
  else say(s, `Charge ${Math.round(s.charge)}% — keep cranking before it ebbs!`);
  objective(s);
}

export function keypadPress(s, key) {
  if (!s.flags.powered) { say(s, 'Dead keys. Power the generator first.'); sfx.deny(); return; }
  if (key === 'C') { s.keypadEntry = ''; sfx.beep(0); return; }
  if (key === 'E' || key === 'Enter') {
    if (s.keypadEntry === KEYPAD_CODE) {
      s.mode = 'win'; s.view = null; sfx.clunk(); setTimeout(() => sfx.win(), 250);
      say(s, '3:18 and mark VII. The bolt draws back on a stairwell full of dawn.'); objective(s);
    } else {
      s.failed++; s.shake = 1; s.keypadEntry = ''; sfx.deny();
      say(s, s.flags.sawTide && s.flags.sawMarks
        ? 'Refused. Keeper’s rule: hour of high water, its minutes, then the mark the flood has reached.'
        : 'Refused. Brute force will drown you — the tide table and the wall marks hold this code.');
    }
    return;
  }
  if (/^[0-9]$/.test(key) && s.keypadEntry.length < 4) { s.keypadEntry += key; sfx.beep(Number(key)); }
}

const HINTS = [
  'Hint: the clock stopped at 11:47 and the plaque gives the keeper’s years 1847–1912. “Hours before years”: 1147.',
  'Hint: select the brass key, click the red FLOOD drawer. Then read the card; use the magnifier on the bookshelf.',
  'Hint: dial — clockwise to 12, counter-clockwise to 34, clockwise to 7. Press SET at each number.',
  'Hint: fuse into the generator, crank fitted, then crank fast until the charge bar fills.',
  'Hint: high water 3:18, flood at mark VII — the keypad code is 3187.',
];
export function hint(s) {
  const stalled = s.elapsed - s.lastProgress >= STALL_SECONDS || s.failed >= 3;
  if (!stalled) { say(s, `No hint yet — keep looking. (H unlocks after a ${STALL_SECONDS}-second stall or 3 failed attempts; ${Math.max(0, Math.ceil(STALL_SECONDS - (s.elapsed - s.lastProgress)))}s to go.)`); sfx.click(); return; }
  const f = s.flags;
  const i = !f.drawerOpen ? 0 : !f.catalogueOpen ? 1 : !f.safeOpen ? (f.sawCard && f.sawSpines ? 2 : 1)
    : !f.powered ? 3 : 4;
  s.hintsUsed++; s.lastProgress = s.elapsed; s.failed = 0;
  say(s, HINTS[i]); sfx.beep(4);
}
export function stars(s) {
  if (s.mode !== 'win') return 0;
  return s.hintsUsed === 0 && s.timeLeft > 300 ? 3 : s.hintsUsed <= 2 ? 2 : 1;
}
