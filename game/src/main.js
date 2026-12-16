// Almost Twins — a spot-the-difference game in three hand-drawn scenes.
// Two near-identical pictures sit side by side; click (on either twin) every
// place where they disagree. Eight differences hide in each scene, a counter
// always says how many remain, and found spots keep their golden markers.

import { SCENES } from './scenes.js';
import { rr, disc, ring, line, poly, ellipse, star, sparkle, text } from './art.js';
import {
  playFound, playMiss, playHint, playClick, playSceneClear, playWin, playTimeUp,
  setMuted, isMuted,
} from './audio.js';

const W = 1280;
const H = 720;
const PANEL_W = 560;
const PANEL_H = 470;
const PANEL_Y = 150;
const LEFT_X = 36;
const RIGHT_X = 684;
const SCENE_SECONDS = 300;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = {
  state: 'title', // title | play | clear | win | timeup
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  mistakes: 0,
  hintsUsed: 0,
  combo: 0,
  timeLeft: SCENE_SECONDS,
  totalTime: 0,
  message: '',
  messageAt: 0,
  hintIndex: -1,
  hintUntil: 0,
  shakeUntil: 0,
  cursor: { panel: 0, x: 280, y: 235 },
  particles: [],
  floaters: [],
  startedAt: 0,
};

function scene() {
  return SCENES[game.sceneIndex];
}

function remaining() {
  return scene().diffs.length - game.found.size;
}

function announce(msg) {
  statusEl.textContent = msg;
}

function say(msg, now) {
  game.message = msg;
  game.messageAt = now;
  announce(msg);
}

function startScene(index, now) {
  game.sceneIndex = index;
  game.found = new Set();
  game.combo = 0;
  game.timeLeft = SCENE_SECONDS;
  game.hintIndex = -1;
  game.state = 'play';
  game.cursor = { panel: 0, x: 280, y: 235 };
  say(`${scene().name}: find ${scene().diffs.length} differences.`, now);
}

function startGame(now) {
  game.score = 0;
  game.mistakes = 0;
  game.hintsUsed = 0;
  game.totalTime = 0;
  startScene(0, now);
}

function burst(panelX, x, y, now) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    const speed = 46 + (i % 5) * 17;
    game.particles.push({
      x: panelX + x, y: PANEL_Y + y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 26,
      born: now, life: 0.85, hue: i % 3,
    });
  }
}

function guess(panel, x, y, now) {
  if (game.state !== 'play') return;
  const diffs = scene().diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (game.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < d.r && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best >= 0) {
    game.found.add(best);
    game.combo += 1;
    const gained = 100 + (game.combo - 1) * 15;
    game.score += gained;
    if (game.hintIndex === best) game.hintIndex = -1;
    const d = diffs[best];
    burst(LEFT_X, d.x, d.y, now);
    burst(RIGHT_X, d.x, d.y, now);
    game.floaters.push({ x: (panel ? RIGHT_X : LEFT_X) + d.x, y: PANEL_Y + d.y - 34, text: `+${gained}`, born: now });
    playFound(game.combo - 1);
    if (remaining() === 0) {
      const bonus = Math.round(game.timeLeft) * 2;
      game.score += bonus;
      if (game.sceneIndex === SCENES.length - 1) {
        game.state = 'win';
        playWin();
        say(`All three scenes solved. Final score ${game.score}.`, now);
      } else {
        game.state = 'clear';
        playSceneClear();
        say(`${scene().name} solved, time bonus +${bonus}.`, now);
      }
    } else {
      say(`Found: ${d.label}. ${remaining()} left to find.`, now);
    }
  } else {
    game.mistakes += 1;
    game.combo = 0;
    game.score = Math.max(0, game.score - 25);
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.shakeUntil = now + 0.32;
    game.floaters.push({ x: (panel ? RIGHT_X : LEFT_X) + x, y: PANEL_Y + y - 20, text: '-5s', born: now, bad: true });
    playMiss();
    say(`No difference there. ${remaining()} still hide in ${scene().name}.`, now);
  }
}

