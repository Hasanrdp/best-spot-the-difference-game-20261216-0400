// The three hand-drawn twin scenes of Almost Twins.
// Each draw(c, v) paints one panel in local 560x470 coordinates; v[i] is true
// when difference i shows its altered form (the right-hand twin), false for the
// original. Everything else is painted identically, scatter included, because
// the seeded streams restart on every call.

import {
  rr, disc, ring, line, poly, ellipse, star, sparkle, gradient, text,
  seeded, leaf, flower, bookRow, cat, mug, lampGlow,
} from './art.js';

function frame(c, wall) {
  gradient(c, 0, 0, 560, 470, wall);
}

function floorBoards(c, y, base, seam) {
  c.fillStyle = base;
  c.fillRect(0, y, 560, 470 - y);
  c.strokeStyle = seam;
  c.lineWidth = 2;
  for (let x = -40; x < 600; x += 72) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 26, 470);
    c.stroke();
  }
  line(c, 0, y, 560, y, seam, 3);
}

/* ------------------------------------------------------------------ scene 1 */

function drawObservatory(c, v) {
  frame(c, [[0, '#2c2a55'], [0.7, '#3a3568'], [1, '#463d74']]);
  // wallpaper diamonds
  c.fillStyle = 'rgba(255,220,160,0.10)';
  for (let y = 26; y < 380; y += 46)
    for (let x = 24 + ((y / 46) % 2) * 23; x < 560; x += 46) {
      poly(c, [[x, y - 6], [x + 5, y], [x, y + 6], [x - 5, y]], 'rgba(255,220,160,0.10)');
    }
  floorBoards(c, 384, '#5a3d5e', 'rgba(30,18,44,0.55)');

  // arched window with the night sky
  c.save();
  c.beginPath();
  c.moveTo(52, 308);
  c.lineTo(52, 128);
  c.arc(162, 128, 110, Math.PI, 0);
  c.lineTo(272, 308);
  c.closePath();
  c.clip();
  gradient(c, 40, 10, 250, 310, [[0, '#141b45'], [0.65, '#27306e'], [1, '#4a3f7d']]);
  const rnd = seeded(41);
  for (let i = 0; i < 90; i++) {
    const sx = 52 + rnd() * 220;
    const sy = 24 + rnd() * 270;
    disc(c, sx, sy, rnd() * 1.7 + 0.6, rnd() > 0.82 ? '#ffe9b0' : '#dfe6ff');
  }
  sparkle(c, 226, 70, 9, '#fff3c4');
  sparkle(c, 84, 196, 7, '#cfd9ff');
  sparkle(c, 240, 210, 6, '#fff3c4');
  // distant rooftops and hills
  poly(c, [[40, 308], [40, 262], [96, 238], [150, 262], [205, 240], [285, 268], [285, 308]], '#1d2148');
  for (const [wx, wy] of [[78, 278], [120, 286], [188, 274], [232, 284], [150, 294]])
    c.fillStyle = '#ffd98a', c.fillRect(wx, wy, 7, 9);
  // DIFFERENCE 0: crescent moon vs full golden moon
  if (v[0]) {
    lampGlow(c, 112, 92, 58);
    disc(c, 112, 92, 27, '#ffcf5c');
    disc(c, 102, 84, 6, '#e8ae3e');
    disc(c, 122, 102, 4.5, '#e8ae3e');
    disc(c, 118, 80, 3.4, '#e8ae3e');
  } else {
    lampGlow(c, 112, 92, 52);
    disc(c, 112, 92, 27, '#f4ead0');
    disc(c, 126, 84, 23, '#1a2150');
  }
  c.restore();
  c.beginPath();
  c.moveTo(52, 308);
  c.lineTo(52, 128);
  c.arc(162, 128, 110, Math.PI, 0);
  c.lineTo(272, 308);
  c.strokeStyle = '#8a6a4a';
  c.lineWidth = 10;
  c.stroke();
  line(c, 162, 22, 162, 308, '#8a6a4a', 7);
  line(c, 52, 196, 272, 196, '#8a6a4a', 7);
  c.fillStyle = '#75573c';
  c.fillRect(40, 304, 244, 12);

  // star chart pinned to the wall
  c.save();
  c.translate(366, 128);
  c.rotate(-0.03);
  c.fillStyle = '#efe3c2';
  rr(c, -58, -72, 116, 144, 4);
  c.fill();
  c.strokeStyle = '#b39b62';
  c.lineWidth = 3;
  rr(c, -58, -72, 116, 144, 4);
  c.stroke();
  text(c, 'LYRA', 0, -52, '700 17px Georgia, serif', '#5d4a26', 'center');
  const pts = [[-34, -24], [-12, -6], [8, -20], [26, 2], [6, 24], [-20, 30], [-34, -24]];
  c.strokeStyle = '#7a86c9';
  c.lineWidth = 2;
  c.beginPath();
  pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
  c.stroke();
  for (const [px, py] of pts.slice(0, -1)) star(c, px, py, 6, '#e0a83c');
  // DIFFERENCE 2: an extra bright star joins the constellation
  if (v[2]) {
    line(c, 26, 2, 44, -34, '#7a86c9', 2);
    star(c, 44, -34, 9, '#e4572e');
    sparkle(c, 44, -34, 15, 'rgba(228,87,46,0.5)');
  }
  text(c, 'summer triangle', 0, 56, 'italic 12px Georgia, serif', '#8a744a', 'center');
  disc(c, 0, -72, 6, '#c94f4f');
  c.restore();

  // wall clock
  disc(c, 478, 82, 40, '#efe3c2');
  ring(c, 478, 82, 40, '#8a6a4a', 7);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(c, 478 + Math.sin(a) * 30, 82 - Math.cos(a) * 30, i % 3 === 0 ? 3.4 : 1.8, '#5d4a26');
  }
  // DIFFERENCE 1: the clock tells a different time
  const hourA = v[1] ? (9.66 / 12) * Math.PI * 2 : (7.08 / 12) * Math.PI * 2;
  const minA = v[1] ? (40 / 60) * Math.PI * 2 : (5 / 60) * Math.PI * 2;
  line(c, 478, 82, 478 + Math.sin(hourA) * 19, 82 - Math.cos(hourA) * 19, '#33304d', 5);
  line(c, 478, 82, 478 + Math.sin(minA) * 28, 82 - Math.cos(minA) * 28, '#33304d', 3.5);
  disc(c, 478, 82, 4.5, '#c94f4f');

  // bookshelf under the clock
  c.fillStyle = '#6d4c33';
  c.fillRect(424, 216, 118, 9);
  // DIFFERENCE 4: one book changes its spine colour
  bookRow(c, 430, 216, [15, 12, 17, 13, 15, 12, 16],
    ['#b5543c', '#3e7d74', v[4] ? '#e9b44c' : '#5b6fb8', '#7d4a7e', '#4a7d4f', '#b5543c', '#3e7d74'], 62);
  disc(c, 530, 196, 13, '#7fb3c8'); // little planet model
  c.beginPath();
  c.ellipse(530, 196, 22, 6, -0.35, 0, Math.PI * 2);
  c.strokeStyle = '#e9b44c';
  c.lineWidth = 3.5;
  c.stroke();

  // telescope on its tripod, aimed through the window
  line(c, 252, 318, 214, 402, '#4a3b2c', 9);
  line(c, 252, 318, 292, 402, '#4a3b2c', 9);
  line(c, 252, 318, 252, 404, '#5d4a36', 9);
  c.save();
  c.translate(252, 300);
  c.rotate(-0.62);
  gradient(c, -16, -118, 32, 150, [[0, '#c8a15a'], [0.5, '#a87f42'], [1, '#8a6535']]);
  rr(c, -16, -118, 32, 150, 10);
  c.fill();
  // DIFFERENCE 3: the telescope band changes colour
  c.fillStyle = v[3] ? '#e4572e' : '#2e8b8b';
  c.fillRect(-17, -66, 34, 17);
  c.fillRect(-17, -6, 34, 13);
  ellipse(c, 0, -118, 16, 6, '#7fd4e8');
  ellipse(c, 0, -118, 10, 3.6, '#c9f2ff');
  c.fillStyle = '#4a3b2c';
  rr(c, -7, 30, 14, 26, 4);
  c.fill();
  c.restore();
  disc(c, 252, 312, 13, '#8a6535');
  disc(c, 252, 312, 6, '#5d4a36');

  // desk with lamp, mug, papers and globe
  c.fillStyle = '#6d4c33';
  rr(c, 330, 344, 204, 14, 4);
  c.fill();
  c.fillRect(344, 358, 12, 62);
  c.fillRect(506, 358, 12, 62);
  c.fillStyle = '#efe3c2';
  rr(c, 356, 322, 62, 22, 3);
  c.fill();
  c.strokeStyle = '#9a8a68';
  c.lineWidth = 2;
  for (let i = 0; i < 3; i++) line(c, 364, 329 + i * 6, 410 - i * 9, 329 + i * 6, '#9a8a68', 2);
  // DIFFERENCE 7: the cocoa stops steaming
  mug(c, 428, 316, '#c94f4f', !v[7]);
  // lamp
  lampGlow(c, 492, 288, 74);
  line(c, 492, 344, 492, 300, '#33304d', 6);
  ellipse(c, 492, 346, 20, 6, '#33304d');
  // DIFFERENCE 5: the lampshade changes colour
  poly(c, [[468, 300], [516, 300], [504, 262], [480, 262]], v[5] ? '#57b8a2' : '#e9a13c');
  poly(c, [[468, 300], [516, 300], [512, 288], [472, 288]], 'rgba(0,0,0,0.14)');
  disc(c, 492, 298, 7, '#ffe9b0');
  // globe beside the desk
  line(c, 316, 420, 316, 386, '#4a3b2c', 7);
  disc(c, 316, 360, 27, '#4a86b8');
  ellipse(c, 306, 350, 13, 9, '#57a773', 0.5);
  ellipse(c, 328, 368, 11, 8, '#57a773', -0.4);
  ellipse(c, 322, 342, 8, 6, '#6fbf8a', 0.2);
  c.beginPath();
  c.arc(316, 360, 27, 0.4, Math.PI - 0.4);
  c.strokeStyle = '#c8a15a';
  c.lineWidth = 4;
  c.stroke();

  // rug and the observatory cat
  ellipse(c, 150, 430, 128, 30, '#7d3b57');
  ellipse(c, 150, 430, 104, 22, '#93486a');
  ellipse(c, 150, 430, 72, 14, '#7d3b57');
  for (let i = -3; i <= 3; i++)
    poly(c, [[150 + i * 30, 424], [158 + i * 30, 430], [150 + i * 30, 436], [142 + i * 30, 430]], '#e9b44c');
  // DIFFERENCE 6: the cat's bow changes colour
  cat(c, 150, 404, 1.05, '#e8e2d4', v[6] ? '#3e7dd8' : '#e4572e');
  // plant in the corner
  poly(c, [[36, 470], [44, 424], [84, 424], [92, 470]], '#b5543c');
  c.fillStyle = '#93402c';
  c.fillRect(40, 416, 48, 12);
  for (let i = 0; i < 7; i++)
    leaf(c, 64, 418, 52 - (i % 3) * 8, -Math.PI / 2 + (i - 3) * 0.34, i % 2 ? '#3e7d4f' : '#57a773');
  flower(c, 42, 384, 9, '#e58bb1', '#ffe9b0');
  flower(c, 88, 392, 8, '#e58bb1', '#ffe9b0');
}

