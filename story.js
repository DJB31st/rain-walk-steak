/* The director: clock, captions, choices, and the holiday itself.
   Test helpers: ?speed=8 fast-forwards, ?auto=0,1,2 makes the choices, ?from=range starts at a chapter. */
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search);
const speed = +Q.get('speed') || 1, auto = Q.has('auto') ? Q.get('auto').split(',').map(Number) : null;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAMES = { dave: 'Dave', sarah: 'Sarah', jack: 'Jack' }, COL = { dave: '#8fc7ff', sarah: '#ffd98a', jack: '#8fe3b0' };

/* ---------- clock ---------- */
let now = 0, last = performance.now(), paused = false, waits = [], tweens = [], skip = null, cam = 640, camT = 640, shake = 0, talker = null, flap = 0;
const wait = ms => new Promise(r => waits.push([now + ms, r]));
const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const to = (o, props, ms, e = ease) => new Promise(r => tweens.push({ o, from: Object.fromEntries(Object.keys(props).map(k => [k, o[k] ?? 0])), props, t0: now, ms, e, r }));
const hop = (a, h = 40) => to(a, { hop: h }, 130).then(() => to(a, { hop: 0 }, 150));
const kick = n => { if (!calm) shake = Math.max(shake, n); };
const cv = $('#cv'), cx = cv.getContext('2d');
let view = { x: 640, s: 1, top: 0, w: 1280 };
function frame(ts) {
  requestAnimationFrame(frame); const dt = Math.min(60, ts - last); last = ts; if (paused) return; now += dt * speed;
  const due = waits.filter(w => w[0] <= now); if (due.length) { waits = waits.filter(w => w[0] > now); due.forEach(w => w[1]()); }
  tweens = tweens.filter(w => { const t = Math.min(1, (now - w.t0) / w.ms); for (const k in w.props) w.o[k] = w.from[k] + (w.props[k] - w.from[k]) * w.e(t); if (t === 1) w.r(); return t < 1; });
  const st = Math.floor(now / 1000 * 12) / 12; if (st !== T) { T = st; boil = calm ? 0 : Math.floor(T * 4) % 3; }
  if (talker) { const l = Sound.loud(); flap = l < 0 ? .25 + .6 * Math.abs(Math.sin(now / 70) * Math.sin(now / 190)) : flap * .45 + l * .55; G.mouth = { [talker]: flap }; }
  cam += (camT - cam) * Math.min(1, dt * speed / 260); shake = Math.max(0, shake - dt * .03);
  const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  view = { ...drawFrame(cx, w, h, cam, d, shake), w };
}

/* ---------- captions, choices, steps ---------- */
const caption = (who, text) => { $('#who').textContent = who; $('#line').textContent = text; $('#live').textContent = who ? `${who}: ${text}` : text; };
const clear = () => { $('#who').textContent = ''; $('#line').textContent = ''; $('#acts').replaceChildren(); };
let home = 640, lean = .45;                       // where the camera rests, and how far it leans towards whoever is talking
async function say(id, gap = 220) {
  const [who, text] = LINES[id]; clear(); caption(NAMES[who], text); $('#who').style.color = COL[who]; camT = home + ((G.a[who]?.x ?? WHO[who].x) - 640) * lean; talker = G.talk = who; flap = 0;
  const d = speed === 1 ? Sound.voice(id) : 0; let cutShort = false;
  await Promise.race([wait(d ? d * 1000 + 60 : 900 + text.length * 52), new Promise(r => skip = () => { cutShort = true; r(); })]);
  skip = null; talker = G.talk = null; G.mouth = {}; if (cutShort) Sound.hush(); else await wait(gap);
}
let asked = 0;
function ask(prompt, opts) {
  clear(); caption('You choose', prompt); $('#who').style.color = '#fff';
  return new Promise(r => {
    opts.forEach((t, i) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { Sound.fx('pop'); $('#acts').replaceChildren(); r(i); }; $('#acts').append(b); });
    if (auto) wait(300).then(() => $('#acts').children[(auto[asked++] || 0) % opts.length]?.click()); else if (matchMedia('(hover:hover)').matches) $('#acts button').focus({ preventScroll: true });
  });
}
const pauseFor = async ms => { await Promise.race([wait(ms), new Promise(r => skip = r)]); skip = null; };
async function shut(on, quiet) { $('#iris').classList.toggle('shut', on); if (on && !quiet) Sound.fx('whoosh'); await wait(520); }
async function card(big, small = '') { $('#card b').textContent = big; $('#card span').textContent = small; $('#live').textContent = `${big}. ${small}`; $('#card').classList.add('on'); await pauseFor(2000); $('#card').classList.remove('on'); }
async function scene(name, p = {}, a = {}, { title, sub, music, amb, cam: x = 640, lean: l = .45, quiet } = {}) {
  clear(); await shut(true, quiet); if (music !== undefined) music ? Sound.play(music) : Sound.stop(); Sound.ambience(amb);
  G.scene = name; G.p = p; G.a = a; G.mouth = {}; home = cam = camT = x; lean = l; if (title) await card(title, sub); await shut(false, quiet);
}
const S = { n: 0 }; let stepFx = 0;
const paint = () => $('#steps b').textContent = Math.round(S.n).toLocaleString('en-GB');
function steps(n, ms = 2500) { $('#steps').hidden = false; to(S, { n }, ms); clearInterval(stepFx); stepFx = setInterval(() => { paint(); if (Math.round(S.n) === n) clearInterval(stepFx); }, 60); }
const all = (d = {}, s = {}, j = {}) => ({ dave: d, sarah: s, jack: j });
const thunder = n => { Sound.fx('thunder'); kick(n || 9); };