function useHint(now) {
  if (game.state !== 'play') return;
  const open = scene().diffs.map((d, i) => i).filter((i) => !game.found.has(i));
  if (!open.length) return;
  game.hintIndex = open[0];
  game.hintUntil = now + 2.6;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 50);
  playHint();
  say('A golden pulse marks the neighbourhood of one difference.', now);
}

/* --------------------------------------------------------------- rendering */

function drawBackdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#191735');
  g.addColorStop(0.6, '#221d47');
  g.addColorStop(1, '#2d2358');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // quiet starfield behind everything
  let s = 1234567;
  for (let i = 0; i < 130; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const x = (s % 1280);
    s = (s * 1664525 + 1013904223) >>> 0;
    const y = (s % 720);
    disc(ctx, x, y, (i % 3) * 0.6 + 0.7, i % 5 === 0 ? 'rgba(255,233,176,0.8)' : 'rgba(210,220,255,0.45)');
  }
}

function drawPanel(panelX, variant, now) {
  ctx.save();
  // drop shadow and golden frame
  ctx.fillStyle = 'rgba(8,6,24,0.55)';
  rr(ctx, panelX + 6, PANEL_Y + 10, PANEL_W, PANEL_H, 18);
  ctx.fill();
  rr(ctx, panelX, PANEL_Y, PANEL_W, PANEL_H, 18);
  ctx.clip();
  ctx.translate(panelX, PANEL_Y);
  const flags = scene().diffs.map(() => variant);
  scene().draw(ctx, flags);
  ctx.restore();

  ctx.strokeStyle = variant ? '#e9b44c' : '#8f86c9';
  ctx.lineWidth = 4;
  rr(ctx, panelX, PANEL_Y, PANEL_W, PANEL_H, 18);
  ctx.stroke();
  // panel caption tab
  ctx.fillStyle = variant ? '#e9b44c' : '#8f86c9';
  rr(ctx, panelX + 18, PANEL_Y - 15, variant ? 148 : 132, 30, 15);
  ctx.fill();
  text(ctx, variant ? 'THE TWIN' : 'THE ORIGINAL', panelX + (variant ? 92 : 84), PANEL_Y + 1,
    '800 15px system-ui, sans-serif', '#241d47', 'center');

  // markers on every difference already found, on both twins
  for (const i of game.found) {
    const d = scene().diffs[i];
    const mx = panelX + d.x;
    const my = PANEL_Y + d.y;
    ring(ctx, mx, my, 30, 'rgba(255,209,102,0.95)', 5);
    ring(ctx, mx, my, 36, 'rgba(36,29,71,0.55)', 2.5);
    disc(ctx, mx + 26, my - 26, 13, '#ffd166');
    ring(ctx, mx + 26, my - 26, 13, '#241d47', 2.5);
    line(ctx, mx + 20, my - 26, mx + 24.5, my - 21.5, '#241d47', 3.5);
    line(ctx, mx + 24.5, my - 21.5, mx + 32.5, my - 31.5, '#241d47', 3.5);
  }

  // hint pulse
  if (game.hintIndex >= 0 && now < game.hintUntil && !game.found.has(game.hintIndex)) {
    const d = scene().diffs[game.hintIndex];
    const phase = (now * 1.6) % 1;
    ring(ctx, panelX + d.x, PANEL_Y + d.y, 26 + phase * 44,
      `rgba(255,209,102,${0.9 - phase * 0.75})`, 5);
    sparkle(ctx, panelX + d.x, PANEL_Y + d.y, 15, '#ffd166');
  }
}

