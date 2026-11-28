import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/fraunces/latin-400.css';
import '@fontsource/fraunces/latin-700.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/bebas-neue/latin-400.css';
import '@fontsource/young-serif/latin-400.css';
import '@fontsource/shrikhand/latin-400.css';
import '@fontsource/abril-fatface/latin-400.css';
import '@fontsource/rozha-one/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-700.css';
import '@fontsource/unbounded/latin-400.css';
import '@fontsource/unbounded/latin-700.css';
import '@fontsource/syne/latin-500.css';
import '@fontsource/syne/latin-700.css';
import '@fontsource/dm-serif-display/latin-400.css';
import '@fontsource/mukta/latin-400.css';
import './site.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BUILDERS, DEFAULTS } from './products.js';
import { loadFonts, mix, luminance, paper, ink, paintFace } from './art.js';
import { designLogos, renderLogo, packColors } from './logo.js';
import { loadGenFonts } from './genmark.js';
import { MOTIF_SETS } from './motifs.js';
import { PRODUCTS, LID } from './designs.js';

const $ = (s) => document.querySelector(s);
const mobile = () => innerWidth < 760;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- brands ----------
const PREFS = { folk: { modern: -0.3, serious: -0.7, bold: 0.8 }, matchbox: { modern: -0.6, bold: 0.7 }, minimal: { modern: 0.6, serious: 0.4, precise: 0.6 }, poster: { modern: 0.4, bold: 0.7 }, label: { modern: -0.4, bold: 0.3 }, monogram: { serious: 0.5, precise: 0.5 }, editorial: { modern: 0.3, serious: 0.6, bold: 0.5 }, heritage: { modern: -0.7, bold: 0.4 } };
function makeBrand(d) {
  const b = {
    name: d.name, tagline: d.tagline, detail: d.detail, pack: d.palette.pack, accent: d.palette.accent, ink: null, style: d.style, centre: 'none',
    fonts: { ...d.fonts }, pattern: { opacity: 1, ...d.pattern, image: d._tile || null, type: d._tile ? 'image' : d.pattern.type }, border: { type: d.border || 'none', size: 0.06, inset: 0.045, color: 'accent', corners: false, image: null },
    motifs: MOTIF_SETS[d.motifs] || MOTIF_SETS.folk, third: d.third, hero: d.hero, label: d.label, logoScale: 1, logoY: 0, logoPlate: false, artwork: null, textScale: 1, layers: [], els: {}, logoSource: 'spec',
  };
  const dark = luminance(b.pack) < luminance(b.accent) ? b.pack : b.accent;
  const opts = designLogos({ name: d.name, brief: `${d.kind} ${d.tagline}`, type: 'surprise', prefs: PREFS[d.style] || {}, colors: [dark, b.accent], seed: [...d.name].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0 });
  b.logoSpec = opts.find((o) => o.mark?.source === 'gen') || opts[0];
  const spec = (bg) => ({ ...b.logoSpec, name: d.name, colors: { primary: bg === paper(b) ? ink(b) : (luminance(b.pack) < 0.35 ? b.pack : b.accent), secondary: b.accent } });
  b.logoOn = (bg) => { const sp = spec(bg); return renderLogo(sp, packColors(sp, bg, b.accent, luminance(bg) < 0.4 ? '#fbf7ef' : '#1c1a17')).canvas; };
  if (d._wrap) b.artwork = d._wrap;
  const sp = spec(paper(b)); b.logo = renderLogo(sp, packColors(sp, paper(b), b.accent, ink(b))).canvas; b.logoHasName = true;
  return b;
}