/* ---------- the holiday, in the order it happened ---------- */
const TRIP = {
  async arrivals() {
    await scene('arrivals', { bags: 1 }, all({ mood: 1, armL: 90, armR: 90 }, { mood: .6 }, { mood: .1 }), { title: 'Wednesday', sub: '23 December', music: 'polka', amb: 'crowd' }); const { dave: d, sarah: s, jack: j } = G.a, p = G.p;
    await say('a1', 300); Sound.stop(.1); thunder(); p.wet = 1; Sound.ambience('rain'); d.armL = d.armR = 14; d.mood = 0; await wait(900); j.look = -.6; await say('a2'); d.mood = -.5; d.look = .4; await say('a3', 500);
    G.a.cloud = { look: -1, mood: 1 }; p.belt = 1500; d.look = s.look = j.look = 1; Sound.fx('wheels'); to(p, { belt: 985 }, 2300, t => t); home = camT = 800; await wait(2500); s.wide = 1.15; await say('a4'); Sound.fx('boing'); to(p, { belt: 925 }, 900); d.wide = 1.25; await say('a5', 600);
  },
  async hotel() {
    await scene('hotel', {}, { ...all({ mood: .9, look: -.4 }, { mood: 1 }, { mood: .2, look: 1 }), cloud: { mood: .2 } }, { title: 'The hotel', sub: 'lovely, actually', music: 'lounge', amb: 'inside' }); const { dave: d, sarah: s, jack: j } = G.a, p = G.p;
    s.armL = s.armR = 60; await say('h1'); s.armL = s.armR = 14; d.look = 1; d.armR = 80; await say('h2'); d.armR = 14; j.hide = 1; p.inbed = 1; j.mood = .4; Sound.fx('thud'); kick(5); d.look = s.look = 1; home = camT = 800; await wait(500); await say('h3'); await say('h4'); await say('h5', 500); hop(d, 40); d.mood = -.2; await say('h6', 200);
  },
  async mine() {
    await scene('mine', {}, { ...all({ mood: .9 }, { mood: .5 }, {}), cloud: { hide: 1 } }, { title: 'The salt mine', sub: 'a very long way down', music: 'cave', amb: 'cave' }); const { dave: d, sarah: s, jack: j } = G.a;
    steps(9412); await say('m1', 400); Sound.fx('drip'); await wait(400); Sound.fx('drip'); G.a.cloud = { y: -60, look: -1 }; await to(G.a.cloud, { y: 270 }, 900); d.look = s.look = j.look = 1; d.mood = -.6; d.wide = 1.25; await say('m2', 400); s.look = 0; s.mood = -.3; await say('m3', 300);
    const k = await ask('Somebody is going to lick the wall.', ['Dave', 'Jack', 'Sarah']), a = [d, j, s][k], x = a.x ?? WHO[['dave', 'jack', 'sarah'][k]].x; d.wide = 1; d.mood = .4;
    if (k !== 2) { s.x = 505; to(s, { x: 610 }, 500); if (k === 0) { d.x = 640; to(j, { x: 778 }, 10); } } a.x = x; a.walk = 1; a.look = -1; camT = 530; await to(a, { x: 412 }, 900, t => t); a.walk = 0; a.tongue = 1; a.tilt = -13; G.p.lick = 1; Sound.fx('lick'); await wait(1100); a.tongue = 0; a.tilt = 0; a.mood = 1; a.look = .5; await say(['m4', 'm5', 'm6'][k], 500);
  },
  async walkOne() {
    await scene('walk', {}, { ...all({ mood: .9 }, { mood: .1 }, { mood: -.5 }), cloud: { mood: 1, look: -.6 } }, { title: 'Thursday', sub: 'Christmas Eve, on foot', music: 'march', amb: 'rain' });
    steps(24870, 9000); await wait(700); await say('w1'); await say('w2'); await say('w3', 700); G.p.sign = 2; G.a.sarah.mood = -.7; await say('w4'); await say('w5', 500);
    const p = G.p, j = G.a.jack; p.pigeon = 300; Sound.fx('coo'); to(p, { pigeon: 1750 }, 9000, t => t); j.look = -1; j.down = 1; await wait(2300); j.look = 1; j.wide = 1.2; await say('w6', 300); G.a.dave.mood = .5; await say('w7', 900);
  },
  async market() {
    await scene('square', {}, { ...all({ hide: 1 }, { mood: 1, armL: 70, armR: 70, x: 570 }, { mood: 0, x: 720 }), cloud: {} }, { music: 'carols', amb: 'rain' }); const p = G.p; await say('c1', 0); G.a.sarah.armL = G.a.sarah.armR = 14; G.a.sarah.mood = .1; await say('c2'); G.a.sarah.look = 1; await say('c3', 500);
  },
  async hotDog() {
    await scene('frog', { dog: 3 }, { ...all({ mood: 1 }, { look: 1 }, { look: -1 }), cloud: { look: -1, x: 800, y: 130, s: .85 } }, { music: 'carols', amb: 'rain' }); const { dave: d, sarah: s, jack: j } = G.a, f = G.p; Sound.fx('tada'); await say('c4', 300); await say('c5'); d.look = 1; await say('c6', 300);
    f.dog = 1 + await ask('Sauce?', ['Ketchup', 'Mustard', 'Both. All of it.']); d.look = 0; d.tongue = 0; d.mouth = 1; Sound.fx('splat'); f.sauce = 1; kick(8); d.lids = 1; s.wide = j.wide = 1.25; await wait(700); d.lids = 0; await say('c7', 0); d.wide = 1.2; await say('c8'); await say('c9', 700);
  },
  async shadow() {
    await scene('shadow', {}, { ...all({ look: 1 }, { look: 1 }, { look: -1 }), cloud: {} }, { title: 'Shadow', sub: 'a resto bar', music: 'waltz', amb: 'inside', cam: 662, lean: .25 }); await say('s1'); G.a.dave.armR = 95; await say('s2', 300); await say('s3', 500); G.a.dave.armR = 14; await say('s4', 700);
    G.p.served = .01; Sound.fx('ding'); await to(G.p, { served: 1 }, 450); hop(G.a.dave, 24); G.a.sarah.look = G.a.jack.look = 0; await pauseFor(2200);
  },
  async cancelled() {
    await scene('hotel', {}, { ...all({ hat: 'santa', mood: .8 }, { mood: 1 }, { hat: 'santa', mood: .1 }), cloud: { hat: 'santa', mood: 1 } }, { title: 'Christmas Day', sub: 'Friday. Rain, obviously', music: 'silent', amb: 'inside' }); const { dave: d, sarah: s, jack: j } = G.a, p = G.p;
    await say('x1'); d.look = -1; d.mood = 1; await say('x2', 100); Sound.stop(.6); s.mood = -.8; s.look = 0; await wait(900); await say('x3', 100); Sound.fx('trombone'); d.mood = -1; j.mood = -.7; d.tilt = -6; await wait(1500); d.tilt = 0; j.look = -1; await say('x4'); s.mood = 1; await say('x5', 300);
  },
  async hotelPool() {
    await scene('dip', {}, { ...all({ mood: .6 }, { mood: 1 }, { mood: -.5 }), cloud: { look: -1, mood: .2, wide: 1.2 } }, { title: 'The hotel pool', sub: 'small, but popular', music: 'lounge', amb: 'water' }); const h = G.a, q = G.p;
    await say('q1'); await say('q2', 400); h.dave.look = 1; await say('q3', 100); h.dave.x = 640; await to(h.dave, { x: 676 }, 500); Sound.fx('boing'); hop(h.jack, 18); h.jack.wide = 1.2; await wait(500); h.dave.look = 0; h.dave.mood = 1; await say('q4', 600); h.jack.wide = 1; h.jack.look = 1; h.sarah.look = h.dave.look = 1; await say('q5', 300);
    h.cloud.y = 270; await to(h.cloud, { y: 200 }, 250); await to(h.cloud, { y: 470 }, 300, t => t * t); q.cloudIn = 1; Sound.fx('splash'); kick(12); h.cloud.mood = 1.3; h.cloud.wide = 1; h.cloud.look = -1; to(q, { squash: 1 }, 250); to(q, { spill: 1 }, 700); to(q, { duck: 1 }, 800, t => t); for (const w of ['sarah', 'dave', 'jack']) { h[w].wide = 1.3; h[w].tilt = -8; h[w].mood = -.4; h[w].look = 1; to(h[w], { x: (h[w].x ?? WHO[w].x) - 40 }, 250); } await pauseFor(2600);
  },
  async sioux() {
    await scene('sioux', {}, { ...all({ mood: 1 }, { mood: .6 }, { mood: -.8 }), cloud: { mood: 1 } }, { title: 'Sioux', sub: 'steak, half past eight', music: 'western', amb: 'crowd' }); const g = G.a; steps(38266); g.dave.tilt = -5; g.dave.armR = 150; await say('x6'); g.dave.tilt = 0; g.dave.armR = 14; await say('x7', 200); G.p.food = 1; Sound.fx('ding'); hop(g.dave, 20); hop(g.sarah, 20); hop(g.jack, 20); g.jack.mood = .9; await wait(600); await say('x8', 600);
    Sound.stop(.8); g.jack.mood = 0; g.jack.look = -1; await say('x9', 500); G.p.dream = .01; Sound.play('choir'); await to(G.p, { dream: 1 }, 900); await wait(1500); await to(G.p, { dream: 0 }, 900); g.dave.look = 1; g.dave.down = -.6; await say('x10', 700);
  },
  async car() {
    await scene('car', {}, { ...all({ mood: .3, look: .5 }, { mood: .4, look: .5 }, { mood: -.4, lids: 1, look: .5 }), cloud: { look: 1, mood: 1 } }, { title: 'Boxing Day', sub: 'Saturday. A car! No walking!', music: 'march', amb: 'rain' }); Sound.fx('ding'); await say('z1'); G.a.jack.lids = 0; G.a.jack.look = 1; await say('z2'); await say('z3', 800);
  },
  async mountain() {
    await scene('mountain', {}, { ...all({ mood: .4 }, { mood: 1, armL: 80, armR: 80 }, { mood: 0 }), cloud: { mood: 1.2, drip: 0, hat: 'snow' } }, { title: 'Zakopane', sub: 'up a mountain', music: 'carols', amb: 'wind' }); const { dave: d, sarah: s, jack: j } = G.a, p = G.p;
    await say('z4', 200); s.armL = s.armR = 14; await say('z5', 400); d.armL = 120; d.armR = 120; d.mood = 1; await say('z6', 700); j.look = 1; await say('z7'); d.armL = d.armR = 14; await say('z8', 400); await say('z9', 200); d.look = s.look = j.look = 0; d.mood = s.mood = 1; j.mood = .3; Object.assign(G.a.cloud, { x: 150, y: 400 }), to(G.a.cloud, { x: 432 }, 600); await wait(600);
    p.flash = 1; Sound.fx('camera'); p.photo = .6; to(p, { flash: 0 }, 700); to(p, { photo: 1 }, 300); await pauseFor(2400);
  },
  async hotPools() {
    await scene('pool', {}, { ...all({ mood: 1, lids: 1 }, { mood: .8 }, { mood: 0 }), cloud: { mood: 1, look: -1 } }, { title: 'The hot pools', sub: 'towels ten zloty', music: 'lounge', amb: 'water' }); const g = G.a; Sound.fx('splash'); await say('p1'); g.dave.lids = 0; g.jack.armL = g.jack.armR = 128; g.jack.mood = .8; await say('p0', 400); g.jack.armL = g.jack.armR = 14; g.jack.mood = 0; await say('p2', 100); await say('p3', 500); await say('p4', 300);
    const q = await ask('How long shall we stay?', ['Five more minutes', 'Until we are prunes', 'For ever']); Sound.fx('splash'); g.dave.lids = q > 0 ? 1 : 0; await say('p5'); g.dave.lids = 0; g.dave.look = 1; await say('p6'); await say('p7', 700);
  },
  async sunday() { // no jokes, no voices, no music
    $('#steps').style.visibility = 'hidden'; await scene('quiet', {}, {}, { music: null, amb: 'softrain', quiet: 1 }); $('#who').style.color = '#cfd6e0';
    for (const t of ['On Sunday morning we went to Auschwitz-Birkenau.', 'There are no jokes in this part.', 'We went so that we would remember.']) { caption('Sunday 27 December', t); await pauseFor(4600); }
    clear(); await pauseFor(1800);
  },
  async shadowAgain() {
    await scene('shadow', { steak: 1, noCoat: 1 }, { ...all({ look: -.5 }, { look: 1 }, { look: -1 }), cloud: { mood: .2 } }, { music: 'waltz', amb: 'softrain', quiet: 1 }); $('#steps').style.visibility = ''; steps(61503); await say('t1', 500); await say('t2', 400); await say('t3', 900);
  },
  async cold() {
    await scene('hotel', { sick: 1 }, { ...all({ nose: 1, mood: -.6, down: .7 }, { look: 1 }, { look: -1 }), cloud: { mood: -.5 } }, { title: 'Monday', sub: 'the last day', music: 'home', amb: 'softrain' }); const { dave: d, sarah: s, jack: j } = G.a;
    await wait(500); await sneeze(); await say('k1'); s.mood = -.3; await say('k2'); await say('k3'); j.wide = 1.15; await say('k4', 500); d.mood = -1; d.armR = 100; await say('k5', 300);
  },
  async range() {
    await scene('range', {}, { ...all({ nose: 1, mood: -.8, hat: 'band' }, { look: 1, mood: .6, hat: 'band', hair: 'long' }, { look: -1, mood: .3 }), cloud: { hide: 1 } }, { title: 'The Rambo package', sub: 'booked, Dave would like you to know, in the calendar', music: 'action', amb: 'inside' }); const { dave: d, sarah: s, jack: j } = G.a, p = G.p;
    await say('r1'); await say('k6', 200); d.hide = s.hide = j.hide = 1; p.gun = 1; home = camT = 640;
    const K = [['rain', 'The rain'], ['feet', 'The short walk'], ['closed', 'Salta being closed'], ['view', 'The view'], ['germ', 'Dave\'s cold']], spots = [[480, 190], [650, 170], [820, 195], [545, 350], [750, 350]]; p.targets = K.map(([kind], i) => ({ kind, x: spots[i][0], y: spots[i][1] })); clear(); caption('Fire at will', 'Tap everything that got in the way.'); $('#who').style.color = '#fff';
    await new Promise(done => {
      const aim = (x, y) => p.aim = Math.max(-50, Math.min(50, Math.atan2(x - 640, 700 - y) * 57.3)), bang = () => { Sound.fx('gun'); kick(9); p.bang = 1; to(p, { bang: 0 }, 160); }, at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - view.w / 2) / view.s + view.x, (e.clientY - r.top) / view.s + view.top]; };
      const shoot = i => { const t = p.targets[i]; if (!t || t.hit) return; aim(t.x, t.y); t.hit = 1; bang(); btn[i].disabled = true; if (p.targets.every(q => q.hit)) { cv.onpointerdown = cv.onpointermove = null; done(); } };
      const btn = K.map(([, n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => shoot(i); $('#acts').append(b); return b; });
      cv.onpointerdown = e => { const [x, y] = at(e), i = p.targets.findIndex(t => Math.abs(t.x - x) < 86 && Math.abs(t.y - y) < 80); if (i >= 0) shoot(i); else { aim(x, y); bang(); } }; cv.onpointermove = e => aim(...at(e));
      if (auto) K.forEach((_, i) => wait(300 + i * 350).then(() => shoot(i)));
    });
    await wait(900); clear(); p.gun = 0; d.hide = s.hide = j.hide = 0; Sound.stop(.6); await say('r2'); await say('k7', 300); s.mood = 1; await say('r3', 400); G.a.cloud = { hide: 0, y: -60, mood: -1, look: -1, drip: 0, plaster: 1 }; await to(G.a.cloud, { y: 230 }, 700); await say('r4', 900); thunder(6); p.wetIn = 1; G.a.cloud.drip = 1; G.a.cloud.mood = 1; Sound.ambience('rain'); await say('r5', 700);
  },
  async walkTwo() {
    await scene('walk', { night: 1, sign: 1 }, { ...all({ nose: 1, mood: -.4 }, { mood: 0 }, { mood: -.9 }), cloud: { look: -.6 } }, { title: 'Monday night', sub: 'one more short walk', music: 'march', amb: 'rain' }); steps(74998, 7000); await wait(500); await say('v1'); await say('k8', 600); await say('v2'); await say('k9', 400);
    const p = G.p, a = G.a; p.taxi = -420; Sound.fx('wheels'); await to(p, { taxi: 600 }, 1500, t => 1 - (1 - t) ** 2); a.jack.look = a.sarah.look = a.dave.look = 0; a.jack.down = a.sarah.down = a.dave.down = 1; a.jack.wide = 1.25; await wait(700); await say('v3', 500);
    Sound.fx('whoosh'); to(p, { taxi: 2100 }, 1100, t => t * t); await wait(250); Sound.fx('splash'); kick(8); p.splash = 1; to(p, { splash: 0 }, 900, t => t); for (const w of ['sarah', 'dave', 'jack']) { a[w].lids = 1; a[w].mood = -.9; hop(a[w], 16); } await wait(1100); for (const w of ['sarah', 'dave', 'jack']) a[w].lids = 0; await wait(700);
  },
  async salta() {
    await scene('salta', { lid: 1 }, { ...all({ nose: 1, mood: -.8 }, { mood: 1 }, { mood: .3 }), cloud: { mood: -.2, look: -1 } }, { title: 'Salta House', sub: 'at last', music: 'castle', amb: 'softrain' }); const { dave: d, sarah: s, jack: j } = G.a, p = G.p;
    await say('f1', 500); p.food = 1; Sound.stop(.3); Sound.play('choir'); await to(p, { up: 1 }, 1100); p.lid = 0; d.wide = s.wide = j.wide = 1.2; await say('f2', 500); d.mood = -1; await say('k10'); s.look = 1; await say('f3', 200); await say('k11', 200); Sound.stop(.2); Sound.ambience();
    p.atedave = 1; d.lids = 1; Sound.fx('pop'); await wait(1500); d.lids = 0; d.nose = 0; d.wide = 1.35; Sound.fx('ding'); await wait(700); d.mood = .6; await say('f4', 500); p.atejack = 1; j.lids = 1; Sound.fx('pop'); await wait(700); j.lids = 0; j.wide = 1.35; await say('f5', 300); p.atesarah = 1; s.lids = 1; Sound.fx('pop'); await wait(700); s.lids = 0; s.wide = 1.35; await say('f6', 100);
    clear(); $('#iris').classList.remove('shut'); G.scene = 'heaven'; cam = camT = home = 640; kick(14); await chorus(); G.scene = 'salta'; cam = camT = 640; await wait(1300); d.armL = d.armR = 130; d.mood = 1; await say('f7', 900); d.armL = d.armR = 14; s.look = 1; s.wide = d.wide = j.wide = 1; await say('f8', 400); await say('f9', 500); j.mood = .8; await say('f10', 900);
    G.a.cloud.drip = 0; G.a.cloud.gold = 1; G.a.cloud.mood = 1.3; p.quietRain = 1; s.look = 1; await say('f11', 700); d.look = 1; await say('f12', 900); p.quietRain = 0; Object.assign(G.a.cloud, { gold: 0, drip: 1 }); thunder(14); Sound.ambience('rain'); s.mood = -.4; j.mood = -.4; await wait(900); await sneeze(); await wait(600);
  },
  async end() {
    clear(); await shut(true); Sound.ambience('softrain'); Sound.play('jingle'); Object.assign(G, { scene: 'square', p: {}, a: { ...all({ mood: 1 }, { mood: 1 }, { mood: .4 }), cloud: { mood: 1 } }, mouth: {} }); cam = camT = home = 640; album(); clearInterval(stepFx); $('#steps').hidden = false; $('#steps b').textContent = 'LOADS'; await shut(false); document.body.dataset.done = 1;
    const again = ask('Kraków: wet, walked and wagyued. See you next year.', ['Go again']); $('#who').textContent = 'The end'; await again;
  }
};
async function sneeze() {
  const d = G.a.dave; clear(); caption('Dave', 'Aah... CHOO!'); $('#who').style.color = COL.dave; talker = 'dave'; const n = speed === 1 ? Sound.voice('achoo') : 0; d.tilt = -9; await wait(n ? n * 560 : 700); d.tilt = 12; d.lids = 1; kick(16); hop(d, 26); for (const k of ['sarah', 'jack']) if (G.a[k] && !G.a[k].hide) { hop(G.a[k], 34); G.a[k].wide = 1.3; } await wait(650); talker = null; G.mouth = {}; d.tilt = 0; d.lids = 0; for (const k of ['sarah', 'jack']) if (G.a[k]) G.a[k].wide = 1; await wait(300);
}
async function chorus() { // three-part harmony about beef
  const t0 = Sound.play('wagyu'), live = speed === 1 && Sound.hasVoices && t0; if (live) Sound.voice('songWagyu', t0); let done = false; skip = () => done = true; talker = 'all'; const beat = 60000 / 104;
  for (const [len, l] of [[4, 'A5 wagyu!'], [4, 'A5 wagyu!'], [2, 'A5 wagyu!'], [2, 'A5 wagyu!'], [9.5, 'Aaaay-five waaa-gyuuuu!']]) { if (done) break; caption('♪ Everyone ♪', l); $('#who').style.color = '#ffd04a'; await Promise.race([wait(beat * len), new Promise(r => skip = () => { done = true; r(); })]); }
  skip = null; talker = null; G.mouth = {}; Sound.hush(); Sound.stop(.15); Sound.fx('scratch'); clear();
}

