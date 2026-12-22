// The lock of hair on the Hair care guide. set(step) moves it from dry, to washed and stretched,
// to defined, to a soft finished curl; values between steps blend.
import * as T from 'three';

// define, wet, length, shine
const STEPS = [[0, 0, 1, .86], [.45, 1, 1.24, .3], [1, .75, 1.02, .24], [1, .2, .96, .42]];

export function mountCurl(el, {label = ''} = {}) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, lite = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
  const canvas = document.createElement('canvas'), life = new AbortController(), {signal} = life;
  canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', label); el.prepend(canvas);
  let gl;
  try { gl = new T.WebGLRenderer({canvas, antialias: true, stencil: false, alpha: true}); } catch (error) { canvas.remove(); throw error; }
  gl.toneMapping = T.NeutralToneMapping; gl.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 60);
  {
    const s = new T.Scene(); s.background = new T.Color(.5, .5, .47);
    const panel = (x, y, z, w, h, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(p, p, p * .96), side: 2})); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    panel(-6, 3, 4, 2.4, 9, 7); panel(6, 4, 1, 1.6, 8, 5); panel(0, 8, -1, 9, 4, 4);
    const g = new T.PMREMGenerator(gl); scene.environment = g.fromScene(s, .025).texture; g.dispose();
  }
  const key = new T.DirectionalLight(0xfff4e0, 1.6); key.position.set(-5, 5, 6); scene.add(key);

  const L = 6, lock = new T.Group(), strands = [], DRY = new T.Color(0x5b4236), WET = new T.Color(0x22120c); scene.add(lock);
  function tube(seed, w) {
    const pts = Array.from({length: 200}, (_, i) => { const t = i / 199, a = t * (7.5 + seed * .35) * Math.PI * 2 + seed * 2.1, fr = 1 - w, n = Math.sin(i * 1.7 + seed * 5) * Math.sin(i * .61 + seed) + .6 * Math.sin(i * 2.9 + seed * 3), r = (.36 + fr * .1 + fr * n * .13) * Math.min(1, t * 7) * (1 - .3 * t); return new T.Vector3(Math.cos(a) * r + fr * Math.sin(i * .23 + seed) * .16, -t * L * (w ? 1 : .84) + fr * n * .06, Math.sin(a) * r); });
    // Both shapes measure each ring from the same outward direction, so the strand keeps its thickness while it changes.
    const rings = lite ? 220 : 360, sides = lite ? 6 : 8, curve = new T.CatmullRomCurve3(pts), pos = [], nor = [], idx = [], P = new T.Vector3(), D = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), V = new T.Vector3();
    for (let j = 0; j <= rings; j++) {
      const u = j / rings, a = u * (7.5 + seed * .35) * Math.PI * 2 + seed * 2.1, k = (w ? .085 : .066) * (u > .8 ? Math.sqrt(Math.max(0, 1 - (u - .8) / .2)) : 1);
      curve.getPoint(u, P); curve.getTangent(u, D); A.set(Math.cos(a), 0, Math.sin(a)); A.addScaledVector(D, -A.dot(D)).normalize(); B.crossVectors(D, A);
      for (let s = 0; s <= sides; s++) { const q = s / sides * Math.PI * 2; V.copy(A).multiplyScalar(Math.cos(q)).addScaledVector(B, Math.sin(q)); pos.push(P.x + V.x * k, P.y + V.y * k, P.z + V.z * k); nor.push(V.x, V.y, V.z); }
      if (j) for (let s = 0; s < sides; s++) { const c = j * (sides + 1) + s, d = c - sides - 1; idx.push(d, c, d + 1, c, c + 1, d + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    return g;
  }
  const N = 7;
  for (let i = 0; i < N; i++) {
    const g = tube(i, 0), h = tube(i, 1); g.morphAttributes.position = [h.attributes.position]; g.morphAttributes.normal = [h.attributes.normal]; h.dispose();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({color: DRY.clone(), roughness: .86, side: 2})), a = i / (N - 1) - .5;
    m.frustumCulled = false; m.x0 = a * 3.1; m.position.set(m.x0, 0, Math.sin(i * 2.4) * .45); m.len = .86 + .14 * Math.sin(i * 1.9 + 1); m.ph = i * 1.3; strands.push(m); lock.add(m);
  }

  let goal = 0, at = 0, tx = 0, px = 0, t = 0, raf = 0, last = 0, seen = true, idle = !calm, going = false, frames = 0, spent = 0;
  function size() {
    const W = el.clientWidth || 1, H = el.clientHeight || 1; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); gl.setSize(W, H, false);
    cam.aspect = W / H; const vh = Math.max(7.4, 4.6 / cam.aspect); cam.position.set(0, 0, vh / (2 * Math.tan(cam.fov * Math.PI / 360))); cam.updateProjectionMatrix();
    lock.position.y = vh / 2 + .3; lock.scale.setScalar(1); lock.spread = Math.min(1.5, Math.max(1, vh * cam.aspect / 6.2)); wake();
  }
  function frame(now) {
    raf = 0; if (signal.aborted) return;
    const gap = now - last, dt = Math.min(.04, gap / 1000 || .016); last = now;
    // a very slow device keeps the curl still between steps
    if (going && gap < 1000 && frames < 40) { spent += gap; if (++frames === 40 && spent / 40 > 45) idle = false; }
    going = false; if (idle) t += dt;
    at += (goal - at) * (calm ? 1 : 1 - Math.exp(-dt * 5)); if (Math.abs(goal - at) < .001) at = goal; px += (tx - px) * (1 - Math.exp(-dt * 4));
    const i = Math.min(STEPS.length - 2, Math.floor(at)), f = at - i, [define, wet, long, rough] = STEPS[i].map((v, k) => v + (STEPS[i + 1][k] - v) * f);
    for (const m of strands) {
      m.morphTargetInfluences[0] = define; m.material.color.lerpColors(DRY, WET, wet); m.material.roughness = rough;
      m.scale.set(1, long * m.len, 1); m.position.x = m.x0 * lock.spread * (1 - wet * .22);
      m.rotation.set(Math.sin(t * .6 + m.ph) * .02, m.ph + at * .7 + px * .5, Math.sin(t * .8 + m.ph) * .022 + px * .03);
    }
    gl.render(scene, cam);
    if (seen && !document.hidden && (idle || at !== goal || Math.abs(tx - px) > .004)) { going = true; raf ||= requestAnimationFrame(frame); }
  }
  function wake() { if (!raf && !signal.aborted) raf = requestAnimationFrame(frame); }
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; wake(); }, {signal});
  el.addEventListener('pointerleave', () => { tx = 0; wake(); }, {signal});
  const ro = new ResizeObserver(size); ro.observe(el);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(el);
  document.addEventListener('visibilitychange', wake, {signal}); size();
  return {set: v => { goal = calm ? Math.round(v) : v; wake(); }, destroy: () => { life.abort(); cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); gl.dispose(); gl.forceContextLoss(); canvas.remove(); }};
}
