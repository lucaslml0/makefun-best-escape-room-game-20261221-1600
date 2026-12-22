// Inventory bar: six slots along the bottom, hand-drawn icons, select-then-use.
import { ITEMS, ITEM_ORDER, W } from './config.js';
export const INV_Y = 640, SLOT = 76, INV_X = (W - SLOT * 6 - 20) / 2;
export const slotRect = (i) => ({ x: INV_X + i * (SLOT + 4), y: INV_Y, w: SLOT, h: 68 });
export function inventoryHit(s, x, y) {
  for (let i = 0; i < 6; i++) { const r = slotRect(i); if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return ITEM_ORDER[i]; }
  return null;
}
export function drawIcon(c, id, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 3; c.lineCap = 'round';
  if (id === 'magnifier') {
    c.strokeStyle = '#c9d8e8'; c.beginPath(); c.arc(-4, -6, 13, 0, 7); c.stroke();
    c.fillStyle = 'rgba(160,200,235,.25)'; c.beginPath(); c.arc(-4, -6, 12, 0, 7); c.fill();
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 6; c.beginPath(); c.moveTo(6, 4); c.lineTo(17, 17); c.stroke();
  } else if (id === 'key') {
    c.strokeStyle = '#e8b84b'; c.lineWidth = 5; c.beginPath(); c.arc(-11, 0, 9, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-2, 0); c.lineTo(19, 0); c.moveTo(13, 0); c.lineTo(13, 8); c.moveTo(19, 0); c.lineTo(19, 10); c.stroke();
  } else if (id === 'tide' || id === 'card') {
    c.fillStyle = id === 'tide' ? '#e8dcc0' : '#dfe6ea'; c.strokeStyle = '#7a6a4a'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-14, -17); c.lineTo(9, -17); c.lineTo(15, -9); c.lineTo(15, 17); c.lineTo(-14, 17); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = id === 'tide' ? '#2b6a8a' : '#a33'; c.lineWidth = 2;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-9, -8 + i * 7); c.lineTo(10 - (i % 2) * 5, -8 + i * 7); c.stroke(); }
    if (id === 'tide') { c.strokeStyle = '#2b6a8a'; c.beginPath(); c.moveTo(-11, 13); c.quadraticCurveTo(-4, 8, 2, 13); c.quadraticCurveTo(8, 18, 13, 12); c.stroke(); }
  } else if (id === 'fuse') {
    c.fillStyle = '#e8e2d4'; c.fillRect(-7, -15, 14, 30); c.strokeStyle = '#999'; c.lineWidth = 2; c.strokeRect(-7, -15, 14, 30);
    c.fillStyle = '#b87333'; c.fillRect(-7, -19, 14, 5); c.fillRect(-7, 14, 14, 5);
    c.strokeStyle = '#c33'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 12); c.stroke();
  } else if (id === 'crank') {
    c.strokeStyle = '#9aa4ae'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-16, 12); c.lineTo(-16, -8); c.lineTo(8, -8); c.stroke();
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 8; c.beginPath(); c.moveTo(8, -8); c.lineTo(8, 10); c.stroke();
    c.fillStyle = '#6a747e'; c.beginPath(); c.arc(-16, 14, 6, 0, 7); c.fill();
  }
  c.restore();
}
export function drawInventory(c, s) {
  c.fillStyle = 'rgba(8,18,20,.92)'; c.fillRect(0, 632, W, 88);
  c.fillStyle = '#2e4a4a'; c.fillRect(0, 632, W, 2);
  c.font = '600 13px Georgia, serif'; c.fillStyle = '#9fc4bd'; c.textAlign = 'left';
  c.fillText('INVENTORY — what you have found  (1–6 select · click a thing in the room to use it · click item again to examine)', 18, 652);
  ITEM_ORDER.forEach((id, i) => {
    const r = slotRect(i), has = s.inventory.includes(id), sel = s.selected === id;
    c.fillStyle = sel ? '#3d2f16' : '#14282b'; c.strokeStyle = sel ? '#e8b84b' : '#33555a'; c.lineWidth = sel ? 3 : 1.5;
    c.beginPath(); c.roundRect(r.x, r.y + 14, r.w, 54, 8); c.fill(); c.stroke();
    c.fillStyle = '#5f7f7a'; c.font = '11px Georgia, serif'; c.textAlign = 'left'; c.fillText(String(i + 1), r.x + 5, r.y + 27);
    if (has) { drawIcon(c, id, r.x + r.w / 2, r.y + 38, 0.92);
      c.fillStyle = sel ? '#ffd98a' : '#cfe3de'; c.font = '600 10.5px Georgia, serif'; c.textAlign = 'center';
      c.fillText(ITEMS[id].name, r.x + r.w / 2, r.y + 64); }
  });
  c.textAlign = 'left';
}
