// Clickable places in the room. Tab / arrow keys cycle the same list, Enter uses it.
export const HOTSPOTS = [
  { id: 'window',    label: 'Arched window — rain',        x: 62,   y: 84,  w: 172, h: 312 },
  { id: 'books',     label: 'Bookshelf — call numbers',    x: 252,  y: 104, w: 196, h: 372 },
  { id: 'portrait',  label: 'Portrait of E. Marlow',       x: 462,  y: 92,  w: 96,  h: 168 },
  { id: 'clock',     label: 'Grandfather clock — stopped', x: 566,  y: 96,  w: 86,  h: 390 },
  { id: 'safe',      label: 'Wall safe — dial lock',       x: 694,  y: 104, w: 164, h: 140 },
  { id: 'catalogue', label: 'Card catalogue — red drawer', x: 664,  y: 256, w: 224, h: 216 },
  { id: 'magnifier', label: 'Magnifier on the desk — take it', x: 684, y: 434, w: 66, h: 58 },
  { id: 'drawer',    label: 'Desk drawer — combination',   x: 452,  y: 520, w: 196, h: 76 },
  { id: 'generator', label: 'Hand generator',              x: 902,  y: 412, w: 142, h: 100 },
  { id: 'marks',     label: 'Flood marks on the wall',     x: 1020, y: 342, w: 58,  h: 128 },
  { id: 'keypad',    label: 'Door keypad',                 x: 1024, y: 226, w: 50,  h: 112 },
  { id: 'door',      label: 'Locked exit door',            x: 1076, y: 104, w: 154, h: 402 },
];
// Smallest containing hotspot wins, so the magnifier on the desk beats the
// catalogue behind it and the keypad beats the door frame.
export const hotspotAt = (x, y) => HOTSPOTS
  .filter((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h)
  .sort((a, b) => a.w * a.h - b.w * b.h)[0] || null;
