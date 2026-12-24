// Nusantara Archipelago — open world delivery adventure across three islands.
// Explore on foot and by boat, take quests from 12 named villagers, earn coins,
// buy upgrades. Keyboard (WASD/arrows, E talk, B bag, U upgrade), mouse and touch.
import { WORLD, NPCS, UPGRADES, onIsland, onBridge, decorate, rng } from './world.js';
import { drawWorld, drawHud } from './render.js';
import { startAudio, chime } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');
const canvas = document.getElementById('game'), c = canvas.getContext('2d');
const view = { w: 1280, h: 720 };
const g = {
  time: 0, coins: 25, level: 1, done: 0, phase: 'day', clock: '09:00', phaseIcon: '☀️',
  player: { x: 640, y: 600, angle: 0, boat: false },
  npcs: NPCS.map(n => ({ ...n, done: false })), quest: null, dialog: null,
  decor: decorate(seed), rain: false, fireworks: [], showBag: false, owned: [], toast: '',
  onLand: (x, y) => onIsland(x, y) || onBridge(x, y),
  questTarget() { return this.npcs.find(n => n.name === this.quest.to); },
};
const cam = { x: g.player.x, y: g.player.y, z: 0.92 };
const keys = new Set(); let target = null, last = performance.now(), dayT = 0.32;

function setPhase() {
  const h = (dayT % 1) * 24;
  g.clock = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
  g.phase = h < 6 || h >= 19.5 ? 'night' : h >= 17 ? 'sunset' : 'day';
  g.phaseIcon = g.phase === 'night' ? '🌙' : g.phase === 'sunset' ? '🌇' : '☀️';
}
function talk() {
  const near = g.npcs.find(n => Math.hypot(n.x - g.player.x, n.y - g.player.y) < 95);
  if (!near) { g.dialog = null; return; }
  if (g.quest && g.quest.to === near.name) {
    g.coins += g.quest.reward; g.done++; g.level = 1 + Math.floor(g.done / 3);
    g.toast = `✅ Delivered! +${g.quest.reward} coins`; chime();
    g.dialog = { ...near, line: 'Thank you! The archipelago runs on kind couriers.', hint: `Quest complete · ${g.done} deliveries · coins ${g.coins}` };
    g.quest = null; save(); return;
  }
  if (!g.quest && !near.done) {
    g.quest = { item: near.item, to: near.to, reward: near.reward, from: near.name };
    near.done = true;
    g.dialog = { ...near, hint: `Quest accepted: deliver ${near.item} to ${near.to} (+${near.reward} coins)` };
  } else g.dialog = { ...near, line: g.quest ? `Safe travels! ${g.quest.to} is waiting.` : 'Lovely day in the archipelago, is it not?', hint: 'E to talk · B inventory · U upgrade' };
}
function buy() {
  const next = UPGRADES.find(u => !g.owned.includes(u.name));
  if (!next) { g.toast = '🏆 All upgrades owned!'; return; }
  if (g.coins < next.cost) { g.toast = `Need ${next.cost} coins for ${next.name}`; return; }
  g.coins -= next.cost; g.owned.push(next.name); g.toast = `🎉 Bought ${next.name}!`; chime(); save();
}
function save() { try { localStorage.setItem('nusantara-save', JSON.stringify({ coins: g.coins, done: g.done, owned: g.owned })); } catch {} }
try { const s = JSON.parse(localStorage.getItem('nusantara-save') || 'null'); if (s && !shot) Object.assign(g, s); } catch {}

addEventListener('keydown', e => {
  startAudio(); keys.add(e.key.toLowerCase());
  if (e.key.toLowerCase() === 'e') talk();
  if (e.key.toLowerCase() === 'b') g.showBag = !g.showBag;
  if (e.key.toLowerCase() === 'u') buy();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', e => {
  startAudio();
  const r = canvas.getBoundingClientRect();
  target = { x: cam.x + ((e.clientX - r.left) / r.width * view.w - view.w / 2) / cam.z, y: cam.y + ((e.clientY - r.top) / r.height * view.h - view.h / 2) / cam.z };
});

