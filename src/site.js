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
import { loadFonts, mix, luminance, paper, ink } from './art.js';
import { designLogos, renderLogo, packColors } from './logo.js';
import { loadGenFonts } from './genmark.js';
import { MOTIF_SETS } from './motifs.js';
import { WORLDS, HERO } from './designs.js';

const $ = (s) => document.querySelector(s);
const mobile = () => innerWidth < 760;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const GAP = 18; // distance between little shops

// ---------- brands ----------
const PREFS = { folk: { modern: -0.3, serious: -0.7, bold: 0.8 }, matchbox: { modern: -0.6, bold: 0.7 }, minimal: { modern: 0.6, serious: 0.4, precise: 0.6 }, poster: { modern: 0.4, bold: 0.7 }, label: { modern: -0.4, bold: 0.3 }, monogram: { serious: 0.5, precise: 0.5 }, editorial: { modern: 0.3, serious: 0.6, bold: 0.5 }, heritage: { modern: -0.7, bold: 0.4 } };
function makeBrand(d) {
  const b = {
    name: d.name, tagline: d.tagline, detail: d.detail, pack: d.palette.pack, accent: d.palette.accent, ink: null, style: d.style, centre: 'none',
    fonts: { ...d.fonts }, pattern: { ...d.pattern, image: null }, border: { type: d.border || 'none', size: 0.06, inset: 0.045, color: 'accent', corners: false, image: null },
    motifs: MOTIF_SETS[d.motifs] || MOTIF_SETS.folk, logoScale: 1, logoY: 0, logoPlate: false, artwork: null, textScale: 1, layers: [], els: {}, logoSource: 'spec',
  };
  const dark = luminance(b.pack) < luminance(b.accent) ? b.pack : b.accent;
  const opts = designLogos({ name: d.name, brief: `${d.kind} ${d.tagline}`, type: 'surprise', prefs: PREFS[d.style] || {}, colors: [dark, b.accent], seed: [...d.name].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0 });
  b.logoSpec = opts.find((o) => o.mark?.source === 'gen') || opts[0];
  const spec = (bg) => ({ ...b.logoSpec, name: d.name, colors: { primary: bg === paper(b) ? ink(b) : (luminance(b.pack) < 0.35 ? b.pack : b.accent), secondary: b.accent } });
  b.logoOn = (bg) => { const sp = spec(bg); return renderLogo(sp, packColors(sp, bg, b.accent, luminance(bg) < 0.4 ? '#fbf7ef' : '#1c1a17')).canvas; };
  const sp = spec(paper(b)); b.logo = renderLogo(sp, packColors(sp, paper(b), b.accent, ink(b))).canvas; b.logoHasName = true;
  return b;
}

// ---------- scene ----------
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.4 : 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
scene.add(new THREE.HemisphereLight('#ffffff', '#c9a99a', 1.1));
const sun = new THREE.DirectionalLight('#fff3e6', 2.2); sun.position.set(4, 9, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -4, near: 1, far: 30 }); sun.shadow.bias = -0.0004;
scene.add(sun, sun.target);
const groundMat = new THREE.MeshStandardMaterial({ color: '#efd8cc', roughness: 1 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 80), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.x = 40; ground.receiveShadow = true; scene.add(ground);

const pickables = [], items = [], floaters = [];
function archShape(w, h) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0); return s; }

function worldX(i) { return i * GAP; }
// the stage of each little shop: an arch backdrop, scalloped plinths and floating confetti
function buildSet(w, i) {
  const X = worldX(i), set = new THREE.Group(); set.position.x = X;
  const arch = new THREE.Mesh(new THREE.ShapeGeometry(archShape(10.5, 7.6), 32), new THREE.MeshStandardMaterial({ color: w.arch, roughness: 1 }));
  arch.position.set(0, 0, -3.4); arch.receiveShadow = true; set.add(arch);
  const rim = new THREE.Mesh(new THREE.ShapeGeometry(archShape(11.3, 8.0), 32), new THREE.MeshStandardMaterial({ color: mix(w.arch, '#ffffff', 0.45), roughness: 1 }));
  rim.position.set(0, 0, -3.45); set.add(rim);
  // confetti: little stars, dots and pills drifting in front of the arch
  const shapes = [new THREE.SphereGeometry(0.07, 12, 10), new THREE.CapsuleGeometry(0.035, 0.12, 4, 8), new THREE.TorusGeometry(0.07, 0.025, 8, 16), new THREE.OctahedronGeometry(0.08)];
  for (let k = 0; k < (mobile() ? 14 : 26); k++) {
    const m = new THREE.Mesh(shapes[k % shapes.length], new THREE.MeshStandardMaterial({ color: w.confetti[k % w.confetti.length], roughness: 0.5 }));
    const p = { x: (Math.random() - 0.5) * 10, y: 0.6 + Math.random() * 5.2, z: -2.6 + Math.random() * 3.6 };
    m.position.set(p.x, p.y, p.z); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); set.add(m);
    floaters.push({ m, base: p.y, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.6 });
  }
  scene.add(set);
  return set;
}