function drawHud(now) {
  text(ctx, 'ALMOST TWINS', 38, 40, '900 40px Georgia, serif', '#ffe9b0');
  text(ctx, 'a spot-the-difference game', 40, 72, 'italic 17px Georgia, serif', '#b9b2e8');
  text(ctx, scene().name, 40, 104, '700 21px system-ui, sans-serif', '#ffffff');
  text(ctx, scene().sub, 40, 126, '15px system-ui, sans-serif', '#a49cd8');

  // the big remaining counter, dead centre
  const left = remaining();
  ctx.fillStyle = '#ffd166';
  rr(ctx, 492, 22, 296, 76, 38);
  ctx.fill();
  ctx.strokeStyle = '#241d47';
  ctx.lineWidth = 3;
  rr(ctx, 492, 22, 296, 76, 38);
  ctx.stroke();
  text(ctx, left === 0 ? 'ALL FOUND!' : `${left} LEFT TO FIND`, 640, 52,
    '900 34px system-ui, sans-serif', '#241d47', 'center');
  // pips under the counter
  const total = scene().diffs.length;
  for (let i = 0; i < total; i++) {
    const px = 640 + (i - (total - 1) / 2) * 30;
    if (i < game.found.size) {
      disc(ctx, px, 82, 9, '#241d47');
      line(ctx, px - 4, 82, px - 1, 85.5, '#ffd166', 2.6);
      line(ctx, px - 1, 85.5, px + 5, 77.5, '#ffd166', 2.6);
    } else {
      ring(ctx, px, 82, 9, 'rgba(36,29,71,0.65)', 3);
    }
  }
  text(ctx, `scene ${game.sceneIndex + 1} of ${SCENES.length}`, 640, 122,
    '700 15px system-ui, sans-serif', '#a49cd8', 'center');

  // score, timer, mistakes on the right
  const mm = Math.floor(Math.max(0, game.timeLeft) / 60);
  const ss = String(Math.floor(Math.max(0, game.timeLeft) % 60)).padStart(2, '0');
  text(ctx, `SCORE ${game.score}`, 1242, 40, '900 30px system-ui, sans-serif', '#ffffff', 'right');
  const low = game.timeLeft < 45 && game.state === 'play';
  text(ctx, `${mm}:${ss}`, 1242, 78, '800 28px system-ui, sans-serif', low ? '#ff8fa3' : '#ffe9b0', 'right');
  text(ctx, `mistakes ${game.mistakes} · hints ${game.hintsUsed}`, 1242, 106,
    '15px system-ui, sans-serif', '#a49cd8', 'right');
  // timer bar
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, 1002, 118, 240, 9, 4.5);
  ctx.fill();
  ctx.fillStyle = low ? '#ff8fa3' : '#57b8a2';
  const frac = Math.max(0, Math.min(1, game.timeLeft / SCENE_SECONDS));
  if (frac > 0) {
    rr(ctx, 1002, 118, Math.max(9, 240 * frac), 9, 4.5);
    ctx.fill();
  }
}

const BUTTONS = [
  { id: 'hint', label: 'Hint (H)  −50', x: 36, w: 168 },
  { id: 'restart', label: 'Restart scene (R)', x: 218, w: 196 },
  { id: 'sound', label: 'Sound (M)', x: 428, w: 142 },
];

function drawBottomBar(now) {
  for (const b of BUTTONS) {
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    rr(ctx, b.x, 640, b.w, 46, 23);
    ctx.fill();
    ctx.strokeStyle = 'rgba(185,178,232,0.7)';
    ctx.lineWidth = 2;
    rr(ctx, b.x, 640, b.w, 46, 23);
    ctx.stroke();
    const label = b.id === 'sound' ? (isMuted() ? 'Sound off (M)' : 'Sound on (M)') : b.label;
    text(ctx, label, b.x + b.w / 2, 664, '700 17px system-ui, sans-serif', '#e8e4ff', 'center');
  }
  const fresh = now - game.messageAt < 6;
  text(ctx, fresh && game.message ? game.message : 'Click either picture where the twins disagree.',
    812, 664, '600 18px system-ui, sans-serif', '#ffe9b0', 'center');
  text(ctx, 'arrows + Enter also work', 1242, 702, '14px system-ui, sans-serif', '#a49cd8', 'right');
}