/* ---------- the album at the end: scenes redrawn small ---------- */
const SNAPS = [
  ['hotel', { inbed: 1 }, all({ mood: 1, look: 1 }, { mood: 1 }, { hide: 1, mood: .6 }), 'The hotel was lovely', 800], ['mine', {}, { ...all({ x: 412, tongue: 1, tilt: -13, look: -1 }, { mood: -.8, look: -1 }, { look: -1 }), cloud: {} }, 'Salt mine. Salty.', 600], ['frog', { dog: 3 }, { ...all({ mood: 1 }, { look: 1 }, { look: -1 }), cloud: { x: 800, y: 120 } }, 'Fine dining', 700],
  ['mountain', {}, { ...all({ mood: 1 }, { mood: 1 }, { mood: .3 }), cloud: { x: 415, y: 400, drip: 0, hat: 'snow' } }, 'The view', 680], ['pool', {}, { ...all({ mood: 1, lids: 1 }, { mood: 1 }, { mood: .5 }), cloud: { mood: 1 } }, 'Best rain so far', 720], ['walk', { night: 1, taxi: 610 }, { ...all({ mood: .9 }, { mood: -.4, look: 0, down: 1 }, { mood: -.9, look: 0, down: 1 }), cloud: {} }, 'A short walk', 700], ['heaven', {}, { ...all(), cloud: {} }, 'A5', 640]
];
function album() {
  const keep = { scene: G.scene, p: G.p, a: G.a, mouth: G.mouth }, box = $('#pics'); box.replaceChildren(); SNAPS.forEach(([sc, p, a, text, x], i) => { Object.assign(G, { scene: sc, p, a, mouth: {} }); const f = document.createElement('figure'), k = document.createElement('canvas'), q = document.createElement('figcaption'); k.width = 480; k.height = 400; q.textContent = text; f.style.setProperty('--r', [-3, 2, -1.5, 3, -2, 1.5, -2.5][i] + 'deg'); drawFrame(k.getContext('2d'), 480, 400, x, 1, 0); f.append(k, q); box.append(f); }); Object.assign(G, keep); $('#album').hidden = false;
}