function placePack(set, w, d, slot, n, wi, featured) {
  const b = makeBrand(d);
  const built = BUILDERS[d.product](b, { ...DEFAULTS[d.product], ...(d.dims || {}), finish: d.product.includes('can') ? 'metallic' : 'gloss', fold: 1 }, renderer);
  const g = built.group;
  const box = new THREE.Box3().setFromObject(g), size = box.getSize(new THREE.Vector3());
  const flat = size.y < size.x * 0.6;
  const k = Math.min((flat ? 1.1 : 1.95) / size.y, (n === 1 ? 2.6 : n <= 3 ? 2.3 : 1.75) / Math.max(size.x, size.z));
  g.scale.setScalar(k);
  const spread = n === 1 ? 0 : [0, 0, 2.6, 4.4, 4.8, 5.1][n] ?? 5.4, x = n === 1 ? 0 : -spread / 2 + (spread * slot) / (n - 1);
  const ph = flat ? 0.75 + (slot % 2) * 0.3 : 0.22 + ((slot * 37) % 3) * 0.16, pr = Math.max(0.5, Math.max(size.x, size.z) * k * 0.62);
  const plinth = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr * 1.04, ph, 48), new THREE.MeshStandardMaterial({ color: w.plinth, roughness: 0.8 }));
  top.position.y = ph / 2; top.castShadow = top.receiveShadow = true; plinth.add(top);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(pr, 0.045, 10, 40), new THREE.MeshStandardMaterial({ color: mix(w.arch, '#ffffff', 0.15), roughness: 0.7 }));
  lip.rotation.x = Math.PI / 2; lip.position.y = ph; plinth.add(lip);
  plinth.position.set(x, 0, n > 3 ? (slot % 2 ? -0.75 : 0.55) : (slot % 2 ? -0.35 : 0.25)); set.add(plinth);
  const holder = new THREE.Group(); holder.position.set(x, ph - box.min.y * k, plinth.position.z); holder.add(g); set.add(holder);
  g.rotation.y += n === 1 ? -0.5 : (x > 0 ? -0.35 : 0.35);
  const it = { d, w, wi, built, holder, g, baseY: holder.position.y, baseRot: g.rotation.y, hover: 0, spin: 0, open: 1, openTo: 1, height: size.y * k, width: Math.max(size.x, size.z) * k, featured };
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.item = it; pickables.push(o); } });
  items.push(it);
  return it;
}

// ---------- page ----------
const worldsHtml = WORLDS.slice(1, -1).map((w, i) => `
  <section class="shop" id="${w.id}" data-world="${i + 1}">
    <div class="pin"><div class="panel">
      <h2>${w.title}</h2>
      <p>${w.blurb}</p>
      <ul class="names">${w.items.map((d, j) => `<li><button type="button" data-pick="${w.id}:${j}"><span class="dot" style="--c:${d.palette.pack};--d:${d.palette.accent}"></span>${d.name}<small>${d.kind}</small></button></li>`).join('')}</ul>
      <p class="hint">Tap a pack to see why it looks the way it does.</p>
    </div></div>
  </section>`).join('');
$('#shops').innerHTML = worldsHtml;