// ---------- scene ----------
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.5 : 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#f6e2d8');
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
scene.add(new THREE.HemisphereLight('#ffffff', '#d7b3a4', 1.15));
const sun = new THREE.DirectionalLight('#fff3e6', 2.3); sun.position.set(5, 12, 7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -0.0004;
scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: '#f1d6ca', roughness: 1 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

// the big gift box: pink outside, warm paper inside, a 3×3 grid of compartments
const BW = 9, BD = 7.2, BH = 1.35, T = 0.12;
const boxG = new THREE.Group(); scene.add(boxG);
const outMat = new THREE.MeshStandardMaterial({ color: '#f4a6be', roughness: 0.75 });
const inMat = new THREE.MeshStandardMaterial({ color: '#fbe6da', roughness: 0.95 });
const divMat = new THREE.MeshStandardMaterial({ color: '#fff5ee', roughness: 0.9 });
const slab = (w, h, d, x, y, z, m) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; boxG.add(k); return k; };
slab(BW, T, BD, 0, T / 2, 0, inMat);
slab(BW, BH, T, 0, BH / 2, BD / 2 - T / 2, outMat); slab(BW, BH, T, 0, BH / 2, -BD / 2 + T / 2, outMat);
slab(T, BH, BD, BW / 2 - T / 2, BH / 2, 0, outMat); slab(T, BH, BD, -BW / 2 + T / 2, BH / 2, 0, outMat);
const DH = 0.42;
for (const f of [-1 / 6, 1 / 6]) { slab(0.1, DH, BD - 2 * T, f * BW * 2, DH / 2 + T, 0, divMat); slab(BW - 2 * T, DH, 0.1, 0, DH / 2 + T, f * BD * 2, divMat); }
// a soft ribbon over the front wall
const ribMat = new THREE.MeshStandardMaterial({ color: '#2f8f5b', roughness: 0.5 });
slab(0.5, BH + 0.02, T + 0.04, 0, BH / 2, BD / 2 - T / 2, ribMat);
const cellW = (BW - 2 * T) / 3, cellD = (BD - 2 * T) / 3;
const cellPos = (i) => new THREE.Vector3(((i % 3) - 1) * cellW, T, (Math.floor(i / 3) - 1) * cellD);

const pickables = [], items = [], floaters = [];
function fitPack(d, maxW, maxD, maxH) {
  const b = makeBrand(d);
  const built = BUILDERS[d.product](b, { ...DEFAULTS[d.product], ...(d.dims || {}), finish: d.product.includes('can') ? 'metallic' : 'gloss', fold: 1 }, renderer);
  const g = built.group, box = new THREE.Box3().setFromObject(g), size = box.getSize(new THREE.Vector3());
  const k = Math.min(maxH / size.y, maxW / size.x, maxD / size.z);
  g.scale.setScalar(k);
  const holder = new THREE.Group(); holder.add(g); g.position.y = -box.min.y * k;
  return { built, g, holder, h: size.y * k, w: Math.max(size.x, size.z) * k };
}
function placeProduct(d, i) {
  const f = fitPack(d, cellW * 0.82, cellD * 0.82, 1.9);
  const home = cellPos(i); f.holder.position.copy(home); f.g.rotation.y = ((i % 3) - 1) * -0.35 + (d.product === 'lidbox' || d.product === 'drawer' ? 0 : 0.4);
  scene.add(f.holder);
  const it = { d, i, ...f, home, baseRot: f.g.rotation.y, hover: 0, spin: 0, t: 0, to: 0, open: 1, openTo: 1 };
  f.g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.item = it; pickables.push(o); } });
  items.push(it); return it;
}
function placeLid() { // a flat lid with the shop's name printed on it, leaning on the back of the box
  const b = makeBrand(LID), L = BD + 0.2, W = BW + 0.2, th = 1.15;
  const tex = new THREE.CanvasTexture(paintFace(b, 'front', W / L, 1800)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const side = new THREE.MeshStandardMaterial({ color: '#f06a9b', roughness: 0.7 }), top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 });
  const lid = new THREE.Mesh(new THREE.BoxGeometry(W, 0.28, L), [side, side, top, side, side, side]);
  lid.rotation.x = th; lid.position.set(0, (L / 2) * Math.sin(th) + 0.02, -BD / 2 - 0.45 - (L / 2) * Math.cos(th));
  lid.castShadow = lid.receiveShadow = true; scene.add(lid);
}
// confetti around the box
const shapes = [new THREE.SphereGeometry(0.09, 12, 10), new THREE.CapsuleGeometry(0.045, 0.16, 4, 8), new THREE.TorusGeometry(0.09, 0.03, 8, 16), new THREE.OctahedronGeometry(0.1)];
const conf = ['#f06a9b', '#5fb4e6', '#f3c12b', '#2f8f5b', '#ff8a3d', '#fff3e2'];
for (let k = 0; k < (mobile() ? 22 : 40); k++) {
  const m = new THREE.Mesh(shapes[k % 4], new THREE.MeshStandardMaterial({ color: conf[k % conf.length], roughness: 0.5 }));
  const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * 5, p = { x: Math.cos(a) * r, y: 0.6 + Math.random() * 4, z: Math.sin(a) * r * 0.8 };
  m.position.set(p.x, p.y, p.z); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); scene.add(m);
  floaters.push({ m, base: p.y, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.6 });
}