/* ------------------------------------------------------------------ scene 2 */

function drawGreenhouse(c, v) {
  gradient(c, 0, 0, 560, 470, [[0, '#bfe6d8'], [0.55, '#dff2df'], [1, '#cfe8c9']]);
  // glasshouse panes
  c.strokeStyle = 'rgba(70,130,110,0.5)';
  c.lineWidth = 5;
  for (let x = 0; x <= 560; x += 93) line(c, x, 0, x, 392, 'rgba(70,130,110,0.45)', 5);
  for (let y = 0; y <= 392; y += 98) line(c, 0, y, 560, y, 'rgba(70,130,110,0.45)', 5);
  poly(c, [[0, 0], [280, 0], [120, 392], [0, 392]], 'rgba(255,255,255,0.16)');
  floorBoards(c, 392, '#a9805a', 'rgba(90,60,35,0.5)');

  // DIFFERENCE 0: the sun grows a face (and loses its long rays)
  lampGlow(c, 88, 84, 86);
  if (v[0]) {
    disc(c, 88, 84, 34, '#ffb84d');
    disc(c, 76, 78, 4, '#7a4a1e');
    disc(c, 100, 78, 4, '#7a4a1e');
    c.beginPath();
    c.arc(88, 90, 13, 0.15 * Math.PI, 0.85 * Math.PI);
    c.strokeStyle = '#7a4a1e';
    c.lineWidth = 3.5;
    c.stroke();
    disc(c, 68, 92, 6, 'rgba(240,120,90,0.65)');
    disc(c, 108, 92, 6, 'rgba(240,120,90,0.65)');
  } else {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(c, 88 + Math.cos(a) * 40, 84 + Math.sin(a) * 40,
        88 + Math.cos(a) * 56, 84 + Math.sin(a) * 56, '#f2a93c', 6);
    }
    disc(c, 88, 84, 34, '#ffd166');
    disc(c, 88, 84, 26, '#ffe09a');
  }

  // hanging plants and lantern
  for (const hx of [196, 356]) {
    line(c, hx, 0, hx, 52, '#6d5a3a', 3);
    poly(c, [[hx - 26, 52], [hx + 26, 52], [hx + 18, 86], [hx - 18, 86]], '#b5543c');
    for (let i = 0; i < 6; i++)
      leaf(c, hx, 54, 40 - (i % 2) * 9, Math.PI / 2 + (i - 2.5) * 0.42, i % 2 ? '#3e7d4f' : '#6fbf8a');
  }
  line(c, 478, 0, 478, 58, '#6d5a3a', 3);
  // DIFFERENCE 1: the paper lantern lights up
  if (v[1]) lampGlow(c, 478, 96, 70);
  ellipse(c, 478, 96, 30, 38, v[1] ? '#ffb84d' : '#f2e3c8');
  c.strokeStyle = 'rgba(160,110,60,0.55)';
  c.lineWidth = 2.5;
  for (const dy of [-24, -8, 8, 24]) {
    c.beginPath();
    c.ellipse(478, 96 + dy, 30 - Math.abs(dy) * 0.45, 7, 0, 0, Math.PI);
    c.stroke();
  }
  c.fillStyle = '#8a6535';
  c.fillRect(466, 54, 24, 8);
  c.fillRect(466, 130, 24, 8);
  line(c, 478, 138, 478, 158, '#c94f4f', 4);

  // DIFFERENCE 2: the butterfly changes its wings
  const wing = v[2] ? '#7d5fd0' : '#f28c38';
  const wing2 = v[2] ? '#b79ced' : '#ffc46b';
  ellipse(c, 276, 136, 27, 13, wing, -0.45);
  ellipse(c, 328, 136, 27, 13, wing, 0.45);
  ellipse(c, 282, 160, 20, 11, wing2, 0.55);
  ellipse(c, 322, 160, 20, 11, wing2, -0.55);
  disc(c, 268, 130, 5, '#fff3d6');
  disc(c, 336, 130, 5, '#fff3d6');
  disc(c, 282, 160, 4, '#fff3d6');
  disc(c, 322, 160, 4, '#fff3d6');
  ellipse(c, 302, 150, 6, 20, '#33304d');
  line(c, 302, 132, 288, 116, '#33304d', 2.5);
  line(c, 302, 132, 316, 116, '#33304d', 2.5);
  disc(c, 288, 116, 3.5, '#33304d');
  disc(c, 316, 116, 3.5, '#33304d');

  // shelf with seedling pots
  c.fillStyle = '#8a6535';
  c.fillRect(24, 252, 196, 10);
  c.fillRect(38, 262, 10, 34);
  c.fillRect(196, 262, 10, 34);
  [52, 104, 156].forEach((px, i) => {
    poly(c, [[px, 252], [px + 8, 218], [px + 36, 218], [px + 44, 252]], ['#c96f4a', '#3e7d74', '#c96f4a'][i]);
    for (let j = 0; j < 5; j++)
      leaf(c, px + 22, 220, 30, -Math.PI / 2 + (j - 2) * 0.4, j % 2 ? '#57a773' : '#3e7d4f');
    if (i === 1) flower(c, px + 22, 192, 10, '#e58bb1', '#ffe9b0');
  });

  // bird on a branch, wearing (or not) a tiny hat
  c.beginPath();
  c.moveTo(330, 252);
  c.quadraticCurveTo(420, 226, 540, 240);
  c.strokeStyle = '#6d4c33';
  c.lineWidth = 11;
  c.lineCap = 'round';
  c.stroke();
  for (let i = 0; i < 6; i++)
    leaf(c, 360 + i * 32, 240 - (i % 2) * 8, 34, -0.7 + (i % 3) * 0.5, i % 2 ? '#57a773' : '#3e7d4f');
  ellipse(c, 428, 206, 30, 24, '#4a9ec9', -0.25);
  disc(c, 452, 188, 17, '#6cb8dd');
  ellipse(c, 424, 214, 19, 13, '#dff2fb', -0.25);
  poly(c, [[402, 196], [368, 182], [374, 208], [400, 214]], '#35779e');
  poly(c, [[468, 186], [486, 192], [467, 198]], '#f2a93c');
  disc(c, 456, 185, 3.4, '#23202e');
  disc(c, 446, 196, 6, 'rgba(240,140,140,0.7)');
  line(c, 428, 228, 428, 242, '#8a6535', 3.5);
  line(c, 442, 226, 442, 240, '#8a6535', 3.5);
  // DIFFERENCE 3: the bird gains a straw hat
  if (v[3]) {
    ellipse(c, 452, 174, 26, 7, '#e9c46a');
    poly(c, [[436, 174], [442, 154], [462, 154], [468, 174]], '#f2d492');
    c.fillStyle = '#c94f4f';
    c.fillRect(439, 166, 26, 7);
  }

  // monstera in a big pot
  poly(c, [[286, 470], [298, 396], [362, 396], [374, 470]], '#3e7d74');
  c.fillStyle = '#2f655d';
  c.fillRect(292, 386, 76, 14);
  line(c, 330, 390, 330, 318, '#2f6b3e', 7);
  // DIFFERENCE 7: one great leaf goes missing
  const leaves = [[330, 322, 86, -2.5], [330, 330, 92, -0.65], [330, 310, 78, -1.55], [330, 344, 70, -2.95], [330, 344, 72, -0.2]];
  leaves.forEach(([lx, ly, len, a], i) => {
    if (v[7] && i === 2) return;
    leaf(c, lx, ly, len, a, i % 2 ? '#2f8b57' : '#3fae6a');
    line(c, lx, ly, lx + Math.cos(a) * len * 0.9, ly + Math.sin(a) * len * 0.9, 'rgba(20,70,40,0.5)', 3);
  });

  // watering can
  // DIFFERENCE 4: the watering can changes colour
  const can = v[4] ? '#e4572e' : '#3e8ea6';
  c.fillStyle = can;
  rr(c, 92, 372, 76, 58, 12);
  c.fill();
  poly(c, [[96, 388], [52, 352], [64, 340], [104, 372]], can);
  ellipse(c, 56, 344, 15, 9, can, -0.7);
  c.beginPath();
  c.arc(130, 372, 30, Math.PI, 0);
  c.strokeStyle = can;
  c.lineWidth = 9;
  c.stroke();
  flower(c, 130, 402, 13, '#fff3d6', '#f2a93c');
  for (const [dx, dy] of [[38, 366], [30, 384], [44, 388]])
    disc(c, dx, dy, 4, 'rgba(90,170,220,0.8)');

  // striped pot with tulips
  poly(c, [[196, 470], [206, 404], [262, 404], [272, 470]], '#c96f4a');
  // DIFFERENCE 6: the pot's stripe changes colour
  c.fillStyle = v[6] ? '#3e7dd8' : '#f2d492';
  c.fillRect(202, 428, 64, 15);
  c.fillStyle = '#a85638';
  c.fillRect(200, 394, 68, 14);
  for (const [tx, col] of [[216, '#e4572e'], [234, '#e58bb1'], [252, '#f2a93c']]) {
    line(c, tx, 396, tx, 356, '#2f8b57', 5);
    leaf(c, tx, 384, 30, -2.6, '#57a773');
    poly(c, [[tx - 11, 356], [tx - 11, 330], [tx - 4, 342], [tx, 328], [tx + 4, 342], [tx + 11, 330], [tx + 11, 356]], col);
  }

  // flower bed on the right
  ellipse(c, 472, 448, 82, 24, '#6d4c33');
  const rnd = seeded(7);
  for (let i = 0; i < 26; i++) {
    const fx = 404 + rnd() * 140;
    const fy = 392 + rnd() * 52;
    leaf(c, fx, fy + 16, 26, -Math.PI / 2 + (rnd() - 0.5), '#3fae6a');
  }
  // DIFFERENCE 5: three extra blooms open in the bed
  const blooms = [[428, 404, '#e58bb1'], [466, 392, '#f2a93c'], [504, 406, '#e4572e'], [448, 428, '#b79ced'], [492, 430, '#e58bb1']];
  if (v[5]) blooms.push([414, 430, '#ffd166'], [528, 428, '#7fd4e8'], [478, 414, '#ff8fa3']);
  for (const [fx, fy, col] of blooms) flower(c, fx, fy, 13, col, '#fff3d6');

  // frog on a stone
  ellipse(c, 398, 452, 34, 15, '#9aa5a1');
  ellipse(c, 398, 436, 24, 17, '#57b84f');
  disc(c, 386, 422, 8, '#57b84f');
  disc(c, 410, 422, 8, '#57b84f');
  disc(c, 386, 422, 4, '#fff');
  disc(c, 410, 422, 4, '#fff');
  disc(c, 386, 423, 2.2, '#23202e');
  disc(c, 410, 423, 2.2, '#23202e');
  c.beginPath();
  c.arc(398, 438, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = '#2f6b3e';
  c.lineWidth = 3;
  c.stroke();
  disc(c, 380, 438, 5, 'rgba(240,140,140,0.65)');
  disc(c, 416, 438, 5, 'rgba(240,140,140,0.65)');
}