const card = $('#card');
function openCard(it) {
  state.focus = it; it.spin = 0;
  const d = it.d;
  card.querySelector('.c-kind').textContent = d.kind;
  card.querySelector('h3').textContent = d.name;
  card.querySelector('.c-why').textContent = d.why;
  card.querySelector('.c-sw').innerHTML = [...new Set([d.palette.pack, d.palette.accent])].map((c) => `<span style="--c:${c}"><i></i>${c.toUpperCase()}</span>`).join('');
  card.querySelector('.c-type').innerHTML = `<span style="font-family:'${d.fonts.display}'">${d.fonts.display}</span> <em>with</em> <span>${d.fonts.body}</span>`;
  card.querySelector('.c-tag').textContent = `“${d.tagline}”`;
  const ob = card.querySelector('.c-open'); ob.hidden = !it.built.fold; ob.textContent = 'Open the box';
  card.hidden = false; requestAnimationFrame(() => card.classList.add('in'));
  document.body.classList.add('focused');
}
function closeCard() {
  if (state.focus) { state.focus.openTo = 1; }
  state.focus = null; card.classList.remove('in'); document.body.classList.remove('focused');
  setTimeout(() => { if (!state.focus) card.hidden = true; }, 300);
}
card.querySelector('.c-close').onclick = closeCard;
card.querySelector('.c-open').onclick = (e) => { const it = state.focus; if (!it) return; it.openTo = it.openTo > 0.5 ? 0 : 1; e.target.textContent = it.openTo ? 'Open the box' : 'Close the box'; };
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCard(); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-pick]'); if (!b) return;
  const [wid, j] = b.dataset.pick.split(':'), it = items.find((x) => x.w.id === wid && x.w.items[+j] === x.d && !x.featured);
  if (it) openCard(it);
});
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return; e.preventDefault(); closeCard(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });

// ---------- picking & dragging ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let hovered = null, drag = null;
function pick(e) {
  const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera); return ray.intersectObjects(pickables, false)[0]?.object.userData.item || null;
}
canvas.addEventListener('pointermove', (e) => {
  if (drag) { const it = state.focus; if (it) it.spin += (e.clientX - drag.x) * 0.012; drag.x = e.clientX; return; }
  hovered = pick(e); canvas.style.cursor = hovered ? 'pointer' : state.focus ? 'grab' : 'default';
});
canvas.addEventListener('pointerdown', (e) => {
  const it = pick(e);
  if (state.focus && (!it || it === state.focus)) { drag = { x: e.clientX, moved: 0 }; canvas.setPointerCapture(e.pointerId); return; }
  if (it) openCard(it); else if (state.focus) closeCard();
});
canvas.addEventListener('pointerup', () => { drag = null; });
canvas.addEventListener('pointerleave', () => { hovered = null; });

// ---------- scroll → camera ----------
const state = { focus: null, t: 0, cam: new THREE.Vector3(), look: new THREE.Vector3(), ready: false };
let sections = [];
function measure() { sections = [...document.querySelectorAll('[data-world]')].map((el) => ({ top: el.offsetTop, h: el.offsetHeight, i: +el.dataset.world })); }
function scrollWorld() {
  const y = scrollY + innerHeight * 0.0;
  for (let k = sections.length - 1; k >= 0; k--) {
    const s = sections[k];
    if (y >= s.top) { const f = Math.min(1, (y - s.top) / s.h), sm = (x) => x * x * (3 - 2 * x), m = k === sections.length - 1 ? 0 : sm(Math.max(0, (f - 0.5) / 0.5)); return s.i + m * ((sections[k + 1]?.i ?? s.i) - s.i); }
  }
  return 0;
}
function shot(wf) {
  const mob = mobile(), X = wf * GAP;
  const side = mob ? 0 : -(innerWidth > 1200 ? 2.4 : 2.0); // leave room for the text on the left
  const last = wf > WORLDS.length - 1.5;
  return {
    pos: new THREE.Vector3(X + side * 0.7, mob ? 8.5 : 4.4, mob ? (last ? 14 : 22) : (last ? 10.5 : 13.5)),
    look: new THREE.Vector3(X + side, mob ? (last ? 3.6 : 4.6) : 1.5, 0),
  };
}

function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = mobile() ? 42 : 32; camera.updateProjectionMatrix(); measure();
}
addEventListener('resize', resize);

