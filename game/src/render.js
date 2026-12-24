// Canvas renderer: sea, islands, bridges, market stalls, NPCs, player, weather,
// fireworks, minimap and HUD panels. Pure drawing from game state — no clock reads.
import { WORLD, ISLANDS, BRIDGES, LANDMARKS, UPGRADES } from './world.js';

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function label(c, text, x, y, size, color, align = 'center') {
  c.font = `bold ${size}px system-ui, sans-serif`; c.textAlign = align;
  c.lineWidth = 4; c.strokeStyle = 'rgba(10,25,40,.75)'; c.strokeText(text, x, y);
  c.fillStyle = color; c.fillText(text, x, y);
}
export function drawWorld(c, g, cam, view) {
  const { w, h } = view, t = g.time;
  const sea = c.createLinearGradient(0, 0, 0, h);
  const dusk = g.phase === 'sunset', night = g.phase === 'night';
  sea.addColorStop(0, dusk ? '#7a4a8c' : night ? '#0d2b4d' : '#1b7fae');
  sea.addColorStop(1, dusk ? '#c96f4a' : night ? '#123a63' : '#27a3c7');
  c.fillStyle = sea; c.fillRect(0, 0, w, h);
  c.save(); c.translate(w / 2, h / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y);
  for (const d of g.decor) if (d.kind === 'wave' && !g.onLand(d.x, d.y)) {
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3 / cam.z + 1;
    c.beginPath(); c.arc(d.x + Math.sin(t * 1.4 + d.y) * 6, d.y, 16 * d.s, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }
  for (const isl of ISLANDS) {
    c.fillStyle = isl.sand; c.beginPath(); c.ellipse(isl.x, isl.y + 14, isl.rx, isl.ry, 0, 0, 7); c.fill();
    c.fillStyle = isl.grass; c.beginPath(); c.ellipse(isl.x, isl.y, isl.rx * 0.94, isl.ry * 0.92, 0, 0, 7); c.fill();
    c.fillStyle = isl.dark; c.beginPath(); c.ellipse(isl.x - isl.rx * 0.25, isl.y - isl.ry * 0.2, isl.rx * 0.45, isl.ry * 0.4, 0, 0, 7); c.globalAlpha = 0.35; c.fill(); c.globalAlpha = 1;
  }
  // rice terraces
  for (let i = 0; i < 5; i++) {
    c.strokeStyle = i % 2 ? '#8fd14f' : '#c9e265'; c.lineWidth = 13;
    c.beginPath(); c.ellipse(1180, 1080, 90 + i * 42, 52 + i * 26, 0, 0, 7); c.stroke();
  }
  // bridges
  for (const b of BRIDGES) {
    c.strokeStyle = '#8a5a33'; c.lineWidth = 46; c.lineCap = 'round';
    c.beginPath(); c.moveTo(b.x1, b.y1); c.lineTo(b.x2, b.y2); c.stroke();
    c.strokeStyle = '#b07a45'; c.lineWidth = 34;
    c.beginPath(); c.moveTo(b.x1, b.y1); c.lineTo(b.x2, b.y2); c.stroke();
    label(c, b.name, (b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2 - 34, 24, '#ffe9c4');
  }
  for (const d of g.decor) {
    if (d.kind === 'tree') {
      c.fillStyle = '#6b4423'; c.fillRect(d.x - 4 * d.s, d.y, 8 * d.s, 18 * d.s);
      c.fillStyle = '#1e7a46'; c.beginPath(); c.arc(d.x, d.y - 14 * d.s, 24 * d.s, 0, 7); c.fill();
      c.fillStyle = '#2fa35c'; c.beginPath(); c.arc(d.x - 10 * d.s, d.y - 24 * d.s, 15 * d.s, 0, 7); c.fill();
    } else if (d.kind === 'flower') {
      c.fillStyle = `hsl(${d.hue} 85% 68%)`; c.beginPath(); c.arc(d.x, d.y, 5 * d.s, 0, 7); c.fill();
    }
  }
  // market stalls with striped roofs + string lights
  const stalls = [[560, 500], [660, 520], [580, 620], [700, 620], [470, 560], [1680, 430], [1820, 380], [1760, 540], [1360, 1060], [1240, 980]];
  stalls.forEach(([x, y], i) => {
    c.fillStyle = '#7a4a28'; c.fillRect(x - 42, y, 84, 52);
    for (let s = 0; s < 6; s++) { c.fillStyle = s % 2 ? '#fff3d6' : ['#e94f7a', '#f2a541', '#2a9d8f'][i % 3]; c.beginPath(); c.moveTo(x - 52 + s * 18, y + 4); c.lineTo(x - 34 + s * 18, y + 4); c.lineTo(x - 26 + s * 18, y - 34); c.lineTo(x - 44 + s * 18, y - 34); c.fill(); }
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(x - 30, y + 22, 7, 0, 7); c.arc(x, y + 26, 7, 0, 7); c.arc(x + 30, y + 22, 7, 0, 7); c.fill();
  });
  // ferris wheel
  const fx = 430, fy = 330;
  c.strokeStyle = '#ffe9c4'; c.lineWidth = 7; c.beginPath(); c.arc(fx, fy - 90, 92, 0, 7); c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = t * 0.25 + i * Math.PI / 4, gx = fx + Math.cos(a) * 92, gy = fy - 90 + Math.sin(a) * 92;
    c.strokeStyle = 'rgba(255,233,196,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(fx, fy - 90); c.lineTo(gx, gy); c.stroke();
    c.fillStyle = ['#ef476f', '#ffd166', '#06d6a0', '#4cc9f0'][i % 4]; rr(c, gx - 15, gy - 6, 30, 24, 7); c.fill();
  }
  c.strokeStyle = '#ffe9c4'; c.lineWidth = 8; c.beginPath(); c.moveTo(fx, fy - 90); c.lineTo(fx - 55, fy + 30); c.moveTo(fx, fy - 90); c.lineTo(fx + 55, fy + 30); c.stroke();
  // lighthouse
  c.fillStyle = '#f8f9fa'; c.fillRect(2032, 190, 38, 120);
  c.fillStyle = '#e63946'; c.fillRect(2032, 215, 38, 24); c.fillRect(2032, 265, 38, 24);
  c.fillStyle = '#ffd166'; c.beginPath(); c.arc(2051, 178, 17, 0, 7); c.fill();
  if (night || dusk) { c.fillStyle = 'rgba(255,209,102,.28)'; c.beginPath(); c.moveTo(2051, 178); c.lineTo(1850, 120); c.lineTo(1850, 250); c.fill(); }
  // houses
  [[1450, 960], [1520, 1040], [1340, 1140], [1960, 470], [1580, 470]].forEach(([x, y]) => {
    c.fillStyle = '#fff1d6'; c.fillRect(x - 44, y - 10, 88, 62);
    c.fillStyle = '#b5462f'; c.beginPath(); c.moveTo(x - 58, y - 8); c.lineTo(x, y - 58); c.lineTo(x + 58, y - 8); c.fill();
    c.fillStyle = '#6b4423'; c.fillRect(x - 13, y + 14, 26, 38);
    c.fillStyle = '#ffd166'; c.fillRect(x - 34, y + 8, 18, 18); c.fillRect(x + 17, y + 8, 18, 18);
  });
  // quest route
  if (g.quest) {
    const q = g.questTarget();
    c.strokeStyle = '#ffd166'; c.lineWidth = 6; c.setLineDash([18, 14]); c.lineDashOffset = -t * 60;
    c.beginPath(); c.moveTo(g.player.x, g.player.y); c.quadraticCurveTo((g.player.x + q.x) / 2, Math.min(g.player.y, q.y) - 130, q.x, q.y); c.stroke(); c.setLineDash([]);
    const bob = Math.sin(t * 4) * 8;
    label(c, '▼', q.x, q.y - 74 + bob, 40, '#ffd166');
    label(c, q.name, q.x, q.y - 104 + bob, 26, '#ffffff');
  }
  // NPCs
  for (const n of g.npcs) {
    const bob = Math.sin(t * 2.4 + n.x) * 2;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(n.x, n.y + 26, 20, 7, 0, 0, 7); c.fill();
    c.fillStyle = n.color; rr(c, n.x - 16, n.y - 6 + bob, 32, 34, 12); c.fill();
    c.fillStyle = '#f2c49b'; c.beginPath(); c.arc(n.x, n.y - 20 + bob, 15, 0, 7); c.fill();
    c.fillStyle = '#3a2a1c'; c.beginPath(); c.arc(n.x, n.y - 27 + bob, 15, Math.PI, 7); c.fill();
    if (!g.quest && !n.done) label(c, '!', n.x, n.y - 52 + bob, 30, '#ffd166');
    label(c, n.name, n.x, n.y + 48, 21, '#ffffff');
  }
  // boat + player
  const p = g.player;
  if (p.boat) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.angle);
    c.fillStyle = '#8a5a33'; c.beginPath(); c.moveTo(52, 0); c.lineTo(20, 24); c.lineTo(-42, 20); c.lineTo(-42, -20); c.lineTo(20, -24); c.fill();
    c.fillStyle = '#fff7e0'; c.beginPath(); c.moveTo(4, 0); c.lineTo(-6, -66); c.lineTo(34, -4); c.fill();
    c.restore();
  }
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(p.x, p.y + 27, 21, 7, 0, 0, 7); c.fill();
  c.fillStyle = '#e63946'; rr(c, p.x - 17, p.y - 8, 34, 38, 12); c.fill();
  c.fillStyle = '#f2c49b'; c.beginPath(); c.arc(p.x, p.y - 24, 16, 0, 7); c.fill();
  c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(p.x, p.y - 34, 24, 8, 0, 0, 7); c.fill();
  label(c, 'YOU', p.x, p.y + 52, 20, '#ffd166');
  for (const lm of LANDMARKS) label(c, `${lm.icon} ${lm.name}`, lm.x, lm.y - 118, 23, '#ffffff');
  for (const isl of ISLANDS) label(c, isl.name.toUpperCase(), isl.x, isl.y - isl.ry - 26, 34, '#ffffff');
  c.restore();
  if (night) { c.fillStyle = 'rgba(8,18,48,.34)'; c.fillRect(0, 0, w, h); }
  if (dusk) { c.fillStyle = 'rgba(255,120,60,.14)'; c.fillRect(0, 0, w, h); }
  if (g.rain) {
    c.strokeStyle = 'rgba(190,225,255,.55)'; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < 130; i++) { const x = (i * 197 + t * 620) % w, y = (i * 149 + t * 880) % h; c.moveTo(x, y); c.lineTo(x - 7, y + 24); }
    c.stroke();
  }
  for (const f of g.fireworks) {
    c.strokeStyle = f.color; c.lineWidth = 3;
    for (const s of f.sparks) {
      const x = f.x + s.vx * f.age, y = f.y + s.vy * f.age + 90 * f.age * f.age;
      c.globalAlpha = Math.max(0, 1 - f.age / 1.6);
      c.beginPath(); c.moveTo(x - s.vx * 0.09, y - s.vy * 0.09); c.lineTo(x, y); c.stroke();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill();
    }
    c.globalAlpha = 0.9; c.fillStyle = f.color;
    c.beginPath(); c.arc(f.x, f.y + 90 * f.age * f.age, 7, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
export function drawHud(c, g, view) {
  const { w } = view;
  c.fillStyle = 'rgba(9,28,45,.82)'; rr(c, 18, 16, 560, 92, 16); c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3; rr(c, 18, 16, 560, 92, 16); c.stroke();
  label(c, '🏝️ NUSANTARA ARCHIPELAGO', 38, 52, 30, '#ffd166', 'left');
  label(c, `🪙 ${g.coins} coins   ⭐ Lv ${g.level}   ${g.phaseIcon} ${g.clock}`, 38, 90, 24, '#ffffff', 'left');
  // quest panel
  c.fillStyle = 'rgba(9,28,45,.82)'; rr(c, 18, 122, 470, 104, 16); c.fill();
  label(c, '📜 ACTIVE QUEST', 38, 156, 23, '#8fd14f', 'left');
  const q = g.quest;
  label(c, q ? `Deliver ${q.item} to ${q.to}` : 'Talk to a villager with !', 38, 190, 25, '#ffffff', 'left');
  label(c, q ? `Reward ${q.reward} coins · follow the gold route` : 'WASD / arrows / tap to explore', 38, 218, 20, '#cfe8ff', 'left');
  // minimap
  const mx = w - 356, my = 16, mw = 338, mh = 198, sx = mw / WORLD.w, sy = mh / WORLD.h;
  c.fillStyle = 'rgba(13,60,92,.92)'; rr(c, mx, my, mw, mh, 14); c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3; rr(c, mx, my, mw, mh, 14); c.stroke();
  for (const isl of ISLANDS) { c.fillStyle = isl.grass; c.beginPath(); c.ellipse(mx + isl.x * sx, my + isl.y * sy, isl.rx * sx, isl.ry * sy, 0, 0, 7); c.fill(); }
  c.strokeStyle = '#b07a45'; c.lineWidth = 4;
  for (const b of BRIDGES) { c.beginPath(); c.moveTo(mx + b.x1 * sx, my + b.y1 * sy); c.lineTo(mx + b.x2 * sx, my + b.y2 * sy); c.stroke(); }
  if (g.quest) { const q2 = g.questTarget(); c.fillStyle = '#ffd166'; c.beginPath(); c.arc(mx + q2.x * sx, my + q2.y * sy, 8, 0, 7); c.fill(); }
  c.fillStyle = '#e63946'; c.beginPath(); c.arc(mx + g.player.x * sx, my + g.player.y * sy, 8, 0, 7); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
  label(c, '🗺️ MAP', mx + 14, my + 30, 21, '#ffffff', 'left');
  if (g.dialog) {
    c.fillStyle = 'rgba(9,28,45,.94)'; rr(c, 240, 556, 800, 132, 18); c.fill();
    c.strokeStyle = '#ffd166'; c.lineWidth = 3; rr(c, 240, 556, 800, 132, 18); c.stroke();
    label(c, `${g.dialog.name} · ${g.dialog.role}`, 272, 598, 27, '#ffd166', 'left');
    label(c, `“${g.dialog.line}”`, 272, 640, 24, '#ffffff', 'left');
    label(c, g.dialog.hint, 272, 674, 20, '#8fd14f', 'left');
  }
  if (g.showBag) {
    c.fillStyle = 'rgba(9,28,45,.94)'; rr(c, 700, 238, 520, 330, 18); c.fill();
    c.strokeStyle = '#ffd166'; c.lineWidth = 3; rr(c, 700, 238, 520, 330, 18); c.stroke();
    label(c, '🎒 INVENTORY & UPGRADES', 730, 284, 27, '#ffd166', 'left');
    label(c, g.quest ? `Carrying: ${g.quest.item}` : 'Carrying: nothing yet', 730, 326, 24, '#ffffff', 'left');
    UPGRADES.forEach((u, i) => {
      const owned = g.owned.includes(u.name);
      label(c, `${owned ? '✅' : '🪙'} ${u.name} — ${owned ? 'OWNED' : u.cost + ' coins'}`, 730, 376 + i * 56, 24, owned ? '#8fd14f' : '#ffffff', 'left');
      label(c, u.desc, 762, 402 + i * 56, 19, '#cfe8ff', 'left');
    });
    label(c, 'Press B to close · U to buy next upgrade', 730, 552, 19, '#cfe8ff', 'left');
  }
  if (g.toast) label(c, g.toast, w / 2, 64, 32, '#ffd166');
}
