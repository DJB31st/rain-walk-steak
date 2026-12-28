/* Cut-paper art: every shape is a wonky scissor-cut polygon with a hard shadow, redrawn about 12 times a second.
   World is 1280 x 720 (drawn wider so ultrawide screens are covered), ground at y = 620. */
let c;                       // current 2D context
let T = 0;                   // stepped time in seconds (12 fps, for that stop-motion look)
let SIL = null;              // set to a colour and everything is drawn as a silhouette
let boil = 0;                // changes a few times a second: makes the edges wobble
const TAU = Math.PI * 2, GROUND = 620, L = -400, R = 1680;
const FONT = '"Londrina Solid", Impact, "Arial Narrow", sans-serif';
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const osc = (hz, ph = 0) => Math.sin(T * hz * TAU + ph);

function trace(p) { c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); c.closePath(); }
function cut(p, col, sh = 4) {
  if (SIL) { col = SIL; sh = 0; }
  const k = p[0] * 1.3 + p[1] * .7 + p.length, q = p.map((v, i) => v + (hash(k + i * 3.1 + boil * 17) - .5) * 1.8);
  if (sh) { c.save(); c.translate(sh * .6, sh); trace(q); c.fillStyle = 'rgba(20,10,30,.26)'; c.fill(); c.restore(); }
  trace(q); c.fillStyle = col; c.fill();
}
const box = (x, y, w, h, col, sh) => cut([x, y, x + w, y, x + w, y + h, x, y + h], col, sh);
function oval(x, y, rx, ry, col, sh, n = 16) {
  const p = []; for (let i = 0; i < n; i++) { const a = (i + .3) / n * TAU, w = 1 + (hash(i * 7 + rx) - .5) * .05; p.push(x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w); }
  cut(p, col, sh);
}
function line(p, w, col) { c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); c.lineWidth = w; c.strokeStyle = SIL || col; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
function txt(s, x, y, size, col = '#241a2e', weight = 900) { c.font = `${weight} ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }
function at(x, y, rot, s, f) { c.save(); c.translate(x, y); if (rot) c.rotate(rot * Math.PI / 180); if (s !== 1) Array.isArray(s) ? c.scale(s[0], s[1]) : c.scale(s, s); f(); c.restore(); }
const star = (x, y, r, col, n = 5) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI - Math.PI / 2, q = i % 2 ? r * .45 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } cut(p, col, 3); };
function flame(x, y, s) {
  at(x, y, 0, s, () => { const w = osc(3) * 5, v = osc(4, 1) * 6;
    cut([-34, 0, -40, -34, -22 + w, -62, -12, -44, 2 - w, -96 + v, 14, -50, 28 + w, -70, 40, -30, 32, 0], '#ff6a3d');
    cut([-18, 0, -20, -24, -6 + w, -48 - v, 8, -26, 20, -34 + v, 20, 0], '#ffd04a', 0); });
}
function glow(x, y, r, rgb, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
function snow(n = 60, col = '#fff', y1 = 720) { for (let i = 0; i < n; i++) { const x = L + ((hash(i) * 2080 + osc(.1, i) * 30 + T * 14) % 2080), y = (hash(i + 99) * y1 + T * (40 + hash(i + 5) * 50)) % y1; oval(x, y, 3 + hash(i + 3) * 4, 3 + hash(i + 3) * 4, col, 0, 6); } }
function bulbs(x0, x1, y, sag, n) {
  const cols = ['#ff5a4f', '#ffd04a', '#4fd08b', '#6cc4ff'], p = [];
  for (let i = 0; i <= n; i++) { const t = i / n, g = (t * 3) % 1; p.push(x0 + (x1 - x0) * t, y + sag * 4 * g * (1 - g)); }
  line(p, 4, '#20352f'); for (let i = 0; i <= n; i++) { c.globalAlpha = (i + Math.floor(T * 2)) % 3 ? 1 : .45; oval(p[i * 2], p[i * 2 + 1] + 9, 7, 10, cols[i % 4], 2, 8); } c.globalAlpha = 1;
}

/* ---------- People ---------- */
const HAIR = {
  short: () => { cut([-63, -14, -66, -50, -48, -72, 48, -72, 66, -50, 63, -14, 52, -34, 40, -48, -40, -48, -52, -34], '#8b8580', 0); cut([-56, -44, -54, -70, -34, -86, 4, -92, 40, -84, 58, -64, 56, -44, 34, -56, -8, -52, -36, -58], '#57483d', 0); },
  longBack: () => cut([-66, 60, -78, 10, -74, -46, -44, -84, 0, -92, 46, -84, 76, -46, 80, 10, 70, 96, 40, 112, 30, 50, -34, 50, -44, 104, -72, 92], '#e3c27e'),
  long: () => { cut([-64, 6, -68, -44, -40, -80, 4, -86, 46, -78, 70, -42, 64, 8, 52, -26, 30, -52, 2, -70, -24, -52, -50, -24], '#edd296', 0); line([2, -84, 0, -66], 3, '#b98f4e'); },
  fringe: () => { for (let i = 0; i < 6; i++) oval(-40 + i * 15, -44 + Math.abs(i - 2) * 2, 12, 11, i % 2 ? '#7d4d2e' : '#8f5a36', 0, 9); }
};
const HATS = {
  beanie: () => { cut([-66, -40, -62, -84, -34, -108, 34, -108, 62, -84, 66, -40], '#1d212c'); for (let i = -4; i <= 4; i++) line([i * 13, -102, i * 14, -62], 2.5, '#39415a'); cut([-69, -36, -69, -62, 69, -62, 69, -36], '#2a3042'); box(-18, -58, 36, 18, '#454f6c', 0); },
  helmet: () => { cut([-66, -42, -54, -84, 0, -100, 54, -84, 66, -42], '#f2b632'); box(-74, -48, 148, 12, '#d7961c'); oval(0, -72, 15, 15, '#fff7c9'); },
  band: () => { cut([-64, -50, 64, -50, 64, -30, -64, -30], '#d92f3d', 0); cut([60, -46, 100, -60 + osc(1) * 6, 96, -40, 62, -34], '#d92f3d'); cut([60, -40, 94, -18 + osc(1.3) * 6, 80, -6, 60, -32], '#b32030'); },
  santa: () => { cut([-62, -48, -36, -96, 14, -112, 70, -84, 82, -40, 58, -62, 60, -46], '#d92f3d'); box(-68, -60, 136, 22, '#fff'); oval(82, -36, 15, 15, '#fff'); },
  cowboy: () => { cut([-42, -58, -48, -112, -16, -124, 0, -110, 16, -124, 48, -112, 42, -58], '#b5763e'); box(-44, -72, 88, 12, '#5f3a1c', 0); cut([-108, -74, -60, -56, 60, -56, 108, -74, 92, -44, 0, -36, -92, -44], '#c98a4e'); },
  snow: () => cut([-56, -52, -40, -92, 0, -106, 42, -92, 58, -52], '#fff'),
  cap: o => { cut([-67, -26, -62, -66, -34, -92, 34, -92, 62, -66, 67, -26, 44, -44, -44, -44], o.cap || '#e0333f', 0); line([-40, -80, 30, -86], 4, 'rgba(255,255,255,.35)'); },
  towel: () => { cut([-60, -44, -50, -96, -10, -116, 40, -104, 62, -44], '#fff'); line([-40, -90, 30, -60], 5, '#cfdbe6'); }
};
const puffer = (hi, zip) => () => { for (let i = 0; i < 4; i++) line([-57 + i * 3.6, -52 - i * 23, 0, -47 - i * 23, 57 - i * 3.6, -52 - i * 23], 3, hi); line([0, -140, 0, -34], 4, zip); };
const WHO = {
  dave: { hair: 'short', coat: '#2b3444', legs: '#3d63a3', cheeks: true, brow: '#4a3a2e', x: 640, id: 1, front: () => { puffer('#4d5b75', '#161b26')(); box(18, -116, 20, 9, '#8d9ab4', 0); } },
  sarah: { hair: 'long', coat: '#23242e', legs: '#17181f', cheeks: true, brow: '#5b4128', lash: true, x: 505, s: .94, id: 2, front: () => { cut([-60, -34, 60, -34, 70, -8, -70, -8], '#23242e', 3); cut([-26, -142, 26, -142, 30, -8, -30, -8], '#101119', 0); cut([-34, -144, -16, -144, -20, -8, -44, -8], '#fbf6ea', 0); cut([34, -144, 16, -144, 20, -8, 44, -8], '#fbf6ea', 0); for (let i = 0; i < 6; i++) { oval(-30 + (i % 2) * 4, -128 + i * 22, 8, 9, '#efe6d2', 0, 7); oval(30 - (i % 2) * 4, -128 + i * 22, 8, 9, '#efe6d2', 0, 7); } oval(0, -116, 4, 5, '#ffd04a', 0, 7); } },
  jack: { hair: 'fringe', hat: 'beanie', coat: '#26304d', legs: '#2a2d38', cheeks: true, brow: '#6b4226', x: 778, s: 1.08, id: 3, front: () => { puffer('#4a5a88', '#161b2c')(); line([24, -112, 24, -84], 5, '#e0333f'); } }
};
/* o: x y s look(-1..1) mood(-1..1) mouth(0..1) armL armR tilt hop walk hat hair skin coat legs front lids tongue nose trip.
   Walking swings the arms and lifts the feet; talking waves the right hand about. */
function person(o) {
  const skin = o.skin || '#f3bf9b', coat = o.coat, step = o.walk ? osc(3, o.id) : 0, wad = Math.sign(step) * 6, talk = o.mouth || 0, bob = o.walk ? Math.abs(osc(3, o.id)) * 12 : osc(.5, o.id) * 1.5;
  at(o.x, (o.y ?? GROUND + 40) - bob - (o.hop || 0), (o.tilt || 0) + wad, o.s || 1, () => {
    if (!o.headOnly) {
      for (const s of [-1, 1]) at(0, -Math.max(0, s * step) * 13, 0, 1, () => { box(s < 0 ? -36 : 4, -36, 32, 32, o.legs); cut([s * 46, 4, s * 42, -12, s * 2, -12, s * 2, 4], '#17121f'); });
      const arm = (s, a) => at(s * 42, -128, -s * a, 1, () => { cut([-13, -6, 13, -6, 15, 58, -15, 58], shade(coat)); oval(0, 66, 14, 14, skin); if (s > 0 && o.hold) o.hold(); });
      arm(-1, (o.armL ?? 14) + step * 20); arm(1, (o.armR ?? 14) - step * 20 + talk * 24); cut([-60, -32, 60, -32, 44, -142, -44, -142], coat); if (o.front) o.front();
    }
    at((o.look || 0) * 4, -196 - (o.mouth || 0) * 7, (o.look || 0) * 3, 1, () => head(o, skin));
  });
}
function shade(col) { const n = parseInt(col.slice(1), 16), f = v => Math.max(0, v - 14); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }
function head(o, skin) {
  if (HAIR[o.hair + 'Back']) HAIR[o.hair + 'Back']();
  oval(-62, 2, 11, 15, shade(skin), 0, 10); oval(62, 2, 11, 15, shade(skin), 0, 10); oval(0, 0, 63, 64, skin, 5, 20);
  if (o.hair === 'short') cut([-54, 20, -26, 34, 0, 26, 26, 34, 54, 20, 40, 48, 16, 62, -16, 62, -40, 48], 'rgba(120,90,75,.16)', 0);
  if (o.cheeks) { oval(-38, 16, 12, 8, '#ee9a83', 0, 9); oval(38, 16, 12, 8, '#ee9a83', 0, 9); }
  const lx = (o.look || 0) * 6, blink = hash(Math.floor(T * 2.2) + (o.id || 0) * 7.3) > .94 || o.lids;
  for (const s of [-1, 1]) {
    oval(s * 21, -10, 19, blink ? 3 : 21 * (o.wide || 1), '#fff', 0, 14);
    if (!blink) o.trip ? star(s * 21, -10, 17, ['#ff3f7f', '#3fa0ff', '#ff9a1f'][Math.floor(T * 5 + s) % 3 | 0] || '#ff3f7f', 5) : oval(s * 21 + lx - s * 3, -9 + (o.down || 0) * 8, 5.5, 6.5, '#17101f', 0, 8);
    if (o.lash) line([s * 38, -20, s * 46, -28], 4, '#17101f');
    const m = o.mood || 0; line([s * 38, -42 - m * (m > 0 ? 6 : 1), s * 8, -42 - m * (m > 0 ? 7 : 10)], 6, o.brow);
  }
  if (o.nose) { oval(0, 9, 13, 12, '#e8433f', 0, 10); const d = (T * 34) % 40; oval(5, 20 + d, 4, 6, '#a9dcf2', 0, 7); } else line([0, 2, 5, 11, -2, 12], 3, shade(skin));
  const m = o.mouth || 0, y = 34;
  if (m > .12) { oval(0, y, 13 + m * 5, 4 + m * 15, '#5a1720', 0, 12); box(-9 - m * 2, y - 3 - m * 12, 18 + m * 4, 4 + m * 3, '#fff', 0); if (m > .45) oval(0, y + 8 * m, 9, 5, '#e0616b', 0, 8); }
  else { const q = (o.mood || 0) * 9; if (q > 5) cut([-22, y - 5, 0, y - 1, 22, y - 5, 13, y + 9, 0, y + 13, -13, y + 9], '#fff', 0); line([-22, y - q * .6, 0, y + q * .7, 22, y - q * .6], 5, '#8a3038'); }
  if (o.tongue) cut([-8, y + 2, 10, y + 2, 34, y + 20, 30, y + 34, 10, y + 26], '#e0616b');
  if (o.hair && HAIR[o.hair]) HAIR[o.hair]();
  if (o.hat && HATS[o.hat]) HATS[o.hat](o);
}

/* The rain cloud: never speaks, never leaves. o: x y s mood look wide hat gold drip plaster hold */
function cloud(o) {
  const a = o.gold ? '#ffd98a' : '#8c9bb5', b = o.gold ? '#fff0c4' : '#a9b7cd', dy = osc(.35, 1) * 8;
  at(o.x, o.y + dy, osc(.25) * 3 + (o.tilt || 0), o.s || 1, () => {
    if (o.drip !== 0) for (let i = 0; i < 9; i++) { const q = (T * 230 + hash(i) * 150) % 150; line([-64 + i * 16, 34 + q, -67 + i * 16, 50 + q], 4, o.gold ? '#ffb02e' : '#6cb6ea'); }
    oval(-52, 8, 44, 34, a); oval(52, 8, 46, 34, a); oval(-22, -22, 44, 42, b); oval(28, -16, 40, 38, b); oval(0, 14, 72, 32, b, 0);
    const shut = o.lids || hash(Math.floor(T * 1.8) + 40) > .92;
    for (const s of [-1, 1]) { oval(s * 19 + (o.look || 0) * 6, -4, 11, shut ? 2 : 13 * (o.wide || 1), '#fff', 0, 11); if (!shut) oval(s * 19 + (o.look || 0) * 11, -2, 5, 6, '#17101f', 0, 8); }
    oval(-40, 14, 9, 6, '#f2a5b5', 0, 8); oval(40, 14, 9, 6, '#f2a5b5', 0, 8); const m = (o.mood ?? .8) * 8; line([-13, 18 - m * .4, 0, 18 + m * .6, 13, 18 - m * .4], 4, '#2b3444');
    if (o.hat) at(0, 26, 0, .72, HATS[o.hat]);
    if (o.plaster) at(34, -36, -24, 1, () => { box(-24, -8, 48, 16, '#f0c9a0', 2); box(-8, -8, 16, 16, '#fbe6cc', 0); });
    if (o.hold) o.hold();
  });
}
function rain(n = 80, col = 'rgba(214,232,246,.75)', wind = 5) { for (let i = 0; i < n; i++) { const x = L + hash(i) * 2080, y = (hash(i + 50) * 760 + T * (760 + hash(i + 9) * 300)) % 760 - 20; line([x, y, x - wind, y + 22], 2, col); } }
function splashes(y0, y1, n = 26) { for (let i = 0; i < n; i++) { const k = (T * 1.6 + hash(i)) % 1, x = L + hash(i + Math.floor(T * 1.6 + hash(i)) * 7) * 2080, y = y0 + hash(i + 31) * (y1 - y0); c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(x, y, 4 + k * 20, 2 + k * 6, 0, 0, TAU); c.lineWidth = 2; c.strokeStyle = '#d7ebf7'; c.stroke(); } c.globalAlpha = 1; }
function steak(x, y, s, o = {}) { at(x, y, o.tilt || 0, s, () => { cut([-58, 6, -52, -20, -20, -32, 22, -28, 54, -14, 58, 8, 28, 22, -22, 24], o.fancy ? '#c43a4c' : '#6e3420'); if (o.fancy) { for (let i = 0; i < 9; i++) { const u = -42 + i * 10; line([u, -18 + hash(i) * 8, u + 8, -4 + hash(i + 4) * 8, u + 2, 14 - hash(i + 8) * 6], 3.5, '#ffe3dc'); } cut([-58, 6, -52, -20, -20, -32, 22, -28, 20, -22, -18, -25, -46, -15, -51, 6], '#fff0e6', 0); } else for (let i = 0; i < 4; i++) line([-34 + i * 20, -20, -44 + i * 20, 14], 6, '#43190d'); }); }
function cow(x, y, s, o = {}) { at(x, y, o.tilt || 0, s, () => { if (o.halo) { c.beginPath(); c.ellipse(78, -148, 34, 10, 0, 0, TAU); c.lineWidth = 8; c.strokeStyle = '#ffd04a'; c.stroke(); cut([-20, -80, -70, -160 + osc(2) * 16, -110, -130 + osc(2) * 16, -60, -70], '#fff'); } for (const q of [-58, -30, 26, 50]) box(q, -34, 16, 36, '#2a2230'); cut([-80, -30, -84, -88, -50, -104, 50, -100, 70, -70, 64, -28], '#2a2230'); oval(-30, -72, 20, 15, '#fff', 0); oval(24, -58, 16, 13, '#fff', 0); cut([44, -86, 52, -130, 106, -130, 112, -92, 84, -74], '#2a2230'); oval(88, -86, 28, 18, '#f0a9ae'); oval(80, -87, 4, 5, '#8a3a48', 0, 7); oval(97, -87, 4, 5, '#8a3a48', 0, 7); oval(68, -114, 9, 10, '#fff', 0, 9); oval(93, -114, 9, 10, '#fff', 0, 9); oval(70, -112, 4, 5, '#17101f', 0, 7); oval(95, -112, 4, 5, '#17101f', 0, 7); cut([50, -128, 40, -150, 60, -134], '#f7efe0'); cut([102, -132, 116, -152, 112, -126], '#f7efe0'); }); }
const candle = (x, y, s = 1) => at(x, y, 0, s, () => { box(-9, -60, 18, 60, '#fff7e2'); flame(0, -58, .36); });
const plate = (x, y, w = 62) => { oval(x, y, w, 13, '#fff', 4, 20); oval(x, y - 2, w * .7, 8, '#e6e9ef', 0, 18); };
function pigeon(x, y, s = 1, o = {}) { // struts as if it owns the place, which it does
  const k = o.still ? 0 : Math.floor(T * 6) % 2;
  at(x, y, 0, s, () => {
    line([-6, -6, -12 + k * 10, 14, -2 + k * 10, 14], 4, '#e8734a'); line([10, -6, 16 - k * 10, 14, 26 - k * 10, 14], 4, '#e8734a');
    cut([-62, -18, -34, -42, 10, -50, 34, -32, 28, -8, -6, 2, -36, -10], '#93a0b8'); cut([-36, -30, 2, -40, 14, -20, -18, -10], '#6c7890', 0);
    at(k * 9 + (o.turn || 0), 0, 0, 1, () => { cut([10, -38, 14, -72, 28, -88, 46, -82, 48, -62, 34, -30], '#7f8ca6'); line([18, -52, 38, -48], 7, '#58b89a'); cut([46, -80, 66, -72, 46, -66], '#f2b632', 0); oval(36, -74, 7, 7, '#fff', 0, 8); oval(37 + (o.look || 0) * 2, -74, 3, 3.5, '#17101f', 0, 6); });
  });
}
function taxi(x, y) { // empty. Well, nearly
  at(x, y + osc(3) * 2, 0, 1, () => {
    cut([-196, -22, -200, -92, -152, -104, -112, -176, 64, -176, 118, -104, 186, -94, 200, -22], '#f2c230', 7);
    cut([-140, -106, -100, -164, -12, -164, -12, -106], '#ffe9a8', 0); cut([4, -106, 4, -164, 56, -164, 98, -106], '#39486a', 0);
    clipTo(-140, -164, 128, 58, () => pigeon(-92, -98, .66, { still: 1, look: 1 }));
    for (let i = 0; i < 9; i++) box(-180 + i * 42, -84, 21, 13, i % 2 ? '#fff' : '#17121f', 0);
    box(-36, -204, 72, 30, '#17121f', 3); txt('TAXI', 0, -188, 24, '#ffe14a'); oval(192, -70, 9, 9, '#fff3c0', 0, 8); glow(240, -66, 90, '255,243,192', .5);
    for (const w of [-118, 122]) { oval(w, -20, 36, 36, '#17121f', 4, 16); at(w, -20, T * 500, 1, () => { oval(0, 0, 17, 17, '#c3cad4', 0, 10); box(-3, -16, 6, 32, '#8d97a5', 0); }); }
  });
}
const suitcase = (x, y, col, s = 1) => at(x, y, 0, s, () => { line([-14, -96, -14, -122, 14, -122, 14, -96], 6, '#33323d'); box(-42, -100, 84, 92, col, 5); for (let i = -1; i <= 1; i++) box(i * 22 - 3, -94, 6, 80, 'rgba(0,0,0,.16)', 0); oval(-28, -4, 7, 7, '#17121f', 0, 8); oval(28, -4, 7, 7, '#17121f', 0, 8); });

/* ---------- Scenes. G holds everything the story is allowed to move ---------- */
const G = { scene: 'square', p: {}, a: {}, mouth: {}, talk: null };
const whereIs = k => G.a[k]?.x ?? WHO[k]?.x;
function act(k, base) { // whoever is not talking looks at whoever is, unless the story has pointed their eyes somewhere
  const a = G.a[k]; if (!a || a.hide) return; const o = { ...base, ...a, mouth: G.mouth.all !== undefined ? G.mouth.all : G.mouth[k] || 0 }, x = whereIs(G.talk);
  if (o.look === undefined && x !== undefined && G.talk !== k) o.look = Math.sign(x - o.x) * .7; return o;
}
const fam = (extra = {}) => { for (const k of ['jack', 'sarah', 'dave']) { const a = act(k, { ...WHO[k], ...extra }); if (a) person(a); } };
const theCloud = (base = {}) => { const a = act('cloud', { x: 800, y: 170, ...base }); if (a) cloud(a); };
const wall = (col, floor, fy = 540) => { box(L, -20, R - L, fy + 40, col, 0); box(L, fy, R - L, 200, floor, 0); };
const hills = (col, y, amp, seed, step = 170) => { const p = [L, 740]; for (let i = 0; i <= 2080 / step; i++) p.push(L + i * step, y - hash(seed + i) * amp); p.push(R, 740); cut(p, col, 6); };
const clipTo = (x, y, w, h, f) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); f(); c.restore(); };
const pane = (x, y, w, h, sky, inside) => { box(x - 14, y - 14, w + 28, h + 28, '#f4ead4', 5); box(x, y, w, h, sky, 0); clipTo(x, y, w, h, () => { inside && inside(); rain(130, 'rgba(225,240,250,.7)'); }); box(x + w / 2 - 6, y, 12, h, '#f4ead4', 0); };
const fir = (x, y, s, white = .8) => at(x, y, 0, s, () => { box(-8, -20, 16, 24, '#4b3a34', 0); for (let i = 0; i < 4; i++) { const w = 74 - i * 16, q = -16 - i * 44; cut([-w, q, 0, q - 78, w, q], '#33564f', 3); cut([-w * .9, q - 6, -w * .3, q - 46, 0, q - 78, w * .4, q - 42, w * .9, q - 6, w * .3, q - 20, -w * .2, q - 12], `rgba(255,255,255,${white})`, 0); } });

function cracow() { // St Mary's, with its two towers that never agreed on a height, and the Cloth Hall
  const lit = '#ffd88a';
  box(150, 170, 96, 420, '#b65a43', 6); cut([140, 170, 198, 20, 256, 170], '#3f6b63'); oval(198, 20, 8, 12, '#ffd04a'); box(330, 240, 96, 350, '#b65a43', 6); cut([324, 240, 378, 150, 432, 240], '#3f6b63'); cut([246, 330, 288, 230, 330, 330], '#8f4433'); box(246, 330, 84, 260, '#a34f3b', 0); cut([262, 590, 262, 500, 288, 466, 314, 500, 314, 590], '#3a2430', 0);
  for (let i = 0; i < 4; i++) { cut([180, 262 + i * 76, 180, 232 + i * 76, 198, 216 + i * 76, 216, 232 + i * 76, 216, 262 + i * 76], lit, 0); if (i) cut([360, 262 + i * 76, 360, 232 + i * 76, 378, 216 + i * 76, 396, 232 + i * 76, 396, 262 + i * 76], lit, 0); }
  box(560, 330, 760, 260, '#d9bf88', 6); box(550, 312, 780, 24, '#b08e52'); for (let i = 0; i < 13; i++) cut([560 + i * 60, 312, 575 + i * 60, 274, 590 + i * 60, 312], '#d9bf88'); for (let i = 0; i < 7; i++) cut([584 + i * 106, 590, 584 + i * 106, 470, 622 + i * 106, 426, 660 + i * 106, 470, 660 + i * 106, 590], '#e0a34a', 0);
}
const xmasTree = (x, y, s) => at(x, y, 0, s, () => { box(-14, -40, 28, 40, '#6b4a30'); for (let i = 0; i < 4; i++) cut([-110 + i * 24, -36 - i * 66, 0, -150 - i * 66, 110 - i * 24, -36 - i * 66], i % 2 ? '#2c7a52' : '#23643f'); star(0, -352, 26, '#ffd04a'); for (let i = 0; i < 12; i++) oval((hash(i) - .5) * (150 - Math.floor(i / 3) * 36), -60 - Math.floor(i / 3) * 66, 8, 8, ['#ff5a4f', '#ffd04a', '#6cc4ff'][(i + Math.floor(T * 2)) % 3], 2, 8); });
function wetGround(y, col, hi) { box(L, y, R - L, 200, col, 5); for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(L + hash(i) * 2080, y + 20 + hash(i + 7) * 110, 60 + hash(i + 2) * 60, 7, 0, 0, TAU); c.fillStyle = hi; c.fill(); } splashes(y + 10, 715); }
/* The bed, with somebody in it if p.inbed says so */
function bed(p) {
  box(900, 330, 420, 220, '#7a4b35', 6); box(930, 470, 420, 150, '#fff', 5); for (let i = 0; i < 4; i++) at(985 + (i % 2) * 74, 470 - Math.floor(i / 2) * 26, -4 + i * 3, 1, () => cut([-46, 20, -50, -18, 0, -26, 50, -18, 46, 20, 0, 26], i > 1 ? '#fff' : '#e8eef7'));
  if (p.inbed) { const j = act('jack', { ...WHO.jack }); at(1000, 470, -78 + osc(.3) * 2, .92, () => person({ ...WHO.jack, ...G.a.jack, x: 0, y: 190, headOnly: true, mouth: j ? j.mouth : G.mouth.jack || 0, hide: 0 })); cut([1060, 440, 1350, 430, 1370, 610, 1030, 616, 1040, 500], '#3f7fa8', 6); for (let i = 0; i < 4; i++) line([1090 + i * 66, 446, 1080 + i * 70, 606], 5, '#5f9fc8'); } else { cut([1080, 462, 1350, 456, 1370, 610, 1050, 616], '#3f7fa8', 6); for (let i = 0; i < 4; i++) line([1110 + i * 62, 468, 1100 + i * 66, 606], 5, '#5f9fc8'); }
}

const SCENES = {
  arrivals() {
    const p = G.p; wall('#cfe0e8', '#8fa3ad', 560); pane(150, 120, 420, 250, '#7d92aa', () => { hills('#6a7f97', 380, 40, 3, 90); cut([190, 330, 240, 300, 470, 300, 540, 326, 470, 346, 230, 346], '#f7efe0', 3); cut([215, 306, 196, 250, 226, 250, 262, 304], '#ff7a2e', 2); });
    box(620, 90, 560, 84, '#1f3f74', 6); txt('KRAKÓW AIRPORT', 900, 134, 58, '#fff7e2'); at(760, 230, -2, 1, () => { box(-110, -34, 220, 62, '#ffd04a', 4); txt('NO QUEUES', 0, -2, 40); });
    for (let i = 0; i < 5; i++) { const x = 40 + i * 110; line([x, 560, x, 470], 8, '#5a6a74'); oval(x, 468, 9, 7, '#5a6a74', 0); if (i) line([x - 110, 478, x - 55, 492, x, 478], 7, '#d92f3d'); }
    box(860, 470, 900, 96, '#3a4550', 6); box(860, 456, 900, 22, '#59656f', 3); for (let i = 0; i < 9; i++) { const x = 870 + (i * 110 + T * 46) % 900; line([x, 458, x + 8, 476], 3, '#76838e'); }
    if (p.belt !== undefined) { suitcase(p.belt - 210, 462, '#c8743b', .9); suitcase(p.belt + 170, 462, '#4fa58f', .8); const a = act('cloud', { x: p.belt, y: 392, s: .85, hold: () => suitcase(84, 86, '#ffd04a', .4) }); if (a) cloud(a); } else theCloud();
    if (p.bags) { suitcase(415, 668, '#d9707f'); suitcase(870, 672, '#3d6fb5'); } fam(); if (p.wet) { rain(p.wet * 90); splashes(610, 710); }
  },

  hotel() {
    const p = G.p; wall(p.sick ? '#6f8a90' : '#c98b5f', '#7b4a3a'); for (let i = 0; i < 18; i++) box(L + i * 120, 0, 5, 540, 'rgba(255,255,255,.12)', 0); box(L, 520, R - L, 22, '#8a5138');
    pane(330, 110, 380, 270, '#5a6f92', () => { hills('#43587a', 330, 60, 9, 60); for (let i = 0; i < 14; i++) box(336 + i * 27, 296 + hash(i) * 26, 9, 10, '#ffd88a', 0); box(330, 344, 380, 60, '#6d8fb3', 0); const a = act('cloud', { x: 600, y: 210, s: .8 }); if (a) cloud(a); });
    cut([300, 80, 372, 80, 352, 400, 296, 420], '#a8323f'); cut([740, 80, 668, 80, 688, 400, 744, 420], '#a8323f'); box(286, 66, 468, 20, '#ffd04a', 4);
    at(820, 0, osc(.2) * 2, 1, () => { line([0, -10, 0, 90], 4, '#5f3a2a'); for (let i = -2; i <= 2; i++) { line([0, 90, i * 34, 124 - Math.abs(i) * 6], 5, '#ffd04a'); oval(i * 34, 132 - Math.abs(i) * 6, 10, 13, '#fff3c0', 0); } }); glow(820, 130, 330, '255,226,150', .3);
    bed(p); if (p.sick) for (let i = 0; i < 9; i++) cut([700 + hash(i) * 210, 700, 690 + hash(i) * 210, 682 - (i % 3) * 8, 712 + hash(i) * 210, 676 - (i % 3) * 8, 730 + hash(i) * 210, 698], '#fff', 3);
    fam();
  },

  mine() {
    const p = G.p; wall('#3b3a4c', '#8f97a8', 560); for (let k = 0; k < 3; k++) { const q = [L, -20]; for (let i = 0; i < 24; i++) q.push(L + i * 92, 60 + k * -18 + hash(i + k * 50) * (150 - k * 30)); q.push(R, -20); cut(q, ['#6c7286', '#858ca0', '#a5acbe'][k]); }
    for (let i = 0; i < 26; i++) { const x = L + hash(i + 20) * 2080, y = 180 + hash(i + 60) * 340; cut([x, y, x + 30, y - 14, x + 52, y + 8, x + 24, y + 22], ['#5a5f74', '#777e93'][i % 2], 2); }
    glow(640, 160, 560, '255,226,150', .42); line([640, -20, 640, 90], 6, '#c9cfdd'); at(640, 110, osc(.2) * 3, 1, () => { cut([-150, 0, 150, 0, 90, 34, -90, 34], '#eef1f8'); for (let i = 0; i < 7; i++) { cut([-138 + i * 46, 30, -128 + i * 46, 66 + (i % 2) * 16, -118 + i * 46, 30], '#fff'); box(-134 + i * 46, -24, 9, 24, '#fff', 1); cut([-137 + i * 46, -24, -129.5 + i * 46, -46 - osc(3, i) * 4, -122 + i * 46, -24], '#ffd04a', 0); } });
    box(L, 556, R - L, 14, '#c4cbda'); at(1000, 560, 0, 1, () => { box(-70, -40, 140, 60, '#c9d0de', 5); txt('SALT', 0, -8, 30, '#6c7286'); }); at(1000, 520, 0, .8, () => person({ x: 0, y: 0, skin: '#dfe4ee', coat: '#cfd6e4', legs: '#c1c9d9', brow: '#a9b2c5', mood: p.lick ? -1 : -.2, look: p.lick ? -1 : -.5, wide: p.lick ? 1.35 : 1, lids: 0, id: 8, front: () => {} })); cut([336, 640, 340, 330, 300, 250, L, 200, L, 740, 330, 740], '#a5acbe', 6);
    theCloud({ hat: 'helmet', x: 850, y: 270, s: .8 }); fam({ hat: 'helmet' });
  },

  square() {
    const p = G.p; box(L, -20, R - L, 780, '#56688f', 0); hills('#465880', 470, 60, 4); if (p.clear) { box(L, -20, R - L, 330, '#2b3566', 0); for (let i = 0; i < 40; i++) star(L + hash(i) * 2080, hash(i + 8) * 300, 5, '#fff7c9', 4); hills('#2b3566', 380, 60, 4); } cracow(); wetGround(580, '#6f7f9e', 'rgba(255,216,138,.35)'); xmasTree(1030, 622, 1.1);
    for (const [x, a, s] of [[60, '#d92f3d', 'HATS'], [1240, '#2c7a52', 'MORE HATS']]) { box(x - 110, 400, 220, 200, '#7c4a2c', 5); box(x - 100, 420, 200, 84, '#ffcf73', 0); for (let i = 0; i < 6; i++) cut([x - 130 + i * 43, 350, x - 87 + i * 43, 350, x - 85 + i * 43, 404, x - 107 + i * 43, 418, x - 129 + i * 43, 404], i % 2 ? a : '#fff'); txt(s, x, 552, 30, '#fff'); }
    bulbs(L, R, 60, 50, 32); theCloud(); fam(); if (!p.dry) rain(110);
  },

  frog() { // the corner shop
    const p = G.p; box(L, -20, R - L, 780, '#6b6460', 0); for (let r = 0; r < 12; r++) for (let i = 0; i < 26; i++) if (hash(r * 31 + i) > .35) box(L + i * 84 + (r % 2) * 40, -10 + r * 28, 78, 23, ['#8d8079', '#7c706a', '#9a8d84'][Math.floor(hash(r * 7 + i) * 3)], 0);
    for (const x of [200, 560, 960, 1320]) { box(x - 110, 10, 220, 170, '#d9d2c4', 5); box(x - 96, 24, 192, 142, '#a9bccb', 0); box(x - 4, 24, 8, 142, '#d9d2c4', 0); }
    box(L, 330, R - L, 260, '#3a3638', 0); box(690, 236, 420, 104, '#1f7a3f', 7); txt('zabka', 900, 280, 84, '#e4ff3a'); oval(808, 244, 7, 7, '#e4ff3a', 0, 9); { c.beginPath(); c.moveTo(850, 318); c.quadraticCurveTo(900, 340, 950, 318); c.lineWidth = 8; c.strokeStyle = '#e4ff3a'; c.stroke(); }
    box(880, 370, 260, 220, '#ffe9a8', 4); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) box(890 + i * 27, 392 + r * 62, 18, 34, ['#d92f3d', '#4fa58f', '#3d6fb5', '#f2b632'][(i + r) % 4], 0); box(300, 370, 300, 220, '#ffe9a8', 4); for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) box(312 + i * 28, 392 + r * 62, 18, 34, ['#f2b632', '#d92f3d', '#4fa58f'][(i * 2 + r) % 3], 0);
    wetGround(590, '#77757c', 'rgba(228,255,58,.22)'); theCloud(); fam();
    if (p.dog) { const d = G.a.dave; at((d?.x ?? 640) + 4, 610, 0, 1 + .06 * Math.max(0, osc(.8)), () => { cut([-30, 60, -34, -40, 34, -40, 30, 60], '#c99a63', 6); cut([-28, -34, -26, -74, 26, -74, 28, -34], '#fbf0d8', 3); line([-14, -60, 14, -64], 4, '#c98f4e'); oval(0, -84, 17, 26, '#b85a38'); if (p.dog !== 2) { oval(-20, -72, 10, 13, '#d92f3d'); oval(-22, -56 + (T * 12 % 14), 6, 10, '#d92f3d', 0); } if (p.dog !== 1) line([-8, -98, 4, -90, -4, -82, 8, -74], 6, '#f2b632'); oval(-32, 10, 15, 13, '#f3bf9b'); oval(32, 22, 15, 13, '#f3bf9b'); }); }
    if (p.sauce) { const x = (G.a.dave?.x ?? 640); oval(x + 30, 480, 12, 10, '#d92f3d', 0); oval(x - 36, 452, 9, 8, '#f2b632', 0); oval(x - 20, 570, 13, 11, '#d92f3d', 0); oval(x + 120, 660, 40, 9, '#d92f3d', 0); oval(x - 150, 688, 52, 10, '#f2b632', 0); star(980, 440, 30, '#d92f3d', 8); star(390, 300, 26, '#f2b632', 8); } rain(110);
  },

  walk() { // everybody marches on the spot while Kraków goes past
    const p = G.p, s = T * 190, night = p.night, sky = night ? '#2c3560' : '#8495b1'; box(L, -20, R - L, 780, sky, 0);
    const pass = (n, w, sp, f) => { const span = n * w; for (let i = 0; i < n; i++) { const x = R + 200 - ((i * w + s * sp) % span); f(x, i); } };
    pass(12, 220, .22, (x, i) => { const h = 130 + hash(i) * 120; box(x, 470 - h, 180, h + 60, night ? '#232b52' : '#6d7f9e', 0); if (i % 3 === 0) cut([x + 40, 470 - h, x + 90, 330 - h, x + 140, 470 - h], night ? '#1d2548' : '#5d6f8e', 0); });
    pass(11, 260, .62, (x, i) => { const h = 250 + hash(i + 5) * 90, col = ['#c98b5f', '#d9bf88', '#b5695a', '#8fa58a', '#c7a0a0'][i % 5]; box(x, 590 - h, 244, h, col, 5); cut([x - 8, 594 - h, x + 40, 540 - h, x + 204, 540 - h, x + 252, 594 - h], '#5a4048'); for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) box(x + 24 + q * 72, 620 - h + r * 92, 44, 60, hash(i * 9 + r * 3 + q) > (night ? .3 : .6) ? '#ffd88a' : '#dbe6ee', 2); box(x + 90, 520, 56, 74, '#4a3040', 2); if (i % 4 === 1) txt('PIEROGI', x + 122, 500, 34, '#fff7e2'); if (i % 4 === 3) txt('MUSEUM', x + 122, 500, 34, '#fff7e2'); });
    wetGround(590, night ? '#3f4668' : '#7a8597', night ? 'rgba(255,216,138,.25)' : 'rgba(220,236,248,.35)');
    pass(5, 560, 1, (x, i) => { line([x, 612, x, 330], 11, '#2b2f3f'); cut([x - 22, 334, x + 22, 334, x + 30, 280, x - 30, 280], '#ffe6a3'); glow(x, 310, 110, '255,226,150', .35); at(x + 6, 420, 0, 1, () => { cut([-84, -22, 70, -22, 96, 0, 70, 22, -84, 22], '#1f5f8b', 4); txt(['A BIT FURTHER', 'NEARLY THERE', 'NOT THIS ONE', 'KEEP GOING', '12 MINUTES'][(i + (p.sign || 0)) % 5], -2, 0, 23, '#fff'); }); });
    theCloud({ x: 800, y: 170 }); fam({ walk: true, look: .7 }); if (p.pigeon !== undefined) pigeon(p.pigeon, 698, 1.05); if (p.taxi !== undefined) taxi(p.taxi, 744);
    if (p.splash > .02) for (let i = 0; i < 22; i++) { const k = 1 - p.splash, a = -2.6 + hash(i) * 1.5, r = 120 + hash(i + 9) * 330; oval(p.taxi - 150 + Math.cos(a) * r * k, 690 + Math.sin(a) * r * k + k * k * 260, 16 - k * 9, 13 - k * 7, '#d7ebf7', 0, 8); }
    rain(150, 'rgba(214,232,246,.75)', 12);
  },

  shadow() { // everybody is a shadow puppet
    const p = G.p; box(L, -20, R - L, 780, '#e59a3c', 0); glow(640, 330, 720, '255,236,170', .9); for (const x of [120, 1160]) glow(x, 260, 220, '255,250,220', .7);
    SIL = '#1b1020'; box(L, 590, R - L, 200, '#000', 0); for (let i = 0; i < 7; i++) { const x = L + 120 + i * 300; line([x, -20, x, 60 + (i % 2) * 30], 4, '#000'); cut([x - 44, 100 + (i % 2) * 30, x - 20, 58 + (i % 2) * 30, x + 20, 58 + (i % 2) * 30, x + 44, 100 + (i % 2) * 30], '#000', 0); }
    at(872, 610, 0, 1, () => { line([0, 0, 0, -330], 12); line([-40, 0, 0, -40, 40, 0], 10); line([-44, -290, 0, -320, 44, -290], 9); if (!p.noCoat && !p.served) cut([-14, -300, 54, -300, 84, -120, 60, -110, 52, -200, 50, -60, -30, -60, -26, -200, -44, -120, -66, -128], '#000', 0); });
    for (const k of ['sarah', 'jack', 'dave']) { const a = act(k, { ...WHO[k], ...{ x: { sarah: 462, dave: 604, jack: 736 }[k] } }); if (a) person({ ...a, y: 620 - a.mouth * 16, tilt: (a.tilt || 0) + a.mouth * 5 }); }
    box(390, 516, 440, 18, '#000', 0); box(420, 530, 16, 90, '#000', 0); box(784, 530, 16, 90, '#000', 0); cut([520, 516, 526, 470, 512, 440, 552, 440, 538, 470, 544, 516], '#000', 0); if (p.steak) { steak(660, 500, .8); } const a = act('cloud', { x: 215, y: 330, s: .9 }); if (a) cloud(a); SIL = null; candle(740, 516, .8); if (p.steak) for (let i = 0; i < 3; i++) line([630 + i * 26, 470, 636 + i * 26 + osc(.8, i) * 6, 450, 628 + i * 26, 430], 5, 'rgba(255,255,255,.6)');
    if (p.served) at(628, 514 - (1 - p.served) * 60, (1 - p.served) * -8, 1, () => { // one coat, medium rare, in the candlelight
      c.globalAlpha = Math.min(1, p.served * 2); oval(0, 0, 84, 11, '#e9dcc4', 3, 18); cut([-70, -2, -76, -20, -44, -30, -30, -52, 30, -52, 44, -30, 76, -20, 70, -2], '#3d4a66', 3); cut([-30, -52, -12, -40, 0, -50, 12, -40, 30, -52, 22, -62, -22, -62], '#55648a', 0);
      for (let i = -2; i <= 2; i++) line([i * 22, -36, i * 24, -6], 3, '#55648a'); line([0, -62, 0, -76, 10, -84, 16, -76], 4, '#c3cad4'); oval(-34, -34, 9, 7, '#4fd08b', 0, 7); oval(-26, -40, 7, 6, '#3fae72', 0, 7);
      for (let i = 0; i < 3; i++) line([-26 + i * 26, -70, -20 + i * 26 + osc(.8, i) * 6, -90, -28 + i * 26, -110], 5, 'rgba(255,255,255,.6)'); c.globalAlpha = 1; });
  },

  sioux() { // Christmas night, wild west of Kraków
    const p = G.p; wall('#8a5230', '#4a2a1c'); for (let i = 0; i < 12; i++) box(L, i * 46, R - L, 5, '#6e3e22', 0); bulbs(L, R, 40, 44, 30); at(250, 220, T * 6, 1, () => { for (let i = 0; i < 4; i++) at(0, 0, i * 45, 1, () => box(-84, -6, 168, 12, '#d9a066', 0)); c.beginPath(); c.arc(0, 0, 88, 0, TAU); c.lineWidth = 16; c.strokeStyle = '#d9a066'; c.stroke(); });
    pane(684, 120, 236, 200, '#3a4a70', () => { const a = act('cloud', { x: 802, y: 206, s: .72, hat: 'cowboy' }); if (a) cloud(a); }); at(505, 150, -2, 1, () => { box(-140, -44, 280, 84, '#e2b56b', 6); txt('STEAK', 0, -2, 76, '#5a2413'); });
    at(1080, 230, 3, 1, () => { box(-84, -110, 168, 220, '#f1dfb6', 5); txt('WANTED', 0, -80, 38, '#5a2413'); cow(-14, 50, .62); txt('MEDIUM RARE', 0, 84, 24, '#5a2413'); });
    const cactus = x => at(x, 560, 0, 1, () => { box(-14, -150, 28, 150, '#3f8f5b'); line([-14, -70, -48, -70, -48, -112], 20, '#3f8f5b'); line([14, -90, 46, -90, 46, -130], 20, '#3f8f5b'); }); cactus(1130); cactus(110); fam({ hat: 'cowboy', y: 640 });
    box(330, 530, 620, 24, '#d9a066', 6); cut([350, 554, 930, 554, 910, 740, 370, 740], '#a8683c'); for (const x of [470, 640, 810]) { plate(x, 524); if (p.food) steak(x, 512, .8); } candle(556, 528, .8); candle(728, 528, .8);
    if (p.dream) dream(p.dream);
  },

  car() { // the hire car, rain, and something in the mirror
    const p = G.p; box(L, -20, R - L, 780, '#7488a5', 0); hills('#64789a', 400, 120, Math.floor(T * .2) + 3, 200); const s = T * 420; for (let i = 0; i < 12; i++) { const x = R + 200 - ((i * 210 + s * .5) % 2520); fir(x, 520, .7 + hash(i) * .4, .15); }
    box(L, 520, R - L, 220, '#4a5262', 0); for (let i = 0; i < 10; i++) box(R + 100 - ((i * 240 + s * 1.4) % 2400), 676, 120, 10, '#e9edf2', 0); theCloud({ x: 455, y: 236, tilt: 14 });
    at(660, 650 + osc(3) * 3, osc(1.4) * .6, 1, () => {
      cut([-330, -50, -336, -150, -290, -176, -214, -300, 150, -300, 236, -184, 330, -160, 344, -50], '#e8ecf1', 8); cut([-262, -180, -204, -282, 140, -282, 212, -180], '#48617f', 0); clipTo(-262, -300, 480, 122, () => { for (const [k, x] of [['jack', -150], ['sarah', -10], ['dave', 124]]) { const a = act(k, WHO[k]); if (a) person({ ...a, x, y: -30, s: .84, look: a.look ?? .5 }); } });
      line([-88, -290, -80, -60], 12, '#e8ecf1'); line([56, -290, 62, -60], 12, '#e8ecf1'); line([-320, -112, 330, -108], 4, '#c3cad4'); box(-60, -140, 34, 9, '#aab3bf', 0); box(84, -140, 34, 9, '#aab3bf', 0); oval(326, -126, 15, 13, '#ffe28a', 0); box(-338, -136, 16, 28, '#d92f3d', 0);
      for (const x of [-210, 214]) { oval(x, -44, 62, 60, '#17121f', 5, 20); at(x, -44, T * 700, 1, () => { oval(0, 0, 32, 32, '#c3cad4', 0, 14); for (let i = 0; i < 5; i++) at(0, 0, i * 72, 1, () => box(-4, -30, 8, 30, '#8d97a5', 0)); }); }
      for (let i = 0; i < 5; i++) { const q = (T * 3 + i / 5) % 1; oval(-270 - q * 130, -10 - q * 34, 12 * (1 - q) + 3, 7, 'rgba(214,232,246,.8)', 0, 8); } }); rain(170, 'rgba(214,232,246,.75)', 16);
  },

  mountain() { // exactly the view in the photo: none
    const p = G.p; box(L, -20, R - L, 780, '#c9ced8', 0); oval(1010, 90, 13, 13, '#fff', 0); glow(1010, 90, 200, '255,255,255', .7); hills('#bcc3cf', 520, 70, 6, 260); c.globalAlpha = .55; for (let i = 0; i < 12; i++) fir(L + i * 190 + hash(i) * 80, 560, .7 + hash(i + 3) * .5, .9); c.globalAlpha = 1; for (const [x, s] of [[150, 1.15], [280, .9], [1000, 1.25], [1130, 1], [1290, 1.2], [-60, 1.1]]) fir(x, 600, s, .9);
    cut([850, 600, 850, 480, 960, 400, 1160, 500, 1160, 600], '#3a4050', 5); cut([826, 492, 956, 380, 1190, 496, 1190, 520, 958, 410, 836, 512], '#fff', 3); box(L, 590, R - L, 200, '#f4f7fb', 0);
    theCloud({ x: 790, y: 190 }); const rail = '#8f4a2c'; box(L, 520, R - L, 34, rail, 5); cut([L, 522, L, 508, 0, 512, 400, 505, 800, 512, R, 506, R, 522], '#fff', 0); box(L, 640, R - L, 24, rail, 4); for (let i = 0; i < 17; i++) { const x = L + i * 128; line([x, 552, x + 60, 644], 12, rail); line([x + 120, 552, x + 62, 644], 12, rail); line([x + 90, 556, x + 92, 610], 3, '#ffd88a'); oval(x + 92, 612, 5, 6, '#ffd04a', 0, 7); } box(250, 490, 48, 200, shade('#8f4a2c'), 5); box(244, 480, 60, 14, '#fff', 0);
    fam({ y: 690 }); snow(p.dry ? 0 : 90);
    if (p.photo) { const k = p.photo; for (const q of [[L, -20, R - L, 70 * k + 20], [L, 690 - 60 * k, R - L, 200]]) box(...q, '#fffdf6', 0); txt('The view.', 640, 676, 52 * k, '#2b3444'); } if (p.flash > .01) { c.globalAlpha = p.flash; box(L, -20, R - L, 780, '#fff', 0); c.globalAlpha = 1; }
  },

  pool() {
    const p = G.p; box(L, -20, R - L, 780, '#3c4d7c', 0); for (const [x, h, w] of [[100, 330, 330], [560, 400, 380], [1050, 350, 380], [1450, 380, 330], [-250, 360, 330]]) { cut([x - w, 480, x, 480 - h, x + w, 480], '#2b3a63', 6); cut([x - w * .3, 480 - h * .7, x, 480 - h, x + w * .3, 480 - h * .7, x, 480 - h * .62], '#dfe8f5', 0); }
    box(L, 440, R - L, 50, '#eef3fa', 5); bulbs(L, R, 60, 46, 28); const water = '#3fb8cc'; box(L, 486, R - L, 260, water, 0); const wave = (y, col, ph) => { const q = [L, 740]; for (let i = 0; i <= 40; i++) q.push(L + i * 52, y + osc(.5, i * 1.1 + ph) * 6); q.push(R, 740); cut(q, col, 0); };
    const a = act('cloud', { x: 860, y: 560, s: .8, hat: 'towel', drip: 0 }); if (a) cloud(a); for (const k of ['sarah', 'jack', 'dave']) { const b = act(k, { ...WHO[k], hat: null, skin: '#f5ab8b' }); if (b) person({ ...b, y: 706 + osc(.4, b.id) * 6, coat: k === 'sarah' ? '#1d1f27' : '#f5ab8b', front: null }); }
    wave(588, water, 0); wave(636, 'rgba(255,255,255,.16)', 2); wave(684, 'rgba(255,255,255,.14)', 4); splashes(600, 710, 50); c.globalAlpha = .26; for (let i = 0; i < 12; i++) oval(L + 100 + i * 180 + osc(.15, i) * 30, 560 - (T * 34 + i * 47) % 260, 74, 26, '#fff', 0); c.globalAlpha = 1; rain(120);
  },

  dip() { // the hotel's own pool: four metres long, twelve people deep
    const p = G.p, k = p.squash || 0; wall('#cfe6e1', '#c9b79c', 600); for (let i = 0; i < 27; i++) box(L + i * 80, -20, 3, 620, 'rgba(255,255,255,.5)', 0); for (let i = 1; i < 8; i++) box(L, i * 80, R - L, 3, 'rgba(255,255,255,.5)', 0);
    at(640, 120, -1, 1, () => { box(-190, -56, 380, 112, '#c99a3c', 6); box(-178, -44, 356, 88, '#1f4f5c', 0); txt('POOL', 0, -10, 62, '#fff7e2'); txt('length 4 m', 0, 28, 24, '#ffd88a', 400); });
    for (const x of [200, 1090]) at(x, 600, 0, 1, () => { for (let i = -3; i <= 3; i++) cut([-8, -90, i * 44 - 14, -250 + Math.abs(i) * 26 + osc(.3, i) * 4, i * 50, -236 + Math.abs(i) * 30, 8, -90], i % 2 ? '#2c7a52' : '#3f9a68', 3); cut([-44, 0, -52, -96, 52, -96, 44, 0], '#b5695a'); });
    const water = '#4fc4d4', wave = (y, col, ph) => { const q = [L, 740]; for (let i = 0; i <= 40; i++) q.push(L + i * 52, y + osc(.6, i * 1.3 + ph) * 5); q.push(R, 740); cut(q, col, 0); };
    const skins = ['#f3bf9b', '#d9a07a', '#f7d3b8', '#b97a56', '#e8b08a'], caps = ['#e0333f', '#ffd04a', null, '#3d6fb5', '#fff', null, '#4fd08b', '#ff8a3d', '#a45bff'], hairs = ['short', 'long', 'fringe'];
    const stranger = (x, y, s, i) => person({ x: x - k * (14 + i * 3), y: y + osc(.4, i) * 4, s, skin: skins[i % 5], coat: skins[i % 5], legs: '#17181f', brow: '#4a3a2e', id: 20 + i, hat: caps[i] ? 'cap' : null, cap: caps[i], hair: caps[i] ? null : hairs[i % 3], mood: -.3 + hash(i) * .5 - k * .5, look: k ? 1 : (hash(i + 3) - .5) * 1.6, lids: i === 4 && !k, wide: 1 + k * .25, tilt: -k * (5 + i % 3 * 3) });
    box(356, 452, 568, 160, '#fff', 5); clipTo(372, -20, 536, 760, () => {
      box(372, 466, 536, 200, water, 0); [430, 545, 660, 775, 868].forEach((x, i) => stranger(x, 590, .78, i)); wave(500, water, 0);
      [418, 572, 708, 852].forEach((x, i) => stranger(x, 640, .88, i + 5)); line([616 - k * 34, 474, 630 - k * 34, 396, 622 - k * 34, 372], 9, '#ff8a3d'); wave(534, water, 2);
      if (p.cloudIn) { const a = act('cloud', { x: 850, y: 470, s: .8, hat: 'towel', drip: 0 }); if (a) cloud(a); }
      for (const w of ['sarah', 'jack', 'dave']) { const b = act(w, { ...WHO[w], hat: null, skin: '#f5ab8b' }); if (b) person({ ...b, y: 700 + osc(.4, b.id) * 4, coat: w === 'sarah' ? '#1d1f27' : '#f5ab8b', front: null }); }
      wave(576, water, 4); wave(590, 'rgba(255,255,255,.2)', 1); });
    const fly = p.duck || 0; // the duck is launched, and lands on Dave
    at(452 + fly * 180, 572 + osc(.6) * 4 * (1 - fly) - fly * 142 - Math.sin(fly * Math.PI) * 260, fly * 720, 1, () => { oval(0, 0, 24, 16, '#ffd04a', 3); oval(16, -18, 13, 12, '#ffd04a', 0); cut([26, -20, 42, -16, 27, -11], '#ff8a3d', 0); oval(19, -21, 2.5, 3, '#17101f', 0, 6); });
    box(344, 600, 592, 18, '#fff', 4); box(356, 618, 568, 120, '#e3f1ee', 6); for (let i = 1; i < 7; i++) box(356 + i * 81, 618, 3, 120, 'rgba(120,170,165,.4)', 0); line([900, 600, 900, 520, 940, 520, 940, 610], 8, '#c3cad4');
    if (p.spill) { const s = p.spill; for (let i = 0; i < 7; i++) cut([380 + i * 78, 604, 430 + i * 78, 604, 436 + i * 78 + hash(i) * 20, 604 + s * (60 + hash(i + 2) * 70), 386 + i * 78, 604 + s * (40 + hash(i + 5) * 60)], water, 0); c.globalAlpha = s; oval(640, 712, 330, 16, water, 0, 20); c.globalAlpha = 1; }
    if (!p.cloudIn) theCloud({ x: 850, y: 270, s: .8, hat: 'towel' });
  },

  quiet() { // 27 December, morning. One candle, rain, nothing else.
    box(L, -20, R - L, 780, '#20242c', 0); glow(640, 430, 330, '255,205,130', .28); box(L, 600, R - L, 160, '#181b21', 0); at(640, 604, 0, 1.6, () => { box(-15, -74, 30, 74, '#e9e2d0', 0); const w = osc(.7) * 2; cut([-7, -76, -9, -92, w, -114, 9, -92, 7, -76], '#ffcf73', 0); }); rain(46, 'rgba(150,166,184,.35)', 2);
  },

  range() {
    const p = G.p; wall('#5c6650', '#37402f', 560); for (let i = 0; i < 9; i++) box(L + i * 240, 60, 14, 500, '#48513e'); box(L, 40, R - L, 26, '#2b3225');
    (p.targets || []).forEach((t, i) => { const y = t.y + osc(.4, i) * 8; line([t.x, 60, t.x, y - 60], 3, '#241a2e'); at(t.x, y, osc(.3, i) * 3, 1, () => { TARGET[t.kind](); if (t.hit) { const q = ['#ff4fa0', '#4fd08b', '#ffd04a', '#6cc4ff', '#ff8a3d'][i % 5]; star(0, 0, 90, q, 9); txt('BANG', 0, 2, 38, '#241a2e'); } }); });
    box(L, 560, R - L, 26, '#a8683c', 6); theCloud({ x: 790, y: 230, s: .8 }); fam({ y: 660 }); if (p.wetIn) rain(110);
    if (p.gun) at(640, 700, p.aim || 0, 1, () => { box(-9, -250, 18, 130, '#2b2f3a', 4); box(-4, -268, 8, 22, '#2b2f3a', 0); box(-22, -140, 44, 120, '#8a532e', 6); box(-12, -156, 24, 40, '#454c5c', 3); line([-22, -60, -50, 0], 22, '#8a532e'); oval(-22, -96, 19, 17, '#f3bf9b'); oval(20, -44, 19, 17, '#f3bf9b'); if (p.bang > .02) star(0, -290, 60 * p.bang, '#ffd04a', 8); });
  },

  salta() {
    const p = G.p; wall('#5b1f33', '#2f1420'); for (let i = 0; i < 16; i++) box(L + i * 132, 60, 104, 420, '#692a40', 0); box(L, 500, R - L, 14, '#c99a3c', 0); at(640, 120, 0, 1, () => { box(-210, -46, 420, 88, '#1b0d16', 6); txt('SALTA HOUSE', 0, 0, 66, '#ffd88a'); });
    const wx = 530, wy = 190, ww = 220, wh = 200, inWindow = () => { const a = act('cloud', { x: wx + ww / 2, y: wy + 84, s: .72 }); if (a) cloud(a); }; pane(wx, wy, ww, wh, '#26305a', inWindow);
    if (p.quietRain) { box(wx, wy, ww, wh, '#26305a', 0); for (let i = 0; i < 9; i++) star(wx + 10 + hash(i) * (ww - 20), wy + 10 + hash(i + 5) * (wh - 30), 6, '#fff7c9', 4); clipTo(wx, wy, ww, wh, inWindow); box(wx + ww / 2 - 6, wy, 12, wh, '#f4ead4', 0); }
    at(1085, 310, 2, 1, () => { box(-92, -84, 184, 168, '#c99a3c', 6); box(-78, -70, 156, 140, '#f1e4cf', 0); cow(-8, 52, .6, { halo: 1 }); });
    for (const x of [210, 400, 880]) { line([x, -20, x, 110], 4, '#c99a3c'); cut([x - 34, 150, x - 18, 108, x + 18, 108, x + 34, 150], '#ffd88a'); glow(x, 170, 170, '255,216,138', .35); } fam({ y: 640 });
    box(340, 532, 600, 20, '#fff7ee', 6); cut([340, 552, 940, 552, 960, 740, 320, 740], '#efe4da'); candle(556, 530, .8); candle(728, 530, .8); for (const [k, x] of [['sarah', 470], ['dave', 640], ['jack', 810]]) { plate(x, 524, 70); if (p.food && !p['ate' + k]) steak(x, 510, .86, { fancy: 1 }); if (p.lid > .01) at(x, 520 - (1 - p.lid) * 0 - (p.up || 0) * 190, (p.up || 0) * 20, 1, () => { cut([-66, 0, -58, -40, -26, -64, 26, -64, 58, -40, 66, 0], '#c3cad4'); line([-34, -44, -20, -54], 5, '#fff'); oval(0, -70, 9, 9, '#c3cad4'); }); }
    if (p.up && !p.atedave) { for (let i = 0; i < 12; i++) star(400 + hash(i) * 480, 500 - (T * 60 + i * 50) % 220, 9, '#ffd04a', 4); } if (p.dream) dream(p.dream);
  },

  heaven() { // what A5 does to a person
    const cols = ['#ff3f7f', '#ff9a1f', '#ffe14a', '#3fd08b', '#3fa0ff', '#a45bff'], k = Math.floor(T * 3); for (let r = 9; r >= 0; r--) { const q = [], R0 = 130 + r * 118 + (T * 100 % 118); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + T * .25 * (r % 2 ? 1 : -1), z = i % 2 ? R0 : R0 * .82; q.push(640 + Math.cos(a) * z, 380 + Math.sin(a) * z); } cut(q, cols[(r - Math.floor(T * 100 / 118) + 600) % 6], 0); }
    for (let i = 0; i < 5; i++) { const a = T * .55 + i / 5 * TAU; cow(640 + Math.cos(a) * 430, 290 + Math.sin(a) * 170, .72, { halo: 1, tilt: Math.sin(a) * 14 }); } for (let i = 0; i < 9; i++) { const a = -T * .8 + i / 9 * TAU; steak(640 + Math.cos(a) * 270, 330 + Math.sin(a) * 240, .62, { fancy: 1, tilt: T * 90 + i * 40 }); }
    at(640, 150, osc(.6) * 5, 1 + .12 * Math.abs(osc(1.73)), () => { star(0, 0, 124, '#fff7e2', 12); txt('A5', 0, 4, 112, '#d92f3d'); }); theCloud({ x: 860, y: 300, gold: 1, s: .8, wide: 1.3, mood: 1.3 });
    for (const w of ['jack', 'sarah', 'dave']) { const a = act(w, { ...WHO[w], trip: 1, mood: 1 }); if (a) person({ ...a, y: 690 + osc(.6, a.id * 2) * 22, tilt: osc(.5, a.id) * 9, armL: 120 + osc(1.2, a.id) * 26, armR: 120 - osc(1.2, a.id) * 26 }); }
  }
};
function dream(k) { c.globalAlpha = k; box(L, -20, R - L, 780, '#241a46', 0); glow(640, 330, 420, '255,216,138', .8); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + T * .2; cut([640, 340, 640 + Math.cos(a) * 1200, 340 + Math.sin(a) * 1200, 640 + Math.cos(a + .14) * 1200, 340 + Math.sin(a + .14) * 1200], 'rgba(255,226,150,.2)', 0); } oval(640, 440, 210, 42, '#fff'); oval(540, 450, 90, 40, '#fff', 0); oval(740, 450, 90, 40, '#fff', 0); cow(630, 420 + osc(.5) * 8, 1.7, { halo: 1 }); txt('SALTA HOUSE', 640, 560, 72, '#ffd88a'); c.globalAlpha = 1; }
const paperTarget = (col, f) => { box(-78, -62, 156, 124, col, 5); f(); };
const TARGET = {
  rain: () => paperTarget('#fff', () => { at(0, -8, 0, .62, () => cloud({ x: 0, y: 0, drip: 0, mood: -.4, wide: 1.2 })); txt('RAIN', 0, 42, 28, '#1f5f8b'); }),
  feet: () => paperTarget('#ffe9c9', () => { txt('SHORT', 0, -22, 40); txt('WALK', 0, 18, 40); }),
  closed: () => paperTarget('#5b1f33', () => { txt('SORRY', 0, -26, 34, '#ffd88a'); txt('CLOSED', 0, 12, 42, '#fff'); }),
  view: () => paperTarget('#c9ced8', () => txt('THE VIEW', 0, 40, 26, '#5a6470')),
  germ: () => { star(0, 0, 80, '#6fbf5a', 11); oval(0, 0, 50, 48, '#8fd96f', 0); oval(-16, -10, 11, 13, '#fff', 0); oval(16, -10, 11, 13, '#fff', 0); oval(-14, -8, 4, 5, '#17101f', 0, 7); oval(18, -8, 4, 5, '#17101f', 0, 7); line([-14, 18, 0, 26, 14, 18], 5, '#2f5a26'); }
};

let paper;
function drawFrame(ctx, w, h, camX, dpr = 1, shake = 0) {
  c = ctx; const s = Math.max(h / 720, w / (R - L)), top = 720 - h / s, vw = w / s, x = Math.max(L + vw / 2, Math.min(R - vw / 2, vw >= 1280 ? 640 : Math.max(vw / 2, Math.min(1280 - vw / 2, camX))));
  c.setTransform(dpr * s, 0, 0, dpr * s, 0, 0); c.save(); c.translate(vw / 2 - x + (hash(T * 9) - .5) * shake, (hash(T * 7) - .5) * shake - top); SCENES[G.scene](); c.restore();
  if (!paper) { const t = document.createElement('canvas'); t.width = t.height = 256; const k = t.getContext('2d'); for (let i = 0; i < 9000; i++) { k.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.10)'; k.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1); } for (let i = 0; i < 40; i++) { k.strokeStyle = 'rgba(60,40,30,.07)'; k.beginPath(); const a = Math.random() * 256, b = Math.random() * 256; k.moveTo(a, b); k.lineTo(a + Math.random() * 20 - 10, b + Math.random() * 20 - 10); k.stroke(); } paper = t; }
  c.fillStyle = c.createPattern(paper, 'repeat'); c.fillRect(0, 0, vw, 720);
  return { x, s, top };
}