function stageShot() {
  const accept = name => { const n = g.npcs.find(v => v.name === name); g.quest = { item: n.item, to: n.to, reward: n.reward, from: n.name }; };
  if (shot === '1' || shot === 'start') { // whole archipelago + route
    g.player.x = 700; g.player.y = 640; accept('Bu Sari'); dayT = 0.4; cam.x = 1200; cam.y = 700; cam.z = 0.5; g.coins = 145; g.level = 3;
  } else if (shot === '2' || shot === 'play') { // night market dialog
    g.player.x = 655; g.player.y = 585; dayT = 0.86; cam.x = 620; cam.y = 560; cam.z = 1.05; g.coins = 145;
    const n = g.npcs[0]; g.dialog = { ...n, hint: `Quest: deliver ${n.item} to ${n.to} (+${n.reward} coins) — press E` };
  } else if (shot === '3') { // sailing at sunset in rain
    g.player.x = 1210; g.player.y = 560; g.player.boat = true; g.player.angle = -0.25;
    accept('Sinta'); dayT = 0.74; g.rain = true; cam.x = 1300; cam.y = 540; cam.z = 0.85; g.coins = 210; g.level = 4;
  } else if (shot === '4' || shot === 'end') { // festival + inventory
    g.player.x = 720; g.player.y = 730; accept('Dewi'); dayT = 0.88; cam.x = 660; cam.y = 640; cam.z = 0.95;
    g.coins = 320; g.level = 5; g.showBag = true; g.owned = ['Swift Sandals'];
    const r = rng(7);
    for (let i = 0; i < 7; i++) g.fireworks.push({ x: 180 + r() * 900, y: 90 + r() * 220, age: 0.35 + r() * 0.7, color: ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0'][i % 4], sparks: Array.from({ length: 26 }, (_, k) => { const a = k / 26 * Math.PI * 2, v = 90 + r() * 130; return { vx: Math.cos(a) * v, vy: Math.sin(a) * v }; }) });
  }
  setPhase();
}
if (shot) stageShot();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) {
    g.time += dt; dayT += dt / 240; setPhase();
    g.rain = Math.floor(dayT * 6) % 3 === 2;
    let dx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    let dy = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    if (target && !dx && !dy) { const vx = target.x - g.player.x, vy = target.y - g.player.y, d = Math.hypot(vx, vy); if (d > 14) { dx = vx / d; dy = vy / d; } else target = null; }
    const land = g.onLand(g.player.x, g.player.y);
    g.player.boat = !land;
    let speed = land ? 300 : 380;
    if (g.owned.includes('Swift Sandals') && land) speed *= 1.25;
    if (g.owned.includes('Sail Upgrade') && !land) speed *= 1.4;
    if (dx || dy) { const m = Math.hypot(dx, dy); g.player.x += dx / m * speed * dt; g.player.y += dy / m * speed * dt; g.player.angle = Math.atan2(dy, dx); }
    g.player.x = Math.max(40, Math.min(WORLD.w - 40, g.player.x));
    g.player.y = Math.max(40, Math.min(WORLD.h - 40, g.player.y));
    cam.x += (g.player.x - cam.x) * 0.08; cam.y += (g.player.y - cam.y) * 0.08;
    if (g.phase === 'night' && Math.random() < dt * 0.7) {
      const r = Math.random;
      g.fireworks.push({ x: 150 + r() * 980, y: 80 + r() * 240, age: 0, color: ['#ffd166', '#ef476f', '#06d6a0'][Math.floor(r() * 3)], sparks: Array.from({ length: 24 }, (_, k) => { const a = k / 24 * Math.PI * 2, v = 90 + r() * 120; return { vx: Math.cos(a) * v, vy: Math.sin(a) * v }; }) });
    }
    g.fireworks = g.fireworks.filter(f => (f.age += dt) < 1.7);
    if (g.toast && (g.toastT = (g.toastT || 0) + dt) > 3) { g.toast = ''; g.toastT = 0; }
  }
  drawWorld(c, g, cam, view); drawHud(c, g, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
