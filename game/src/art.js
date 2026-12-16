// Tiny canvas drawing helpers shared by every scene in Almost Twins.
// All art is procedural vector drawing: no images, no network, deterministic.

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function disc(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

export function ring(c, x, y, r, stroke, width) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.stroke();
}

export function line(c, x1, y1, x2, y2, stroke, width) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}

export function poly(c, points, fill) {
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

export function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

export function star(c, x, y, r, fill, points = 5) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

export function sparkle(c, x, y, r, fill) {
  poly(c, [[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28],
    [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], fill);
}

export function gradient(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

export function text(c, str, x, y, font, fill, align = 'left') {
  c.font = font;
  c.fillStyle = fill;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

// Deterministic pseudo-random stream so both panels share identical scatter.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function leaf(c, x, y, len, angle, fill) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  c.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  c.fillStyle = fill;
  c.fill();
  c.restore();
}

export function flower(c, x, y, r, petal, core) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    disc(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.58, petal);
  }
  disc(c, x, y, r * 0.5, core);
}

export function bookRow(c, x, y, widths, colors, tall) {
  let bx = x;
  widths.forEach((w, i) => {
    const h = tall - (i % 3) * 7;
    c.fillStyle = colors[i % colors.length];
    rr(c, bx, y - h, w, h, 3);
    c.fill();
    c.fillStyle = 'rgba(255,244,214,0.85)';
    c.fillRect(bx + 3, y - h + 8, w - 6, 3);
    c.fillRect(bx + 3, y - 14, w - 6, 3);
    bx += w + 3;
  });
  return bx;
}

export function cat(c, x, y, scale, fur, bow) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  // tail curling around the body
  c.beginPath();
  c.arc(26, 6, 24, -0.4, Math.PI * 0.95);
  c.strokeStyle = fur;
  c.lineWidth = 11;
  c.lineCap = 'round';
  c.stroke();
  ellipse(c, 0, 2, 34, 24, fur); // body
  disc(c, -24, -20, 19, fur); // head
  poly(c, [[-40, -30], [-38, -50], [-24, -36]], fur); // ears
  poly(c, [[-16, -38], [-6, -52], [-2, -32]], fur);
  poly(c, [[-37, -34], [-36, -45], [-28, -36]], '#f2a7a7');
  disc(c, -31, -21, 2.6, '#23202e'); // eyes
  disc(c, -17, -21, 2.6, '#23202e');
  poly(c, [[-26, -15], [-21, -15], [-23.5, -11]], '#e56b7f'); // nose
  line(c, -42, -13, -30, -12, 'rgba(35,32,46,0.55)', 1.6); // whiskers
  line(c, -41, -8, -30, -9, 'rgba(35,32,46,0.55)', 1.6);
  // bow at the neck: one of the things that can change between twins
  poly(c, [[-14, -6], [-2, -13], [-2, 1]], bow);
  poly(c, [[-14, -6], [-26, -13], [-26, 1]], bow);
  disc(c, -14, -6, 4, bow);
  ellipse(c, -8, 22, 15, 7, fur); // front paw
  c.restore();
}

export function mug(c, x, y, fill, steam) {
  c.fillStyle = fill;
  rr(c, x, y, 30, 26, 5);
  c.fill();
  c.beginPath();
  c.arc(x + 34, y + 13, 9, -Math.PI / 2, Math.PI / 2);
  c.strokeStyle = fill;
  c.lineWidth = 5;
  c.stroke();
  ellipse(c, x + 15, y + 2, 14, 4, '#5b3a29');
  if (steam) {
    c.strokeStyle = 'rgba(255,255,255,0.75)';
    c.lineWidth = 3;
    c.lineCap = 'round';
    for (const dx of [8, 20]) {
      c.beginPath();
      c.moveTo(x + dx, y - 8);
      c.quadraticCurveTo(x + dx - 5, y - 18, x + dx, y - 28);
      c.stroke();
    }
  }
}

export function lampGlow(c, x, y, r) {
  const g = c.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, 'rgba(255,214,140,0.55)');
  g.addColorStop(1, 'rgba(255,214,140,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