function drawCursor(now) {
  if (game.state !== 'play' || shot) return;
  const px = (game.cursor.panel ? RIGHT_X : LEFT_X) + game.cursor.x;
  const py = PANEL_Y + game.cursor.y;
  const pulse = 24 + Math.sin(now * 4) * 2.5;
  ring(ctx, px, py, pulse, 'rgba(255,255,255,0.9)', 3);
  ring(ctx, px, py, pulse + 4, 'rgba(36,29,71,0.6)', 2);
  line(ctx, px - pulse - 9, py, px - pulse + 6, py, '#ffffff', 3);
  line(ctx, px + pulse - 6, py, px + pulse + 9, py, '#ffffff', 3);
  line(ctx, px, py - pulse - 9, px, py - pulse + 6, '#ffffff', 3);
  line(ctx, px, py + pulse - 6, px, py + pulse + 9, '#ffffff', 3);
}

function drawEffects(now) {
  const colors = ['#ffd166', '#ff8fa3', '#7fd4e8'];
  game.particles = game.particles.filter((p) => now - p.born < p.life);
  for (const p of game.particles) {
    const t = now - p.born;
    const x = p.x + p.vx * t;
    const y = p.y + p.vy * t + 130 * t * t;
    sparkle(ctx, x, y, 7 * (1 - t / p.life) + 2, colors[p.hue]);
  }
  game.floaters = game.floaters.filter((f) => now - f.born < 1.25);
  for (const f of game.floaters) {
    const t = now - f.born;
    text(ctx, f.text, f.x, f.y - t * 44, '900 26px system-ui, sans-serif',
      f.bad ? '#ff8fa3' : '#ffd166', 'center');
  }
}

function overlayCard(w, h) {
  ctx.fillStyle = 'rgba(16,13,40,0.72)';
  ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.fillStyle = '#f6efdd';
  rr(ctx, x, y, w, h, 26);
  ctx.fill();
  ctx.strokeStyle = '#e9b44c';
  ctx.lineWidth = 5;
  rr(ctx, x, y, w, h, 26);
  ctx.stroke();
  return { x, y };
}

function bigButton(cx, cy, label) {
  ctx.fillStyle = '#d84f4f';
  rr(ctx, cx - 170, cy - 30, 340, 60, 30);
  ctx.fill();
  ctx.strokeStyle = '#7a2b2b';
  ctx.lineWidth = 3;
  rr(ctx, cx - 170, cy - 30, 340, 60, 30);
  ctx.stroke();
  text(ctx, label, cx, cy + 1, '900 25px system-ui, sans-serif', '#fff6ea', 'center');
  return { x: cx - 170, y: cy - 30, w: 340, h: 60 };
}

let primaryButton = null;

function drawTitle() {
  const { x, y } = overlayCard(760, 520);
  text(ctx, 'ALMOST TWINS', 640, y + 66, '900 58px Georgia, serif', '#241d47', 'center');
  text(ctx, 'three rooms, two pictures each, eight little lies', 640, y + 112,
    'italic 21px Georgia, serif', '#7a6a9e', 'center');
  const lines = [
    'Each scene shows an original and its twin, side by side.',
    'Eight details disagree. Click either picture to mark one;',
    'a golden ring keeps every find, and the counter up top',
    'always says how many are still hiding.',
    '',
    'Wrong clicks cost 5 seconds. Hints cost 50 points.',
    'Keyboard: arrows move the magnifier, Enter marks, H hints.',
  ];
  lines.forEach((ln, i) =>
    text(ctx, ln, 640, y + 162 + i * 30, '20px system-ui, sans-serif', '#3a3568', 'center'));
  SCENES.forEach((s, i) => {
    const cx = x + 140 + i * 240;
    disc(ctx, cx, y + 398, 30, ['#2c2a55', '#bfe6d8', '#b8577d'][i]);
    star(ctx, cx, y + 398, 15, '#ffd166');
    text(ctx, s.name.replace('The ', ''), cx, y + 446, '700 16px system-ui, sans-serif', '#3a3568', 'center');
  });
  primaryButton = bigButton(640, y + 492 - 14, 'Start spotting');
}