/* ------------------------------------------------------------------ scene 3 */

function drawHarbor(c, v) {
  gradient(c, 0, 0, 560, 300, [[0, '#3b3f7d'], [0.45, '#b8577d'], [0.8, '#f28c5a'], [1, '#ffc46b']]);
  disc(c, 150, 252, 40, '#ffd98a');
  lampGlow(c, 150, 252, 110);
  // clouds
  for (const [cx, cy, s, col] of [[96, 70, 1, 'rgba(255,214,190,0.85)'], [330, 52, 0.8, 'rgba(255,196,178,0.8)'], [470, 128, 0.7, 'rgba(255,214,190,0.75)']]) {
    ellipse(c, cx, cy, 52 * s, 17 * s, col);
    ellipse(c, cx - 30 * s, cy + 6 * s, 34 * s, 13 * s, col);
    ellipse(c, cx + 34 * s, cy + 5 * s, 36 * s, 14 * s, col);
  }
  // DIFFERENCE 3: one gull vanishes from the flock
  const gulls = [[238, 92], [292, 72], [196, 128]];
  gulls.forEach(([gx, gy], i) => {
    if (v[3] && i === 1) return;
    c.strokeStyle = '#fff6ea';
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(gx - 13, gy, 13, Math.PI * 1.15, Math.PI * 1.95);
    c.stroke();
    c.beginPath();
    c.arc(gx + 13, gy, 13, Math.PI * 1.05, Math.PI * 1.85);
    c.stroke();
  });
  // sea
  gradient(c, 0, 292, 560, 96, [[0, '#e88a5f'], [0.25, '#7d5f8e'], [1, '#33507d']]);
  const rnd = seeded(99);
  for (let i = 0; i < 46; i++) {
    const wx = rnd() * 540 + 8;
    const wy = 300 + rnd() * 80;
    const len = 14 + rnd() * 30;
    line(c, wx, wy, wx + len, wy, rnd() > 0.6 ? 'rgba(255,205,140,0.75)' : 'rgba(190,220,255,0.5)', 3);
  }
  // sun glitter path
  for (let i = 0; i < 14; i++) {
    const gy = 298 + i * 6.4;
    const gw = 16 + i * 3.4;
    line(c, 150 - gw / 2 + (rnd() - 0.5) * 16, gy, 150 + gw / 2, gy, 'rgba(255,220,150,0.85)', 3.5);
  }
  // far headland
  poly(c, [[0, 292], [0, 262], [70, 246], [140, 262], [190, 292]], '#4a3d6e');

  // lighthouse on its rock
  poly(c, [[396, 392], [424, 330], [512, 330], [544, 392]], '#4a4458');
  poly(c, [[424, 330], [512, 330], [528, 366], [408, 366]], '#5d5570');
  for (let i = 0; i < 5; i++) {
    const y0 = 346 - i * 44;
    const w0 = 62 - i * 5;
    poly(c, [[468 - w0 / 2, y0], [468 + w0 / 2, y0], [468 + (w0 - 5) / 2, y0 - 44], [468 - (w0 - 5) / 2, y0 - 44]],
      i % 2 ? '#f2ead8' : '#d84f4f');
  }
  // DIFFERENCE 1: the lighthouse window lights up
  if (v[1]) lampGlow(c, 468, 212, 44);
  c.fillStyle = v[1] ? '#ffd166' : '#2c3550';
  rr(c, 458, 200, 20, 26, 8);
  c.fill();
  c.strokeStyle = '#7a4a3a';
  c.lineWidth = 3;
  rr(c, 458, 200, 20, 26, 8);
  c.stroke();
  // lamp room and roof
  c.fillStyle = '#33304d';
  c.fillRect(442, 100, 52, 10);
  lampGlow(c, 468, 86, 62);
  c.fillStyle = '#ffe9a8';
  rr(c, 450, 68, 36, 34, 4);
  c.fill();
  line(c, 462, 68, 462, 102, '#33304d', 4);
  line(c, 474, 68, 474, 102, '#33304d', 4);
  poly(c, [[440, 68], [468, 40], [496, 68]], '#33304d');
  // light beams
  poly(c, [[450, 78], [268, 36], [268, 90], [450, 96]], 'rgba(255,233,168,0.20)');
  poly(c, [[486, 78], [560, 50], [560, 104], [486, 96]], 'rgba(255,233,168,0.20)');
  // DIFFERENCE 0: the pennant changes colour
  line(c, 468, 40, 468, 18, '#33304d', 4);
  poly(c, [[468, 19], [500, 26], [468, 34]], v[0] ? '#2e8b8b' : '#e9b44c');
  // keeper's cottage
  c.fillStyle = '#f2ead8';
  c.fillRect(356, 338, 62, 44);
  poly(c, [[350, 338], [387, 314], [424, 338]], '#b5543c');
  c.fillStyle = '#ffd166';
  c.fillRect(366, 352, 14, 14);
  c.fillStyle = '#7a4a3a';
  c.fillRect(394, 350, 15, 32);

  // fishing boat
  line(c, 168, 330, 168, 196, '#5d4a36', 7);
  // DIFFERENCE 2: the sail gains a bold stripe
  poly(c, [[176, 204], [176, 318], [244, 318]], '#f6efdd');
  if (v[2]) poly(c, [[176, 262], [176, 292], [214, 292], [196, 262]], '#d84f4f');
  poly(c, [[160, 216], [160, 318], [104, 318]], '#e8dcc0');
  line(c, 168, 196, 244, 318, 'rgba(60,45,35,0.6)', 2.5);
  line(c, 168, 196, 104, 318, 'rgba(60,45,35,0.6)', 2.5);
  poly(c, [[168, 196], [196, 204], [168, 214]], '#d84f4f');
  poly(c, [[78, 322], [262, 322], [238, 362], [104, 362]], '#8a4a3a');
  poly(c, [[78, 322], [262, 322], [254, 338], [86, 338]], '#a85f49');
  text(c, 'SENJA', 170, 350, '700 17px Georgia, serif', '#ffe9c4', 'center');
  for (const bx of [112, 140, 200, 228]) ring(c, bx, 330, 7, '#f2ead8', 4);
  // DIFFERENCE 7: the stern lantern goes out
  if (!v[7]) lampGlow(c, 252, 306, 40);
  line(c, 252, 322, 252, 296, '#5d4a36', 4);
  c.fillStyle = v[7] ? '#5a5468' : '#ffd166';
  rr(c, 244, 282, 16, 18, 4);
  c.fill();
  c.strokeStyle = '#33304d';
  c.lineWidth = 3;
  rr(c, 244, 282, 16, 18, 4);
  c.stroke();
  // ripples under the boat
  for (const [rx, rw] of [[170, 120], [170, 84], [170, 150]])
    line(c, rx - rw / 2, 372 + rw / 12, rx + rw / 2, 372 + rw / 12, 'rgba(200,225,255,0.55)', 3.5);

  // dock planks
  floorBoards(c, 392, '#7a5a40', 'rgba(60,40,25,0.6)');
  c.fillStyle = '#5d4430';
  c.fillRect(0, 386, 560, 10);
  for (const px of [36, 180, 330, 520]) c.fillRect(px, 396, 14, 74);

  // crates, one stencilled with a star or a fish
  for (const [cx, cy, s] of [[52, 396, 62], [122, 414, 46]]) {
    c.fillStyle = '#a97c50';
    rr(c, cx, cy, s, s, 4);
    c.fill();
    c.strokeStyle = '#7a5a38';
    c.lineWidth = 4;
    rr(c, cx, cy, s, s, 4);
    c.stroke();
    line(c, cx, cy, cx + s, cy + s, '#7a5a38', 4);
    line(c, cx + s, cy, cx, cy + s, '#7a5a38', 4);
  }
  // DIFFERENCE 4: the crate stencil changes from star to fish
  if (v[4]) {
    ellipse(c, 83, 427, 17, 9, '#f6efdd');
    poly(c, [[98, 427], [112, 417], [112, 437]], '#f6efdd');
    disc(c, 74, 424, 2.6, '#7a5a38');
  } else {
    star(c, 86, 427, 16, '#f6efdd');
  }
  // barrels
  for (const bx of [462, 508]) {
    c.fillStyle = '#b07a4a';
    rr(c, bx - 24, 396, 48, 66, 14);
    c.fill();
    c.strokeStyle = '#6d4c2c';
    c.lineWidth = 3;
    rr(c, bx - 24, 396, 48, 66, 14);
    c.stroke();
    // DIFFERENCE 5: the barrel hoops change colour
    c.fillStyle = v[5] && bx === 508 ? '#d84f4f' : '#4a4458';
    c.fillRect(bx - 25, 410, 50, 8);
    c.fillRect(bx - 25, 440, 50, 8);
    ellipse(c, bx, 398, 23, 7, '#a97c50');
  }
  // coiled rope and a bucket of fish
  ring(c, 300, 440, 24, '#c8a97a', 7);
  ring(c, 300, 440, 14, '#b39468', 6);
  poly(c, [[356, 470], [364, 428], [404, 428], [412, 470]], '#5a7d9e');
  ellipse(c, 384, 428, 21, 6, '#33507d');
  poly(c, [[374, 428], [384, 404], [394, 428]], '#9ec9dd');
  disc(c, 384, 418, 2.6, '#23202e');
  // fish-market signpost
  line(c, 252, 470, 252, 382, '#5d4430', 9);
  // DIFFERENCE 6: the sign arrow flips direction
  const dir = v[6] ? -1 : 1;
  c.save();
  c.translate(252, 398);
  c.scale(dir, 1);
  poly(c, [[-8, -16], [58, -16], [78, 0], [58, 16], [-8, 16]], '#f2ead8');
  c.strokeStyle = '#7a5a38';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-8, -16);
  c.lineTo(58, -16);
  c.lineTo(78, 0);
  c.lineTo(58, 16);
  c.lineTo(-8, 16);
  c.closePath();
  c.stroke();
  ellipse(c, 30, 0, 15, 8, '#3e8ea6');
  poly(c, [[43, 0], [56, -8], [56, 8]], '#3e8ea6');
  disc(c, 22, -2, 2.4, '#fff');
  c.restore();
  // cat asleep on the dock crates
  cat(c, 196, 430, 0.82, '#4a4458', '#e9b44c');
}