/* ---------- chapters ---------- */
/* name in TRIP, name in the menu, steps walked by then */
const DAYS = [
  ['Wednesday', [['arrivals', 'The airport', 0], ['hotel', 'The hotel', 0], ['mine', 'Salt mine', 0]]],
  ['Christmas Eve', [['walkOne', 'A short walk', 9412], ['market', 'The market', 24870], ['hotDog', 'The hot dog', 24870], ['shadow', 'Shadow', 24870]]],
  ['Christmas Day', [['cancelled', 'Cancelled', 24870], ['hotelPool', 'Hotel pool', 24870], ['sioux', 'Sioux', 24870]]],
  ['Boxing Day', [['car', 'The car', 38266], ['mountain', 'The mountain', 38266], ['hotPools', 'Hot pools', 38266]]],
  ['Sunday', [['sunday', 'The morning', 38266], ['shadowAgain', 'Shadow again', 38266]]],
  ['Monday', [['cold', 'Dave\'s cold', 61503], ['range', 'The shooting', 61503], ['walkTwo', 'Another walk', 61503], ['salta', 'Salta House', 74998], ['end', 'The end', 74998]]]
];
const CHAPTERS = DAYS.flatMap(d => d[1]); let chap = 0, began = 0;
/* Stops whatever is happening. The old chapter is waiting on the clock, so once its waits are dropped it never carries on. */
function halt() {
  pause(false); waits = []; tweens = []; skip = null; talker = G.talk = null; shake = 0; clearInterval(stepFx); cv.onpointerdown = cv.onpointermove = null;
  Sound.hush(); Sound.stop(.1); $('#card').classList.remove('on'); $('#album').hidden = true; $('#steps').style.visibility = '';
}
async function play(i) {
  halt();
  try {
    for (chap = i; ; chap = (chap + 1) % CHAPTERS.length) {
      const [name, , walked] = CHAPTERS[chap]; began = now; if (!chap) asked = 0; S.n = walked; paint(); $('#steps').hidden = !walked; $('#next').disabled = name === 'end';
      document.querySelectorAll('#menu [data-i]').forEach(b => b.dataset.i == chap ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); document.body.dataset.chapter = name; await TRIP[name]();
    }
  } catch (e) { document.body.dataset.error = e.stack; throw e; }
}
const next = () => { if (chap < CHAPTERS.length - 1) play(chap + 1); }, back = () => play(now - began > 5000 ? chap : Math.max(0, chap - 1));   // Back restarts a chapter, or goes to the one before if it has only just begun
DAYS.forEach(([day, list]) => { const h = document.createElement('h2'), d = document.createElement('div'); h.textContent = day; list.forEach(c => { const b = document.createElement('button'), i = CHAPTERS.indexOf(c); b.textContent = c[1]; b.dataset.i = i; b.onclick = () => { menu(false); $('#chapters').blur(); play(i); }; d.append(b); }); $('#menu').append(h, d); });
let held = false;                                 // was it already paused when the menu opened?
function menu(on) { if (on === !$('#menu').hidden) return; $('#menu').hidden = !on; $('#chapters').setAttribute('aria-expanded', on); $('#chapters').textContent = on ? 'Close' : 'Chapters'; if (on) { held = paused; pause(true); ($('#menu [aria-current]') || $('#menu button')).focus(); } else { pause(held); $('#chapters').focus({ preventScroll: true }); } }