function drawClear() {
  const { y } = overlayCard(640, 330);
  star(ctx, 640, y + 74, 34, '#e9b44c');
  text(ctx, 'Scene solved!', 640, y + 140, '900 44px Georgia, serif', '#241d47', 'center');
  text(ctx, `Every difference in ${scene().name} is ringed in gold.`, 640, y + 186,
    '20px system-ui, sans-serif', '#3a3568', 'center');
  text(ctx, `Score ${game.score} · mistakes ${game.mistakes} · hints ${game.hintsUsed}`,
    640, y + 222, '700 20px system-ui, sans-serif', '#7a6a9e', 'center');
  primaryButton = bigButton(640, y + 282, `Next: ${SCENES[game.sceneIndex + 1].name.replace('The ', '')}`);
}

function starRating() {
  const faults = game.mistakes + game.hintsUsed * 2;
  if (faults <= 3) return 3;
  if (faults <= 9) return 2;
  return 1;
}

function drawWin() {
  const { y } = overlayCard(700, 440);
  text(ctx, 'ALL TWINS CAUGHT', 640, y + 64, '900 46px Georgia, serif', '#241d47', 'center');
  const stars = starRating();
  for (let i = 0; i < 3; i++)
    star(ctx, 640 + (i - 1) * 92, y + 140, 38, i < stars ? '#e9b44c' : '#d8d2c2');
  const mm = Math.floor(game.totalTime / 60);
  const ss = String(Math.floor(game.totalTime % 60)).padStart(2, '0');
  text(ctx, `Final score ${game.score}`, 640, y + 216, '900 34px system-ui, sans-serif', '#d84f4f', 'center');
  text(ctx, `24 differences found in ${mm}:${ss} · ${game.mistakes} mistakes · ${game.hintsUsed} hints`,
    640, y + 260, '20px system-ui, sans-serif', '#3a3568', 'center');
  text(ctx, stars === 3 ? 'Eagle-eyed. The cat is impressed.' :
    stars === 2 ? 'Sharp work — the twins nearly fooled you.' :
      'Solved! The twins put up a good fight.',
  640, y + 300, 'italic 20px Georgia, serif', '#7a6a9e', 'center');
  primaryButton = bigButton(640, y + 366, 'Play again');
}

function drawTimeUp() {
  const { y } = overlayCard(640, 330);
  text(ctx, 'Time slipped away', 640, y + 78, '900 42px Georgia, serif', '#241d47', 'center');
  text(ctx, `${remaining()} difference${remaining() === 1 ? '' : 's'} still hide in ${scene().name}.`,
    640, y + 132, '20px system-ui, sans-serif', '#3a3568', 'center');
  text(ctx, `Score so far ${game.score}. The twins will wait.`, 640, y + 170,
    '20px system-ui, sans-serif', '#7a6a9e', 'center');
  primaryButton = bigButton(640, y + 252, 'Try this scene again');
}

function render(now) {
  ctx.save();
  if (now < game.shakeUntil) {
    const t = (game.shakeUntil - now) * 40;
    ctx.translate(Math.sin(t * 9) * 5, 0);
  }
  drawBackdrop();
  drawPanel(LEFT_X, false, now);
  drawPanel(RIGHT_X, true, now);
  drawHud(now);
  drawBottomBar(now);
  drawCursor(now);
  drawEffects(now);
  ctx.restore();
  primaryButton = null;
  if (game.state === 'title') drawTitle();
  else if (game.state === 'clear') drawClear();
  else if (game.state === 'win') drawWin();
  else if (game.state === 'timeup') drawTimeUp();
}

/* ------------------------------------------------------------------- input */

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return -1;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return 0;
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return 1;
  return -1;
}

function pressPrimary(now) {
  playClick();
  if (game.state === 'title' || game.state === 'win') startGame(now);
  else if (game.state === 'clear') startScene(game.sceneIndex + 1, now);
  else if (game.state === 'timeup') startScene(game.sceneIndex, now);
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGameCoords(event);
  const panel = panelAt(x, y);
  if (panel >= 0) {
    game.cursor = {
      panel,
      x: x - (panel ? RIGHT_X : LEFT_X),
      y: y - PANEL_Y,
    };
  }
});