// ---------- picking a product out of the box ----------
const state = { focus: null, cam: new THREE.Vector3(), look: new THREE.Vector3(), ready: false };
const STAGE = new THREE.Vector3(0, 2.6, 4.6);
const card = $('#card');
function show(it) {
  if (state.focus && state.focus !== it) { state.focus.to = 0; state.focus.openTo = 1; }
  state.focus = it; it.to = 1; it.spin = 0;
  const d = it.d;
  card.querySelector('.c-kind').textContent = d.kind;
  card.querySelector('h3').textContent = d.name;
  card.querySelector('.c-tag').textContent = `“${d.tagline}”`;
  card.querySelector('.c-why').textContent = d.why;
  card.querySelector('.c-sw').innerHTML = [...new Set([d.palette.pack, d.palette.accent, d.third].filter(Boolean))].map((c) => `<span style="--c:${c}"><i></i>${c.toUpperCase()}</span>`).join('');
  card.querySelector('.c-type').innerHTML = `<span style="font-family:'${d.fonts.display}'">${d.fonts.display}</span> <em>with</em> <span>${d.fonts.body}</span>`;
  const ob = card.querySelector('.c-open'); ob.hidden = !it.built.fold; ob.textContent = 'Open the box';
  card.querySelector('.c-count').textContent = `${it.i + 1} of ${items.length}`;
  card.hidden = false; requestAnimationFrame(() => card.classList.add('in'));
  document.body.classList.add('focused'); $('#hint').classList.add('gone');
}
function putBack() {
  if (state.focus) { state.focus.to = 0; state.focus.openTo = 1; }
  state.focus = null; card.classList.remove('in'); document.body.classList.remove('focused');
  setTimeout(() => { if (!state.focus) card.hidden = true; }, 300);
}
const step = (k) => { if (!state.focus) return; show(items[(state.focus.i + k + items.length) % items.length]); };
card.querySelector('.c-close').onclick = putBack;
card.querySelector('.c-back').onclick = putBack;
card.querySelector('.c-prev').onclick = () => step(-1);
card.querySelector('.c-next').onclick = () => step(1);
card.querySelector('.c-open').onclick = (e) => { const it = state.focus; if (!it) return; it.openTo = it.openTo > 0.5 ? 0 : 1; e.target.textContent = it.openTo ? 'Open the box' : 'Close the box'; };
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { putBack(); $('#about').close?.(); }
  if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1);
});
$('#about-btn').onclick = () => $('#about').showModal();
$('#about .x').onclick = () => $('#about').close();

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let hovered = null, drag = null;
function pick(e) {
  const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera); return ray.intersectObjects(pickables, false)[0]?.object.userData.item || null;
}
canvas.addEventListener('pointermove', (e) => {
  if (drag) { const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); if (state.focus) state.focus.spin += dx * 0.012; return; }
  hovered = pick(e); canvas.style.cursor = hovered && hovered !== state.focus ? 'pointer' : state.focus ? 'grab' : 'default';
});
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, moved: 0, it: pick(e) }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointerup', () => {
  const d = drag; drag = null; if (!d || d.moved > 6) return;
  if (d.it && d.it !== state.focus) show(d.it); else if (!d.it && state.focus) putBack();
});

