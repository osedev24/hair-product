// The 3D Hydrating Hair Mist: the bottle, its spray, and curls that respond to it.
// mountBottle(element, options) draws into its own canvas inside the element and returns
// {spray, turn, dry, pose, show, pause, paused, destroy}.
// pose(0) is the hero, pose(1) the close-up of the back label, pose(2) the closing shot; values between blend.
// solo: true shows the bottle on its own, centred, for a product page.
import * as T from 'three';

export function mountBottle(el, {logo = '/brand/oj-mark.png', solo = false, label: ariaLabel = '', onChange = () => {}, onSlow = () => {}} = {}) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const canvas = document.createElement('canvas'), life = new AbortController(), {signal} = life;
  canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', ariaLabel); el.append(canvas);
  // phones, tablets and small computers get a lighter model that looks the same at their size
  const lite = matchMedia('(pointer:coarse)').matches || innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4;
  let gl;
  try { gl = new T.WebGLRenderer({canvas, antialias: true, stencil: false, alpha: true, powerPreference: 'high-performance'}); } catch (error) { canvas.remove(); throw error; }
  gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 100);

  // ---- studio light, baked once
  {
    const s = new T.Scene(); s.background = new T.Color(.5, .52, .47);
    const panel = (x, y, z, w, h, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(p, p, p * .96), side: 2})); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    panel(-6, 3, 4, 2.4, 9, 7); panel(6, 4, 1, 1.6, 8, 5); panel(0, 8, -1, 9, 4, 4); panel(1, -5, 3, 9, 5, .5); panel(-3, 1, -7, 5, 6, 1.6);
    const g = new T.PMREMGenerator(gl); scene.environment = g.fromScene(s, .025).texture; g.dispose();
  }
  scene.environmentIntensity = .72;
  const key = new T.DirectionalLight(0xfff4e0, 1.5); key.position.set(-5, 7, 6); scene.add(key);

  // ---- bottle
  const Gloss = lite ? function (o) { const {clearcoat, clearcoatRoughness, ...rest} = o; return new T.MeshStandardMaterial(rest); } : T.MeshPhysicalMaterial;
  const plastic = new Gloss({color: 0xf6f5f6, roughness: .24, clearcoat: .5, clearcoatRoughness: .18});
  const pump = new Gloss({color: 0xf7f6f1, roughness: .34, clearcoat: .25});
  const lathe = (p, m) => new T.Mesh(new T.LatheGeometry(p.map(a => new T.Vector2(...a)), lite ? 56 : 96), m);
  const cyl = (r1, r2, h, y, m = pump, x = 0) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 32), m); o.position.set(x, y, 0); return o; };
  const bottle = new T.Group(), spin = new T.Group(); spin.add(bottle); scene.add(spin);
  const body = [[0, .05], [.72, .05], [.8, 0], [.9, .015], [.965, .06], [.992, .13], [1, .22], [1, 2.92]];
  for (let i = 1; i <= 22; i++) { const a = i / 22 * Math.PI / 2; body.push([.44 + .56 * Math.cos(a), 2.92 + .86 * Math.sin(a)]); }
  body.push([.42, 3.8], [.42, 3.95]);
  bottle.add(lathe(body, plastic));
  bottle.add(lathe([[.44, 3.86], [.52, 3.86], [.53, 3.89], [.505, 4.62], [.48, 4.68], [.44, 4.7], [.44, 4.78], [.41, 4.82], [.24, 4.83]], pump));
  bottle.add(cyl(.27, .27, .34, 4.97), cyl(.225, .225, .46, 5.26));
  // rear strut that carries the pivot
  const flat = (pts, d, bevel = .05) => { const s = new T.Shape(); s.moveTo(...pts[0]); s.splineThru(pts.slice(1).map(p => new T.Vector2(...p))); const g = new T.ExtrudeGeometry(s, {depth: d - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: lite ? 3 : 5, curveSegments: lite ? 6 : 12}); g.translate(0, 0, -d / 2 + bevel); return g; };
  bottle.add(new T.Mesh(flat([[-.12, 4.86], [-.34, 4.95], [-.42, 5.2], [-.74, 5.62], [-.78, 5.82], [-.58, 5.84], [-.42, 5.6], [-.16, 5.36], [-.08, 5.1], [-.12, 4.86]], .34), pump));
  const pin = (x, y, r, w) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, w, 40), pump); o.rotation.x = Math.PI / 2; o.position.set(x, y, 0); return o; };
  bottle.add(pin(-.27, 5.12, .11, .5));
  // the arched head: squeezing it turns it about the pivot
  const head = new T.Group(); head.position.set(-.68, 5.78, 0); bottle.add(head);
  const at = (x, y) => [x + .68, y - 5.78];
  head.add(new T.Mesh(flat([at(-.88, 5.74), at(-.72, 6.2), at(-.32, 6.52), at(.12, 6.56), at(.55, 6.36), at(.92, 5.9), at(1.2, 5.2), at(1.62, 4.62), at(1.84, 4.42), at(1.74, 4.33), at(1.42, 4.46), at(1.02, 4.86), at(.72, 5.42), at(.42, 5.78), at(.05, 5.92), at(-.3, 5.86), at(-.54, 5.6), at(-.78, 5.56), at(-.88, 5.74)], .5, .15), pump));
  const local = (o, x, y) => { const p = at(x, y); o.position.x = p[0]; o.position.y = p[1]; head.add(o); };
  local(pin(0, 0, .12, .5), -.66, 5.8);
  local(cyl(.165, .165, .62, 0), 0, 5.72);
  const nozzle = new T.Mesh(new T.CylinderGeometry(.115, .125, .36, 40), pump); nozzle.rotation.z = -Math.PI / 2 + .12; local(nozzle, .72, 6.32);
  const hole = new T.Mesh(new T.CylinderGeometry(.045, .045, .02, 24), new T.MeshStandardMaterial({color: 0x59615a, roughness: .8})); hole.rotation.z = nozzle.rotation.z; local(hole, .902, 6.342);
  const mouth = new T.Object3D(); local(mouth, .95, 6.34);
  // simple unseen shapes that stand in for the bottle when checking what the pointer is over
  const targets = [new T.Mesh(new T.CylinderGeometry(1, 1, 4.8, 12)), new T.Mesh(new T.BoxGeometry(2.7, 2.1, .6))]; targets[0].position.y = 2.4; targets[1].position.set(.45, 5.5, 0); targets.forEach(o => { o.visible = false; bottle.add(o); });

  // ---- label, redrawn from the product photos
  const LW = 4096, LH = 1500, fine = lite ? .5 : 1, art = document.createElement('canvas'); art.width = LW * fine; art.height = LH * fine;
  const x = art.getContext('2d'), label = new T.CanvasTexture(art); label.colorSpace = T.SRGBColorSpace; label.anisotropy = lite ? 4 : 8; x.scale(fine, fine);
  const G = '#0f5a3a', deep = '#0b4a2e';
  const leaf = (cx, cy, len, wid, rot, c, a) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.globalAlpha = a; const g = x.createLinearGradient(0, 0, len, 0); g.addColorStop(0, c); g.addColorStop(1, c + '55'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * .4, -wid, len, 0); x.quadraticCurveTo(len * .5, wid * .7, 0, 0); x.fill(); x.restore(); };
  const text = (s, px, py, font, c, stretch = 1, align = 'left') => { x.save(); x.translate(px, py); x.scale(stretch, 1); x.font = font; x.fillStyle = c; x.textAlign = align; x.fillText(s, 0, 0); const w = x.measureText(s).width * stretch; x.restore(); return w; };
  function draw(img) {
    if (signal.aborted) return;
    const serif = 'Tinos,"Times New Roman",serif', hand = '"Nothing You Could Do",cursive', C = LW / 2;
    const g = x.createLinearGradient(700, 0, 3400, LH); g.addColorStop(0, '#eef4ec'); g.addColorStop(.5, '#f7faf6'); g.addColorStop(1, '#eaf2e8'); x.fillStyle = g; x.fillRect(0, 0, LW, LH);
    [[1220, 260, 420, 90, .5], [2620, 180, 380, 80, 2.4], [1300, 930, 520, 120, 1.1], [1480, 1120, 380, 80, .35], [2180, 1050, 360, 90, -.3], [2760, 900, 460, 110, 2.0], [1000, 640, 380, 90, 1.4], [3080, 420, 340, 70, 2.8]].forEach(l => leaf(...l, '#8fbf6a', .34));
    const X0 = 1290;
    if (img) x.drawImage(img, X0, 250, 330 * img.width / img.height, 330);
    text('OJNATURALS', X0 + 310, 470, `700 172px ${serif}`, G, 1.02);
    text('Let your hair do the talking', X0 + 372, 556, `400 60px ${hand}`, '#2c332e', 1);
    text('HYDRATING HAIR MIST', C, 806, `700 122px ${serif}`, G, 1.02, 'center');
    const w = text('MOISTURIZES, NOURISHES AND PREVENTS ITCHING', C, 876, `700 54px ${serif}`, G, 1.02, 'center');
    x.fillStyle = G; x.fillRect(C - w / 2, 890, w, 5);
    text('250ML', C, 1270, `700 128px ${serif}`, G, 1.2, 'center');
    // green back panel, wrapped across the seam
    const BW = 1320, bx = LW - BW / 2;
    for (const o of [0, -LW]) {
      x.save(); x.translate(o, 0); x.beginPath(); x.rect(bx, 0, BW, LH); x.clip(); x.fillStyle = deep; x.fillRect(bx, 0, BW, LH);
      [[bx + 60, 430, 420, 90, .7], [bx + 40, 760, 560, 110, .5], [bx + 620, 170, 380, 60, -.15], [bx + 760, 1040, 380, 70, -.3], [bx + 1010, 620, 360, 80, 2.3]].forEach(l => leaf(...l, '#7fb93c', .5));
      const m = bx + BW / 2, W = '#f3f7ef';
      text('KEY BENEFITS', m, 270, `700 74px ${serif}`, W, 1.15, 'center');
      ['Instantly moisturizes dry hair', 'Refreshes scalp and hair', 'Helps reduce breakage', 'Adds shine and softness'].forEach((s, i) => { x.fillStyle = W; x.beginPath(); x.arc(bx + 250, 352 + i * 78, 7, 0, 7); x.fill(); text(s, bx + 285, 370 + i * 78, `700 58px ${serif}`, W, 1.06); });
      text('DIRECTIONS', m, 790, `700 74px ${serif}`, W, 1.15, 'center');
      ['Spray lightly on hair daily or', 'as needed. Do not rinse out.'].forEach((s, i) => text(s, m, 876 + i * 74, `700 58px ${serif}`, W, 1.06, 'center'));
      text('OJ NATURALS', m, 1230, `700 74px ${serif}`, W, 1.15, 'center');
      x.restore();
    }
    label.needsUpdate = true; wake();
  }
  const sleeve = new T.Mesh(new T.CylinderGeometry(1.004, 1.004, 2.3, lite ? 64 : 112, 1, true), new Gloss({map: label, roughness: .36, clearcoat: .35, clearcoatRoughness: .25}));
  sleeve.rotation.y = Math.PI; sleeve.position.y = 1.62; bottle.add(sleeve);
  const img = new Image(), fonts = Promise.all(['700 80px Tinos', '400 60px "Nothing You Could Do"'].map(f => document.fonts.load(f, 'OJ').catch(() => {})));
  img.onload = () => fonts.then(() => draw(img)); img.onerror = () => fonts.then(() => draw(null)); img.src = logo;

  // ---- soft contact shadow
  const soft = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'), g = k.createRadialGradient(64, 64, 2, 64, 64, 64); stops.forEach(s => g.addColorStop(...s)); k.fillStyle = g; k.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); };
  const shadow = new T.Mesh(new T.PlaneGeometry(4.6, 3.4), new T.MeshBasicMaterial({map: soft([[0, 'rgba(74,60,38,.6)'], [.45, 'rgba(74,60,38,.24)'], [1, 'rgba(74,60,38,0)']]), transparent: true, depthWrite: false})); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.01; scene.add(shadow);

  // ---- curls: each strand morphs from dry and frizzy to wet and defined
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
  const curls = [], DRY = new T.Color(0x553d31), WET = new T.Color(0x23130d);
  function coil(seed) {
    const L = 5.6, turns = 11 + seed, pts = w => Array.from({length: 200}, (_, i) => { const t = i / 199, a = t * turns * Math.PI * 2 + seed, fr = 1 - w, taper = Math.min(1, t * 9) * (1 - .35 * t), n = Math.sin(i * 1.7 + seed * 5) * Math.sin(i * .61 + seed) + .6 * Math.sin(i * 2.9 + seed * 3), r = (.17 + fr * .07 + fr * n * .085) * taper; return new T.Vector3(Math.cos(a) * r + fr * Math.sin(i * .23 + seed) * .08, -t * L * (w ? 1 : .86) + fr * n * .035, Math.sin(a) * r); });
    const tube = w => new T.TubeGeometry(new T.CatmullRomCurve3(pts(w)), lite ? 210 : 340, w ? .058 : .046, lite ? 5 : 6);
    const g = tube(0), h = tube(1); g.morphAttributes.position = [h.attributes.position]; g.morphAttributes.normal = [h.attributes.normal]; return g;
  }
  const coils = solo ? [] : [0, 1.3, 2.1, .6].map(coil), hair = new T.Group(); scene.add(hair);
  for (let i = 0; i < (solo ? 0 : lite ? 22 : 34); i++) {
    const m = new T.Mesh(coils[i % 4], new T.MeshStandardMaterial({color: DRY.clone(), roughness: .85}));
    m.frustumCulled = false; m.u = lite ? (i % 8) / 7 : (i % 12) / 11; m.row = i / (lite ? 8 : 12) | 0; m.len = .72 + rnd() * .5; m.jx = (rnd() - .5) * .16; m.ph = rnd() * 6; m.wet = 0; m.goal = 0; m.push = 0; m.rotation.y = rnd() * 6; curls.push(m); hair.add(m);
  }

  // ---- mist
  const MAX = 900, P = {p: new Float32Array(MAX * 3), v: new Float32Array(MAX * 3), a: new Float32Array(MAX), s: new Float32Array(MAX), life: new Float32Array(MAX).fill(9), ttl: new Float32Array(MAX).fill(1)}; let pi = 0;
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(P.p, 3)); pg.setAttribute('aA', new T.BufferAttribute(P.a, 1)); pg.setAttribute('aS', new T.BufferAttribute(P.s, 1));
  const pm = new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {m: {value: soft([[0, 'rgba(255,255,255,1)'], [.4, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']])}, h: {value: 800}}, vertexShader: 'attribute float aA,aS;varying float vA;uniform float h;void main(){vA=aA;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=aS*h/-q.z;}', fragmentShader: 'uniform sampler2D m;varying float vA;void main(){float a=texture2D(m,gl_PointCoord).a*vA;gl_FragColor=vec4(1.,1.,1.,a);}'});
  const mist = new T.Points(pg, pm); mist.frustumCulled = false; mist.renderOrder = 5; scene.add(mist);
  const from = new T.Vector3(), aim = new T.Vector3(), q = new T.Vector3();
  function emit(n) {
    bottle.updateWorldMatrix(true, true); mouth.getWorldPosition(from); aim.set(1, .1, 0).transformDirection(head.matrixWorld);
    for (let i = 0; i < n; i++) { const k = pi++ % MAX, big = Math.random() < .35, sp = 7 + Math.random() * 6; P.p.set([from.x, from.y, from.z], k * 3); P.v.set([aim.x * sp + (Math.random() - .5) * 1.6, aim.y * sp + (Math.random() - .5) * 3.4, aim.z * sp + (Math.random() - .5) * 3], k * 3); P.life[k] = 0; P.ttl[k] = big ? 1.1 + Math.random() * .9 : .7 + Math.random() * .7; P.s[k] = big ? .16 : .035; P.big ??= new Uint8Array(MAX); P.big[k] = big ? 1 : 0; }
  }

  // ---- sound of the pump
  let ac; const hiss = () => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const n = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = n; f.type = 'highpass'; f.frequency.value = 3800; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + .34); s.connect(f).connect(g).connect(ac.destination); s.start(t); } catch (e) {} };

  // ---- state and layout
  let paused = calm, W = 1, H = 1, wide = true, squeeze = -1, press = 0, yaw = 0, vel = 0, back = 0, face = 0, tx = 0, ty = 0, px = 0, py = 0, t = 0, raf = 0, last = 0, seen = true, hold = 0, sharp = 0, spent = 0, frames = 0, before = 0, settled = false, born = performance.now(), resting = false, going = false, keys = [], shots = 0, at3 = 0, goal3 = 0, covered = false;
  function size() {
    W = el.clientWidth || 1; H = el.clientHeight || 1; const d = Math.max(.85, Math.min(devicePixelRatio || 1, 1.5) * [1, .8, .64][sharp]); gl.setPixelRatio(d); gl.setSize(W, H, false); wide = W / H > 1;
    const vh = solo ? Math.max(8.2, 5.2 / (W / H)) : wide ? 8.9 : Math.min(20, Math.max(13.6, 8.65 / Math.max(.3, 1 - 262 / H))), // short phones step back so the words fit under the bottle
      eye = solo || wide ? 3.35 : 8.3 - vh / 2, dist = vh / (2 * Math.tan(cam.fov * Math.PI / 360)); cam.aspect = W / H; cam.position.set(0, eye + (wide || solo ? .35 : 2.5), dist); cam.lookAt(0, eye, 0); cam.updateProjectionMatrix(); pm.uniforms.h.value = H * d / (2 * Math.tan(cam.fov * Math.PI / 360));
    const vw = vh * cam.aspect; // x, y, scale, turn, how far the curls are lifted away
    keys = solo ? [0, 1, 2].map(() => [0, 0, 1, 0, 0]) : wide ? [[vw * (W / H < 1.55 ? .11 : .085), 0, 1, 0, 0], [-vw * .2, .75, 1.42, Math.PI, 9], [vw * .1, 0, 1, Math.PI * 2, 0]] : [[-vw * .16, -.35, 1.04, 0, 0], [0, 2.35, 1.2, Math.PI, 9], [-vw * .16, -.35, 1.04, Math.PI * 2, 0]];
    const L = wide ? vw * .31 : vw * .2, R = vw * .56, top = wide ? 8.6 : 9.0;
    for (const c of curls) { c.x0 = L + (R - L) * c.u + c.jx + c.row * .07; c.position.set(c.x0, top, .5 - c.row * .55); c.scale.set(1.1, c.len * (wide ? 1.12 : .84) * (.72 + c.u * .42), 1.1); }
    wake();
  }
  // Watch the real frame rate. If the device struggles, draw fewer pixels; if that does not help, go back to sharp,
  // rest the idle motion, and on a very slow device hand over to the still picture.
  const finish = avg => { settled = true; resting = avg > 45; if (avg > 66) setTimeout(onSlow); };
  function pace(ms) {
    if (settled || ms > 1000 || last - born < 1500) return; spent += ms; if (++frames < 45 && spent < 1600) return;
    const avg = spent / frames; spent = frames = 0;
    if (before && avg > before * .92) { sharp--; finish(avg); size(); return; }
    if (avg < 21) { if (before) settled = true; return; }
    if (sharp === 2) { finish(avg); return; }
    before = avg; sharp++; size();
  }
  const count = () => curls.length ? curls.filter(c => c.goal > .8).length / curls.length : 0;
  function spray(sound = true) { if (squeeze >= 0 && squeeze < .3) return; squeeze = 0; shots++; back = 0; if (sound) hiss(); wake(); }
  function frame(now) {
    if (signal.aborted) return;
    raf = 0; const gap = now - last, dt = Math.min(.04, gap / 1000 || .016); last = now; if (going) pace(gap); going = false; if (!paused && !resting) t += dt;
    const ease = k => 1 - Math.exp(-dt * k);
    px += (tx - px) * ease(5); py += (ty - py) * ease(5); vel *= Math.exp(-dt * 4); yaw += vel * dt * 60; if (!drag && Math.abs(vel) < .002) { vel = 0; yaw += (Math.round(yaw / (Math.PI * 2)) * Math.PI * 2 - yaw) * ease(squeeze >= 0 ? 7 : .9); }
    face += (back * Math.PI - face) * ease(4.2);
    if (squeeze >= 0) { const s = squeeze; squeeze += dt; if (s > .1 && s < .46) emit(Math.round(dt * (lite ? 480 : 900))); if (squeeze > .8) squeeze = -1; }
    const want = squeeze >= 0 && squeeze < .42 ? 1 : 0; press += (want - press) * ease(want ? 24 : 10); head.rotation.z = -press * .2;
    at3 += (goal3 - at3) * (calm ? 1 : ease(7)); if (Math.abs(goal3 - at3) < .0005) at3 = goal3; const ki = Math.min(1, Math.floor(at3)), kf = at3 - ki, ke = kf * kf * (3 - 2 * kf), [hx, hy, hs, turnTo, lift] = keys[ki].map((v, i) => v + (keys[ki + 1][i] - v) * ke); hair.position.y = lift; if (at3 > .3 && at3 < 1.7) back = 0;
    const bob = Math.sin(t * .9) * .05;
    spin.position.set(hx - press * .08, hy + bob, 0); spin.scale.setScalar(hs); spin.rotation.set(py * .05 + .03, -.2 + yaw + face + turnTo + (at3 < 1 ? at3 : 2 - at3) * .14 + px * .28 + Math.sin(t * .5) * .1, -.05 + press * .02 + Math.sin(t * .7) * .012);
    shadow.position.set(hx, hy - .02, 0); shadow.scale.setScalar(hs * (1 - bob * .8)); shadow.material.opacity = 1 - bob * 2;
    let live = 0;
    for (let k = 0; k < MAX; k++) {
      if (P.life[k] >= P.ttl[k]) { P.a[k] = P.s[k] = 0; continue; } live++; P.life[k] += dt; const f = P.life[k] / P.ttl[k], b = P.big?.[k], i = k * 3, dr = Math.exp(-dt * (b ? 2.3 : 1.7));
      P.v[i] *= dr; P.v[i + 1] = P.v[i + 1] * dr - dt * (b ? .5 : 1.8); P.v[i + 2] *= dr; P.p[i] += P.v[i] * dt; P.p[i + 1] += P.v[i + 1] * dt; P.p[i + 2] += P.v[i + 2] * dt;
      P.s[k] = b ? .16 + f * 1.5 : .04; P.a[k] = b ? (1 - f) * (lite ? .3 : .2) * Math.min(1, f * 10) : (1 - f * f) * .95;
      if (!(k % 5)) for (const c of curls) if (Math.abs(P.p[i] - c.position.x) < .3 && P.p[i + 1] > c.position.y - 5.6 * c.scale.y) { c.goal = Math.min(1, c.goal + .05); c.push = Math.min(1, c.push + .05); }
    }
    mist.visible = live > 0;
    if (live) pg.attributes.position.needsUpdate = pg.attributes.aA.needsUpdate = pg.attributes.aS.needsUpdate = true;
    let moving = false;
    for (const c of curls) { c.wet += (c.goal - c.wet) * ease(2.2); c.push *= Math.exp(-dt * 1.6); if (Math.abs(c.goal - c.wet) > .004 || c.push > .01) moving = true; c.morphTargetInfluences[0] = c.wet; c.material.color.lerpColors(DRY, WET, c.wet); c.material.roughness = .85 - .6 * c.wet; c.rotation.z = Math.sin(t * .8 + c.ph) * .018 + c.push * .13 + px * .012; c.rotation.x = Math.sin(t * .6 + c.ph * 2) * .015; }
    gl.render(scene, cam); const n = count(); if (n !== frame.n) onChange(frame.n = n);
    if (seen && !covered && !document.hidden && ((!paused && !resting) || live || moving || squeeze >= 0 || press > .003 || Math.abs(back * Math.PI - face) > .003 || vel || at3 !== goal3 || now < hold)) { going = true; raf ||= requestAnimationFrame(frame); }
  }
  function wake() { if (raf < 0) return; hold = performance.now() + 900; if (!raf) raf = requestAnimationFrame(frame); }

  // ---- pointer: drag turns the bottle, a click on it sprays
  let drag = null; const ray = new T.Raycaster(), spot = new T.Vector2();
  const over = e => { const r = el.getBoundingClientRect(); ray.setFromCamera(spot.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); return ray.intersectObjects(targets, false).length > 0; };
  const on = (n, f) => el.addEventListener(n, f, {signal});
  on('pointerdown', e => { drag = {x: e.clientX, d: 0, hit: over(e)}; if (e.pointerType === 'mouse') el.setPointerCapture(e.pointerId); wake(); });
  on('pointermove', e => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; if (drag) { const d = e.clientX - drag.x; drag.x = e.clientX; drag.d += Math.abs(d); yaw += d * .009; vel = d * .009; } else if (e.pointerType === 'mouse') el.style.cursor = over(e) ? 'pointer' : 'grab'; wake(); });
  on('pointerup', () => { if (drag && drag.d < 6 && drag.hit) spray(); drag = null; wake(); });
  for (const n of ['pointercancel', 'pointerleave']) on(n, () => { drag = null; tx = ty = 0; wake(); });
  const ro = new ResizeObserver(size); ro.observe(el);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(el);
  document.addEventListener('visibilitychange', wake, {signal}); gl.compile(scene, cam); size();
  // one quiet spray on arrival, so the idea shows itself
  const intro = calm ? 0 : setTimeout(() => { if (!shots) spray(false); }, 2200);
  return {
    spray, turn: () => { back = 1 - back; wake(); return !!back; }, dry: () => { for (const c of curls) c.goal = 0; wake(); },
    pose: (v, jump) => { goal3 = calm ? Math.round(v) : v; if (jump) at3 = goal3; wake(); }, show: v => { covered = !v; if (v) wake(); },
    pause: v => { paused = v; wake(); }, paused: () => paused,
    destroy: () => { life.abort(); clearTimeout(intro); cancelAnimationFrame(raf); raf = -1; ro.disconnect(); io.disconnect(); ac?.close(); gl.dispose(); gl.forceContextLoss(); canvas.remove(); }
  };
}