/* ---------- title and controls ---------- */
const poke = () => { if (!$('#menu').hidden) return menu(false); if (paused) pause(false); else if (skip) skip(); };
$('#stage').addEventListener('click', e => { if (!e.target.closest('button, a, #album, #menu') && !cv.onpointerdown) poke(); }); $('#panel').addEventListener('click', e => { if (!e.target.closest('button')) poke(); });
addEventListener('keydown', e => { if ($('#title')) return; if (e.key === 'Escape') menu(false); if (!$('#menu').hidden) return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') back(); if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button, a')) { e.preventDefault(); poke(); } if (/^[1-5]$/.test(e.key)) document.querySelectorAll('#acts button')[e.key - 1]?.click(); });
function pause(p) { paused = p; Sound.pause(p); $('#pause').textContent = p ? 'Play' : 'Pause'; $('#pause').setAttribute('aria-pressed', p); }
$('#how').onclick = () => { if (!$('#title')) pause(true); };      // opens in a new tab, so hold the story
$('#next').onclick = next; $('#back').onclick = back; $('#chapters').onclick = () => menu($('#menu').hidden);
$('#pause').onclick = () => { if (!$('#menu').hidden) { held = false; menu(false); } else pause(!paused); }; let hushd = false; $('#mute').onclick = () => { hushd = !hushd; Sound.mute(hushd); $('#mute').textContent = hushd ? 'Unmute' : 'Mute'; $('#mute').setAttribute('aria-pressed', hushd); };
G.a = { ...all({ mood: 1 }, { mood: 1 }, { mood: .1 }), cloud: { x: 800, y: 230, mood: 1, look: -.6 } }; requestAnimationFrame(frame); $('#iris').classList.remove('shut'); document.fonts?.load('900 40px "Londrina Solid"');
const bytes = Sound.load();
$('#start').onclick = async () => { $('#start').disabled = true; $('#start').textContent = 'Finding the umbrellas'; Sound.init(); await Sound.decode(await bytes); Sound.mute(hushd); $('#title').remove(); $('#panel').hidden = false; Sound.fx('ding'); play(Math.max(0, CHAPTERS.findIndex(c => c[0] === Q.get('from')))); };