const bgA = new THREE.Color(), bgB = new THREE.Color();
function worldColors(wf) {
  const i = Math.max(0, Math.min(WORLDS.length - 1, Math.floor(wf))), j = Math.min(WORLDS.length - 1, i + 1), f = wf - i;
  bgA.set(WORLDS[i].bg).lerp(bgB.set(WORLDS[j].bg), f);
  return bgA;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const tt = now / 1000;
  const wf = scrollWorld();
  let target;
  if (state.focus) {
    const it = state.focus, p = it.holder.getWorldPosition(new THREE.Vector3()), h = it.height, mob = mobile();
    const dist = Math.max(3.6, Math.max(h * 2.0, it.width * 1.7) + 1.8) * (mob ? 1.45 : 1);
    target = { pos: new THREE.Vector3(p.x + (mob ? 0 : dist * 0.3), p.y + h * 0.6 + dist * 0.35, p.z + dist), look: new THREE.Vector3(p.x + (mob ? 0 : dist * 0.3), p.y + h * 0.45 - (mob ? dist * 0.22 : 0), p.z) };
  } else target = shot(wf);
  const e = 1 - Math.exp(-dt * (state.focus ? 4 : 5.5));
  if (!state.ready) { state.cam.copy(target.pos); state.look.copy(target.look); state.ready = true; }
  state.cam.lerp(target.pos, e); state.look.lerp(target.look, e);
  camera.position.copy(state.cam); camera.lookAt(state.look);
  const camWorld = (state.look.x + (mobile() ? 0 : (innerWidth > 1200 ? 2.4 : 2.0))) / GAP;
  const bg = worldColors(Math.max(0, camWorld)); scene.background = bg; scene.fog = null;
  groundMat.color.copy(bg).lerp(new THREE.Color('#000000'), 0.05);
  sun.position.set(state.look.x + 4, 9, 6); sun.target.position.set(state.look.x, 0, 0);
  for (const it of items) {
    const hov = (hovered === it && !state.focus) || state.focus === it ? 1 : 0;
    it.hover += (hov - it.hover) * Math.min(1, dt * 8);
    const idle = reduce ? 0 : Math.sin(tt * 0.6 + it.baseY * 3) * 0.12;
    it.holder.position.y = it.baseY + it.hover * 0.12 + (reduce ? 0 : Math.sin(tt * 1.1 + it.baseRot * 5) * 0.015);
    const rotT = it.baseRot + idle + it.spin + (state.focus === it && !drag && !reduce ? tt * 0.0 : 0);
    it.g.rotation.y += (rotT - it.g.rotation.y) * Math.min(1, dt * 6);
    if (it.built.fold) { it.open += (it.openTo - it.open) * Math.min(1, dt * 3.5); it.built.fold(it.open); }
  }
  if (!reduce) for (const f of floaters) { f.m.position.y = f.base + Math.sin(tt * f.sp + f.ph) * 0.18; f.m.rotation.y += dt * f.sp * 0.6; }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// ---------- boot: first shop fast, the rest while you read ----------
async function boot() {
  const bar = $('#load i'), say = $('#load span');
  await loadFonts(...new Set(WORLDS.flatMap((w) => w.items.flatMap((d) => [d.fonts.display, d.fonts.body]))));
  await loadGenFonts();
  resize();
  const sets = WORLDS.map((w, i) => buildSet(w, i));
  // the first screen: a little crowd of favourites
  HERO.forEach(([wid, j], k) => { const w = WORLDS.find((x) => x.id === wid); placePack(sets[0], WORLDS[0], w.items[j], k, HERO.length, 0, true); });
  bar.style.width = '35%';
  requestAnimationFrame(frame);
  $('#load').classList.add('done'); setTimeout(() => $('#load').remove(), 700);
  const jobs = [];
  WORLDS.forEach((w, i) => { if (i) w.items.forEach((d, j) => jobs.push(() => placePack(sets[i], w, d, j, w.items.length, i, false))); });
  const next = () => { const j = jobs.shift(); if (!j) return; j(); setTimeout(next, 30); };
  next();
  say.textContent = 'Unpacking…';
}
boot().catch((e) => { console.error(e); $('#load span').textContent = 'Something went wrong loading the 3D. Try refreshing.'; });
