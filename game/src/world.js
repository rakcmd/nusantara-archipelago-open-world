// Nusantara Archipelago — world data: three islands, landmarks, NPCs and quests.
// Everything is deterministic: a seeded RNG places decoration, never Math.random.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export const WORLD = { w: 2400, h: 1400 };
export const ISLANDS = [
  { id: 'pasar', name: 'Pasar Malam Island', x: 560, y: 520, rx: 430, ry: 330, sand: '#e8cf9a', grass: '#3f9e5f', dark: '#2c7a47' },
  { id: 'pelabuhan', name: 'Pelabuhan Rempah', x: 1780, y: 420, rx: 470, ry: 320, sand: '#ecd3a0', grass: '#4aa86b', dark: '#337d4e' },
  { id: 'sawah', name: 'Desa Sawah', x: 1250, y: 1080, rx: 560, ry: 290, sand: '#e2c98f', grass: '#63b84f', dark: '#478f38' },
];
export const BRIDGES = [
  { x1: 940, y1: 620, x2: 1180, y2: 920, name: 'Jembatan Bambu' },
  { x1: 1600, y1: 660, x2: 1420, y2: 900, name: 'Jembatan Rempah' },
];
export const LANDMARKS = [
  { name: 'Ferris Wheel', x: 430, y: 330, icon: '🎡' },
  { name: 'Night Market', x: 620, y: 560, icon: '🏮' },
  { name: 'Spice Warehouse', x: 1720, y: 380, icon: '🌶️' },
  { name: 'Harbor Lighthouse', x: 2050, y: 300, icon: '🗼' },
  { name: 'Rice Terraces', x: 1180, y: 1080, icon: '🌾' },
  { name: 'Village Hall', x: 1420, y: 1010, icon: '🏠' },
  { name: 'Boat Dock', x: 980, y: 700, icon: '⛵' },
  { name: 'Festival Ground', x: 700, y: 760, icon: '🎆' },
];
export const NPCS = [
  { name: 'Bu Sari', role: 'Spice Seller', x: 600, y: 540, color: '#e94f7a', item: 'Chili Sack', to: 'Pak Haji', reward: 40, line: 'Please take this chili sack to Pak Haji at the harbor!' },
  { name: 'Pak Haji', role: 'Harbor Master', x: 1780, y: 470, color: '#3a6ea5', item: 'Ship Manifest', to: 'Bu Sari', reward: 45, line: 'The manifest must reach Bu Sari before the tide turns.' },
  { name: 'Dewi', role: 'Lantern Maker', x: 520, y: 640, color: '#f2a541', item: 'Paper Lanterns', to: 'Raka', reward: 30, line: 'These lanterns are for the festival. Raka is waiting!' },
  { name: 'Raka', role: 'Festival Host', x: 720, y: 740, color: '#7b5ea7', item: 'Firework Crate', to: 'Dewi', reward: 35, line: 'Careful with the fireworks — Dewi will light them tonight.' },
  { name: 'Mbah Wiryo', role: 'Rice Farmer', x: 1150, y: 1060, color: '#5b8c5a', item: 'Rice Basket', to: 'Bu Sari', reward: 38, line: 'Fresh rice for the night market, straight from the terrace.' },
  { name: 'Sinta', role: 'Fisher', x: 1000, y: 680, color: '#2a9d8f', item: 'Fresh Fish', to: 'Mbah Wiryo', reward: 32, line: 'This morning catch goes to Mbah Wiryo in the village.' },
  { name: 'Bambang', role: 'Boat Builder', x: 1900, y: 560, color: '#bc6c25', item: 'Teak Planks', to: 'Sinta', reward: 36, line: 'Teak planks for Sinta new boat. Mind the bridge!' },
  { name: 'Ayu', role: 'Batik Artist', x: 680, y: 430, color: '#d1495b', item: 'Batik Cloth', to: 'Pak Haji', reward: 28, line: 'My batik sells best at the spice harbor.' },
  { name: 'Joko', role: 'Coffee Roaster', x: 1620, y: 330, color: '#6f4e37', item: 'Coffee Beans', to: 'Laras', reward: 34, line: 'Robusta beans for the village hall coffee stall.' },
  { name: 'Laras', role: 'Teacher', x: 1400, y: 1000, color: '#4361ee', item: 'Story Books', to: 'Raka', reward: 26, line: 'Books for the children at the festival ground.' },
  { name: 'Eko', role: 'Ferris Operator', x: 460, y: 380, color: '#ef476f', item: 'Ticket Roll', to: 'Dewi', reward: 24, line: 'Spare tickets, in case the wheel queue grows tonight.' },
  { name: 'Putri', role: 'Herb Gatherer', x: 1320, y: 1180, color: '#80b918', item: 'Herb Bundle', to: 'Pak Haji', reward: 30, line: 'Herbs for the harbor healer, picked at dawn.' },
];
export function onIsland(x, y) {
  return ISLANDS.some(i => ((x - i.x) / i.rx) ** 2 + ((y - i.y) / i.ry) ** 2 <= 1);
}
export function onBridge(x, y) {
  return BRIDGES.some(b => {
    const dx = b.x2 - b.x1, dy = b.y2 - b.y1, L2 = dx * dx + dy * dy;
    let t = ((x - b.x1) * dx + (y - b.y1) * dy) / L2; t = Math.max(0, Math.min(1, t));
    return Math.hypot(x - (b.x1 + dx * t), y - (b.y1 + dy * t)) < 34;
  });
}
export function decorate(seed) {
  const r = rng(seed), out = [];
  for (const isl of ISLANDS) for (let k = 0; k < 90; k++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.92;
    out.push({ x: isl.x + Math.cos(a) * isl.rx * d, y: isl.y + Math.sin(a) * isl.ry * d, s: 0.7 + r() * 0.9, kind: r() < 0.72 ? 'tree' : 'flower', hue: Math.floor(r() * 360) });
  }
  for (let k = 0; k < 46; k++) out.push({ x: 120 + r() * 2160, y: 110 + r() * 1180, s: 0.6 + r(), kind: 'wave', hue: 200 });
  return out;
}
export const UPGRADES = [
  { name: 'Swift Sandals', cost: 60, desc: '+25% walk speed' },
  { name: 'Sail Upgrade', cost: 120, desc: '+40% boat speed' },
  { name: 'Big Backpack', cost: 90, desc: 'Carry 2 quest items' },
];