export const SCENES = [
  {
    id: 'observatory',
    name: 'The Night Observatory',
    sub: 'Scene 1 · dusk, cocoa, and one suspicious cat',
    draw: drawObservatory,
    diffs: [
      { x: 112, y: 92, r: 44, label: 'the moon filled in gold' },
      { x: 478, y: 82, r: 46, label: 'the clock jumped to 9:40' },
      { x: 410, y: 94, r: 40, label: 'a red star joined Lyra' },
      { x: 218, y: 252, r: 42, label: 'the telescope band turned coral' },
      { x: 466, y: 186, r: 40, label: 'one book turned yellow' },
      { x: 492, y: 282, r: 44, label: 'the lampshade turned mint' },
      { x: 136, y: 398, r: 42, label: "the cat's bow turned blue" },
      { x: 443, y: 316, r: 40, label: 'the cocoa stopped steaming' },
    ],
  },
  {
    id: 'greenhouse',
    name: 'The Morning Greenhouse',
    sub: 'Scene 2 · glass, leaves, and a well-dressed bird',
    draw: drawGreenhouse,
    diffs: [
      { x: 88, y: 84, r: 52, label: 'the sun grew a smiling face' },
      { x: 478, y: 96, r: 48, label: 'the paper lantern lit up' },
      { x: 302, y: 142, r: 50, label: 'the butterfly turned violet' },
      { x: 452, y: 178, r: 44, label: 'the bird gained a straw hat' },
      { x: 104, y: 388, r: 52, label: 'the watering can turned coral' },
      { x: 478, y: 416, r: 52, label: 'three extra blooms opened' },
      { x: 234, y: 436, r: 42, label: "the tulip pot's stripe turned blue" },
      { x: 330, y: 282, r: 50, label: 'a monstera leaf went missing' },
    ],
  },
  {
    id: 'harbor',
    name: 'Harbor at Last Light',
    sub: 'Scene 3 · SENJA comes home under a striped sky',
    draw: drawHarbor,
    diffs: [
      { x: 484, y: 27, r: 38, label: 'the pennant turned teal' },
      { x: 468, y: 213, r: 40, label: 'the lighthouse window lit up' },
      { x: 196, y: 278, r: 46, label: 'the sail gained a red stripe' },
      { x: 292, y: 76, r: 42, label: 'one gull vanished' },
      { x: 86, y: 427, r: 42, label: 'the crate stencil became a fish' },
      { x: 508, y: 428, r: 44, label: 'the barrel hoops turned red' },
      { x: 282, y: 398, r: 48, label: 'the fish sign flipped around' },
      { x: 252, y: 292, r: 40, label: 'the stern lantern went out' },
    ],
  },
];