// ---------- camera & animation ----------
function views() {
  const mob = mobile();
  const box = mob ? { pos: new THREE.Vector3(0, 24, 15.5), look: new THREE.Vector3(0, 0, -5.5) } : { pos: new THREE.Vector3(0, 11.5, 10.5), look: new THREE.Vector3(innerWidth > 1100 ? -1.6 : -0.8, 0.2, 0.6) };
  const st = mob ? { pos: new THREE.Vector3(0, STAGE.y + 0.8, STAGE.z + 7.4), look: new THREE.Vector3(0, STAGE.y - 1.3, STAGE.z) } : { pos: new THREE.Vector3(innerWidth > 1100 ? 1.05 : 0.8, STAGE.y + 1.1, STAGE.z + 5.6), look: new THREE.Vector3(innerWidth > 1100 ? 1.15 : 0.9, STAGE.y + 0.7, STAGE.z) };
  return { box, st };
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = mobile() ? 44 : 34; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const tt = now / 1000;
  const V = views(), target = state.focus ? V.st : V.box;
  const e = 1 - Math.exp(-dt * 3.2);
  if (!state.ready) { state.cam.copy(target.pos); state.look.copy(target.look); state.ready = true; }
  state.cam.lerp(target.pos, e); state.look.lerp(target.look, e);
  camera.position.copy(state.cam); camera.lookAt(state.look);
  for (const it of items) {
    it.t += Math.sign(it.to - it.t) * Math.min(Math.abs(it.to - it.t), dt / 0.9);
    const k = ease(it.t), stageScale = Math.min(2.5 / it.h, 3.3 / it.w, 2.2);
    const pos = it.home.clone().lerp(STAGE.clone().setY(STAGE.y - it.h * stageScale * 0.5), k); pos.y += Math.sin(Math.PI * k) * 1.6;
    const hov = hovered === it && !state.focus ? 1 : 0; it.hover += (hov - it.hover) * Math.min(1, dt * 8);
    it.holder.position.copy(pos); it.holder.position.y += it.hover * 0.25 + (it.t > 0.99 && !reduce ? Math.sin(tt * 1.4) * 0.05 : 0);
    it.holder.scale.setScalar(1 + (stageScale - 1) * k);
    const auto = state.focus === it && !drag && !reduce ? dt * 0.45 : 0; it.spin += auto;
    const rot = it.baseRot * (1 - k) + it.spin * k + (reduce ? 0 : Math.sin(tt * 0.7 + it.i) * 0.06 * (1 - k));
    it.g.rotation.y = rot;
    if (it.built.fold) { it.open += (it.openTo - it.open) * Math.min(1, dt * 3.5); it.built.fold(it.open); }
  }
  if (!reduce) for (const f of floaters) { f.m.position.y = f.base + Math.sin(tt * f.sp + f.ph) * 0.2; f.m.rotation.y += dt * f.sp * 0.6; }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// ---------- boot ----------
async function loadImg(src) { return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }); }
async function boot() {
  const bar = $('#load i');
  await loadFonts(...new Set([...PRODUCTS, LID].flatMap((d) => [d.fonts.display, d.fonts.body])));
  await loadGenFonts();
  for (const d of PRODUCTS) { if (d.tile) d._tile = await loadImg(d.tile); if (d.wrap) d._wrap = await loadImg(d.wrap); }
  resize(); bar.style.width = '30%';
  placeLid();
  const jobs = PRODUCTS.map((d, i) => () => placeProduct(d, i));
  let n = 0;
  const next = () => { const j = jobs.shift(); if (!j) { $('#load').classList.add('done'); setTimeout(() => $('#load').remove(), 700); return; } j(); n++; bar.style.width = `${30 + (70 * n) / PRODUCTS.length}%`; setTimeout(next, 16); };
  requestAnimationFrame(frame); next();
}
boot().catch((e) => { console.error(e); $('#load span').textContent = 'Something went wrong loading the 3D. Try refreshing.'; });