canvas.addEventListener('pointerdown', (event) => {
  const now = performance.now() / 1000;
  const { x, y } = toGameCoords(event);
  if (primaryButton &&
      x >= primaryButton.x && x <= primaryButton.x + primaryButton.w &&
      y >= primaryButton.y && y <= primaryButton.y + primaryButton.h) {
    pressPrimary(now);
    return;
  }
  if (game.state !== 'play') return;
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= 640 && y <= 686) {
      if (b.id === 'hint') useHint(now);
      else if (b.id === 'restart') { playClick(); startScene(game.sceneIndex, now); }
      else if (b.id === 'sound') { setMuted(!isMuted()); playClick(); }
      return;
    }
  }
  const panel = panelAt(x, y);
  if (panel >= 0) guess(panel, x - (panel ? RIGHT_X : LEFT_X), y - PANEL_Y, now);
});

window.addEventListener('keydown', (event) => {
  const now = performance.now() / 1000;
  const step = event.shiftKey ? 48 : 16;
  const cur = game.cursor;
  switch (event.key) {
    case 'ArrowLeft': cur.x = Math.max(8, cur.x - step); break;
    case 'ArrowRight': cur.x = Math.min(PANEL_W - 8, cur.x + step); break;
    case 'ArrowUp': cur.y = Math.max(8, cur.y - step); break;
    case 'ArrowDown': cur.y = Math.min(PANEL_H - 8, cur.y + step); break;
    case 'Tab':
      event.preventDefault();
      cur.panel = cur.panel ? 0 : 1;
      break;
    case 'Enter':
    case ' ':
      event.preventDefault();
      if (game.state === 'play') guess(cur.panel, cur.x, cur.y, now);
      else pressPrimary(now);
      break;
    case 'h': case 'H': useHint(now); break;
    case 'r': case 'R':
      if (game.state === 'play' || game.state === 'timeup') startScene(game.sceneIndex, now);
      break;
    case 'm': case 'M': setMuted(!isMuted()); break;
    default: return;
  }
  if (event.key.startsWith('Arrow')) event.preventDefault();
});

/* ------------------------------------------------------- screenshots & loop */

// Deterministic poses for the dossier screenshots (?shot=...): real game
// states, frozen mid-play with markers down and differences still hiding.
function applyShotPose() {
  const poses = {
    play: { scene: 0, found: [0, 3, 6], score: 345, timeLeft: 214, mistakes: 1, hints: 0 },
    green: { scene: 1, found: [0, 2, 5], score: 1080, timeLeft: 187, mistakes: 2, hints: 1 },
    harbor: { scene: 2, found: [0, 4, 6], score: 1745, timeLeft: 243, mistakes: 2, hints: 1 },
    win: { scene: 2, found: [0, 1, 2, 3, 4, 5, 6, 7], score: 2480, timeLeft: 96, mistakes: 2, hints: 1 },
  };
  const pose = poses[shot] || poses.play;
  game.sceneIndex = pose.scene;
  game.found = new Set(pose.found);
  game.score = pose.score;
  game.timeLeft = pose.timeLeft;
  game.mistakes = pose.mistakes;
  game.hintsUsed = pose.hints;
  game.totalTime = 512;
  game.state = shot === 'win' ? 'win' : 'play';
  game.message = shot === 'win' ? '' :
    `Found: ${scene().diffs[pose.found[pose.found.length - 1]].label}. ${remaining()} left to find.`;
  game.messageAt = 1.2;
  game.cursor = { panel: 1, x: 486, y: 118 };
}

if (shot) {
  applyShotPose();
  render(1.2);
} else {
  let last = performance.now() / 1000;
  const frame = () => {
    const now = performance.now() / 1000;
    const dt = Math.min(0.1, now - last);
    last = now;
    if (game.state === 'play') {
      game.timeLeft -= dt;
      game.totalTime += dt;
      if (game.timeLeft <= 0) {
        game.timeLeft = 0;
        game.state = 'timeup';
        playTimeUp();
        announce(`Time up. ${remaining()} differences remain.`);
      }
    }
    render(now);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
