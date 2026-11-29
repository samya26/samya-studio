import '@fontsource/fraunces/latin-400.css';
import '@fontsource/fraunces/latin-600.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/caveat/latin-600.css';
import './site.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PRODUCTS } from './designs.js';

const $ = (s) => document.querySelector(s);
const mobile = () => innerWidth < 760;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- renderer & light: soft daylight, like a product photo on a table ----------
const canvas = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#ece7e0'); scene.fog = new THREE.Fog('#ece7e0', 38, 75);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.75;
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
scene.add(new THREE.HemisphereLight('#ffffff', '#cbbfb2', 0.7));
const sun = new THREE.DirectionalLight('#fff6ec', 2.0);
sun.position.set(-6, 14, 8); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 10; sun.shadow.blurSamples = 16; sun.shadow.bias = -0.0005;
Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 44 });
scene.add(sun);
const table = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: '#e6e0d8', roughness: 1 }));
table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);

// ---------- kraft cardboard, drawn procedurally (fibres, specks, slight blotches) ----------
function kraft(base = '#b98b5c', size = 1024) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * size, y = Math.random() * size, r = 40 + Math.random() * 160, gr = g.createRadialGradient(x, y, 0, x, y, r);
    const d = Math.random() < 0.5 ? '0,0,0' : '255,240,220'; gr.addColorStop(0, `rgba(${d},0.05)`); gr.addColorStop(1, `rgba(${d},0)`);
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * size, y = Math.random() * size, a = Math.random() * Math.PI, l = 2 + Math.random() * 9;
    g.strokeStyle = Math.random() < 0.5 ? 'rgba(60,35,15,0.10)' : 'rgba(255,235,205,0.10)'; g.lineWidth = 0.6 + Math.random() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(40,22,8,${0.1 + Math.random() * 0.25})`; g.fillRect(Math.random() * size, Math.random() * size, 1.2, 1.2); }
  return c;
}
function texOf(c, rep = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t; }
const outer = kraft('#b4875a'), inner = kraft('#c9a37a');
const outerMat = new THREE.MeshStandardMaterial({ map: texOf(outer, 2), bumpMap: texOf(outer, 2), bumpScale: 0.6, roughness: 0.92 });
const innerMat = new THREE.MeshStandardMaterial({ map: texOf(inner, 2), bumpMap: texOf(inner, 2), bumpScale: 0.5, roughness: 0.95 });

// ---------- the box: open kraft walls, a bed of paper shred inside ----------
const BW = 10.6, BD = 6.9, BH = 1.2, T = 0.09;
const box = new THREE.Group(); scene.add(box);
{
  const floor = new THREE.Mesh(new RoundedBoxGeometry(BW, T, BD, 2, 0.03), innerMat); floor.position.y = T / 2; floor.receiveShadow = true; box.add(floor);
  for (const [w, d, x, z] of [[BW, T, 0, BD / 2 - T / 2], [BW, T, 0, -BD / 2 + T / 2], [T, BD, BW / 2 - T / 2, 0], [T, BD, -BW / 2 + T / 2, 0]]) {
    const wall = new THREE.Mesh(new RoundedBoxGeometry(w, BH, d, 2, 0.025), outerMat);
    wall.position.set(x, BH / 2, z); wall.castShadow = wall.receiveShadow = true; box.add(wall);
  }
  const geo = new THREE.BoxGeometry(0.26, 0.008, 0.06), n = mobile() ? 1800 : 3400;
  const shred = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
  const tones = ['#c79a68', '#b9895a', '#d6b285', '#a87a4c', '#cfa577'];
  for (let i = 0; i < n; i++) {
    const x = (Math.random() - 0.5) * (BW - 0.35), z = (Math.random() - 0.5) * (BD - 0.35), y = T + Math.random() * 0.34;
    e.set((Math.random() - 0.5) * 2.2, Math.random() * Math.PI, (Math.random() - 0.5) * 2.2); q.setFromEuler(e);
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(0.7 + Math.random() * 0.8, 1, 1)); shred.setMatrixAt(i, m);
    shred.setColorAt(i, col.set(tones[i % tones.length]));
  }
  shred.castShadow = shred.receiveShadow = true; box.add(shred);
}
const BED = T + 0.3; // products sit on the shred
// the lid leans on the back wall, with a small ink stamp (built once the font has loaded)
function makeLid() {
  const c = kraft('#b4875a', 1024), g = c.getContext('2d');
  g.save(); g.translate(512, 512); g.rotate(-0.04); g.globalAlpha = 0.8; g.fillStyle = '#2b1d14'; g.strokeStyle = '#2b1d14';
  g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 170, 0, Math.PI * 2); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 150, 0, Math.PI * 2); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 92px Fraunces, Georgia, serif'; g.fillText('samya.', 0, -8);
  g.font = '500 24px Inter, sans-serif'; g.fillText('P A C K A G I N G', 0, 70); g.restore();
  const top = new THREE.MeshStandardMaterial({ map: texOf(c), bumpMap: texOf(outer), bumpScale: 0.6, roughness: 0.9 });
  const L = BD + 0.25, W = BW + 0.25, tilt = 1.2;
  const lid = new THREE.Mesh(new RoundedBoxGeometry(W, 0.12, L, 2, 0.03), [outerMat, outerMat, top, outerMat, outerMat, outerMat]);
  lid.rotation.x = tilt; lid.position.set(0, (L / 2) * Math.sin(tilt) + 0.06, -BD / 2 - 0.15 - (L / 2) * Math.cos(tilt));
  lid.castShadow = lid.receiveShadow = true; scene.add(lid);
  const lt = decal(tape(420), 0.55, 0.95, 0.35); lt.position.set(0.1, -L / 2 + 0.95 / 2, 0.062); lt.rotation.set(-Math.PI / 2, 0, Math.PI); // torn tape left on the lid edge
  lt.position.set(0.1, 0.062, L / 2 - 0.95 / 2); lid.add(lt);
}

// ---------- details that make it a real, shipped box ----------
function decal(c, w, h, rough = 0.85) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texOf(c), transparent: true, roughness: rough, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.receiveShadow = true; return m;
}
function shippingLabel() {
  const c = document.createElement('canvas'); c.width = 640; c.height = 400; const g = c.getContext('2d');
  g.fillStyle = '#fbf7ef'; g.fillRect(0, 0, 640, 400);
  g.fillStyle = '#231915'; g.fillRect(0, 0, 640, 64);
  g.fillStyle = '#fbf7ef'; g.font = '600 36px Fraunces, Georgia, serif'; g.fillText('samya.', 22, 45);
  g.font = '600 18px Inter, sans-serif'; g.textAlign = 'right'; g.fillText('PRIORITY · DESIGN MAIL', 618, 40); g.textAlign = 'left';
  g.fillStyle = '#231915'; g.font = '600 15px Inter, sans-serif';
  g.fillText('FROM', 22, 100); g.fillText('TO', 22, 178); g.fillText('CONTENTS', 340, 100);
  g.font = '500 21px Inter, sans-serif'; g.fillText('Samya Chadha', 22, 128); g.fillText('Design Studio, India', 22, 152);
  g.font = '600 40px Caveat, cursive'; g.fillText('You! :)', 22, 218);
  g.font = '500 20px Inter, sans-serif'; g.fillText('9 packaging designs', 340, 128); g.fillText('3 bags · 4 cups', 340, 152); g.fillText('2 shoe boxes', 340, 176);
  g.fillRect(22, 246, 596, 2);
  for (let x = 22, i = 0; x < 470; i++) { const w = [2, 4, 2, 6, 3][(i * 7) % 5]; g.fillRect(x, 268, w, 90); x += w + [3, 2, 5, 3][(i * 3) % 4]; }
  g.font = '500 16px Inter, sans-serif'; g.fillText('SMY-2026-0009', 22, 382);
  g.strokeStyle = '#c0392b'; g.lineWidth = 4; g.strokeRect(492, 270, 126, 86); g.fillStyle = '#c0392b'; g.font = '700 24px Inter, sans-serif'; g.textAlign = 'center';
  g.fillText('FRAGILE', 555, 306); g.font = '600 14px Inter, sans-serif'; g.fillText('HANDLE WITH', 555, 328); g.fillText('CARE', 555, 346);
  return c;
}
function stamp() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.globalAlpha = 0.78; g.strokeStyle = g.fillStyle = '#2b1d14'; g.lineWidth = 8;
  for (const x of [80, 200]) { g.beginPath(); g.moveTo(x, 210); g.lineTo(x, 70); g.stroke(); g.beginPath(); g.moveTo(x - 36, 100); g.lineTo(x, 46); g.lineTo(x + 36, 100); g.fill(); }
  g.font = '700 40px Inter, sans-serif'; g.fillText('THIS', 280, 112); g.fillText('SIDE UP', 280, 162);
  g.globalCompositeOperation = 'destination-out'; // worn ink
  for (let i = 0; i < 900; i++) { g.globalAlpha = Math.random() * 0.6; g.fillRect(Math.random() * 512, Math.random() * 256, 3, 3); }
  return c;
}
function tape(len = 512) {
  const c = document.createElement('canvas'); c.width = 128; c.height = len; const g = c.getContext('2d');
  g.fillStyle = 'rgba(196,150,96,0.88)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 0);
  for (let y = 0; y <= 40; y += 4) g.lineTo(128 - (y % 8 ? 0 : 4), y);
  g.lineTo(128, len);
  for (let x = 128; x >= 0; x -= 8) g.lineTo(x, len - (x % 16 ? 10 : 0) - Math.random() * 8); // torn edge
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,240,215,0.25)'; g.lineWidth = 2; for (let y = 6; y < len; y += 11) { g.beginPath(); g.moveTo(4, y); g.lineTo(124, y + 2); g.stroke(); }
  return c;
}
function noteCard() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 360; const g = c.getContext('2d');
  g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 512, 360);
  g.strokeStyle = '#e8dcc8'; g.lineWidth = 2; for (let y = 120; y < 340; y += 46) { g.beginPath(); g.moveTo(30, y); g.lineTo(482, y); g.stroke(); }
  g.fillStyle = '#2b1d14'; g.font = '600 64px Caveat, cursive'; g.fillText('Thanks for', 40, 100); g.fillText('opening!', 40, 160);
  g.font = '600 48px Caveat, cursive'; g.fillStyle = '#b3261e'; g.fillText('pick one up  ♥', 40, 240); g.fillStyle = '#2b1d14'; g.fillText('— Samya', 250, 318);
  return c;
}
function decorate() {
  const zf = BD / 2 + 0.006;
  const label = decal(shippingLabel(), 1.6, 1.0); label.position.set(-BW / 2 + 1.55, BH * 0.5, zf); label.rotation.z = 0.025; box.add(label);
  const st = decal(stamp(), 1.5, 0.75, 1); st.position.set(BW / 2 - 1.4, BH * 0.52, zf); st.rotation.z = -0.05; box.add(st);
  const tp = decal(tape(420), 0.55, 0.95, 0.35); tp.position.set(0.1, BH - 0.95 / 2 + 0.002, zf + 0.002); box.add(tp);
  const side = decal(stamp(), 1.3, 0.65, 1); side.position.set(BW / 2 + 0.006, BH * 0.5, 0.4); side.rotation.y = Math.PI / 2; box.add(side);
  // a handwritten thank-you note tucked into the shred, back-left corner
  const note = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 0.012), [innerMat, innerMat, innerMat, innerMat, new THREE.MeshStandardMaterial({ map: texOf(noteCard()), roughness: 0.9 }), new THREE.MeshStandardMaterial({ color: '#f4ecdf', roughness: 0.9 })]);
  note.position.set(-BW / 2 + 1.0, BED + 0.42, -BD / 2 + 0.55); note.rotation.set(-0.42, 0.35, 0.06); note.castShadow = note.receiveShadow = true; box.add(note);
}

// ---------- products: one shared scale so real sizes stay true; packed close ----------
const K = 1.42;
const ROWS = { back: -2.35, middle: -0.55, front: 1.85 };
const items = [], pickables = [];
function layout() {
  for (const row of Object.keys(ROWS)) {
    const list = items.filter((it) => it.d.row === row); if (!list.length) continue;
    const gap = row === 'front' ? 0.75 : row === 'back' ? 1.35 : 0.5, total = list.reduce((a, it) => a + it.w, 0) + gap * (list.length - 1);
    let x = -total / 2;
    list.forEach((it, i) => {
      it.home = new THREE.Vector3(x + it.w / 2, BED + (row === 'middle' ? 0.12 : row === 'front' ? -0.02 : 0), ROWS[row] + ((i * 37) % 5 - 2) * 0.04);
      it.baseRot = row === 'front' ? (i ? -0.08 : 0.08) : ((i * 53) % 7 - 3) * 0.06;
      it.baseTilt = row === 'front' ? -1.32 : 0;
      x += it.w + gap;
    });
  }
}
async function loadAll(onStep) {
  const loader = new GLTFLoader(); let n = 0;
  const loaded = await Promise.all(PRODUCTS.map(async (d) => {
    try {
      const g = (await loader.loadAsync(d.model)).scene;
      const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3());
      g.position.set(-c.x, -b.min.y, -c.z);
      const spin = new THREE.Group(); spin.add(g); spin.scale.setScalar(K);
      const tilt = new THREE.Group(); tilt.add(spin);
      const holder = new THREE.Group(); holder.add(tilt); scene.add(holder);
      const s = b.getSize(new THREE.Vector3()).multiplyScalar(K);
      const it = { d, holder, tilt, spin, w: s.x, h: s.y, dp: s.z, t: 0, to: 0, hover: 0, extra: 0 };
      g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; for (const m of [].concat(o.material)) m.side = THREE.DoubleSide; o.userData.item = it; pickables.push(o); } });
      return it;
    } catch (e) { console.warn('Could not load', d.model, e); return null; }
    finally { onStep(++n / PRODUCTS.length); }
  }));
  for (const it of loaded) if (it) { it.i = items.length; items.push(it); }
  layout();
  window.__pick = (i) => show(items[i]);
}

// ---------- pick one up ----------
const state = { focus: null, cam: new THREE.Vector3(), look: new THREE.Vector3(), ready: false };
const card = $('#card');
function show(it) {
  if (state.focus && state.focus !== it) state.focus.to = 0;
  state.focus = it; it.to = 1; it.extra = 0;
  card.querySelector('.c-kind').textContent = it.d.kind;
  card.querySelector('h3').textContent = it.d.name;
  card.querySelector('.c-note').textContent = it.d.note;
  card.querySelector('.c-pal').innerHTML = (it.d.palette || []).map(([hex, n]) => `<li><i style="background:${hex}"></i><span>${n}<small>${hex}</small></span></li>`).join('');
  card.querySelector('.c-type').textContent = it.d.type || '';
  card.querySelector('.c-details').innerHTML = (it.d.details || []).map((t) => `<li>${t}</li>`).join('');
  card.querySelector('.c-body').scrollTop = 0;
  card.querySelector('.c-count').textContent = `${it.i + 1} / ${items.length}`;
  card.hidden = false; requestAnimationFrame(() => card.classList.add('in'));
  document.body.classList.add('focused');
}
function putBack() {
  if (state.focus) state.focus.to = 0;
  state.focus = null; card.classList.remove('in'); document.body.classList.remove('focused');
  setTimeout(() => { if (!state.focus) card.hidden = true; }, 300);
}
const step = (k) => { if (state.focus) show(items[(state.focus.i + k + items.length) % items.length]); };
card.querySelector('.c-close').onclick = putBack;
card.querySelector('.c-prev').onclick = () => step(-1);
card.querySelector('.c-next').onclick = () => step(1);
addEventListener('keydown', (e) => {
  if ($('#about').open) return;
  if (e.key === 'Escape') putBack();
  if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1);
});

const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let hovered = null, drag = null;
function pick(e) {
  const r = canvas.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera); return ray.intersectObjects(pickables, false)[0]?.object.userData.item || null;
}
canvas.addEventListener('pointermove', (e) => {
  if (drag) { const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); if (state.focus) state.focus.extra += dx * 0.012; return; }
  hovered = pick(e); canvas.style.cursor = hovered && hovered !== state.focus ? 'pointer' : state.focus ? 'grab' : 'default';
});
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, moved: 0, it: pick(e) }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointerup', () => {
  const d = drag; drag = null; if (!d || d.moved > 6) return;
  if (d.it && d.it !== state.focus) show(d.it); else if (!d.it && state.focus) putBack();
});
canvas.addEventListener('pointerleave', () => { hovered = null; });

// ---------- camera ----------
const STAGE = new THREE.Vector3(0, 3.2, 8.4);
// The picked product floats at STAGE. The camera sits STAGE_D in front of it and is shifted so
// the product lands in the free space beside (desktop) or above (phone) the info card.
function views() {
  const mob = mobile(), wide = innerWidth > 1100, asp = innerWidth / innerHeight;
  const sx = wide ? -1.3 : -0.8; // shift the box right of the headline
  const boxV = mob ? { pos: new THREE.Vector3(0, 23, 25.5), look: new THREE.Vector3(0, 1.2, -1.2) } : { pos: new THREE.Vector3(sx + 0.6, 10.6, 17.4), look: new THREE.Vector3(sx, 1.0, -0.6) };
  const D = mob ? 8 : 6.4, fov = (mob ? 42 : 30) * Math.PI / 180;
  const visH = 2 * D * Math.tan(fov / 2), visW = visH * asp;
  // where the product's centre should appear, as a fraction of the screen (0 = centre)
  const fx = mob ? 0 : -(Math.min(360, innerWidth * 0.3) + 40) / 2 / innerWidth; // centre of the space left of the card
  const fy = mob ? 0.27 : 0.02;                                                    // phone: upper part, above the sheet
  const look = new THREE.Vector3(STAGE.x - fx * visW, STAGE.y - fy * visH, STAGE.z);
  const st = { pos: new THREE.Vector3(look.x, look.y + 0.25, STAGE.z + D), look };
  // how big it may get: a share of the free area (spin needs room for the diagonal)
  const freeW = mob ? visW * 0.6 : visW * (1 - 2 * Math.abs(fx)) * 0.68, freeH = visH * (mob ? 0.28 : 0.54);
  return { boxV, st, freeW, freeH };
}
// a soft paper veil between the box and a picked product, so the product stands out
const veil = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: '#efe9e1', transparent: true, opacity: 0, depthWrite: false, fog: false }));
veil.position.set(0, 3, STAGE.z - 2.6); veil.renderOrder = 1; scene.add(veil);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = mobile() ? 42 : 30; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const tt = now / 1000;
  const V = views(), target = state.focus ? V.st : V.boxV, e = 1 - Math.exp(-dt * 3.2);
  if (!state.ready) { state.cam.copy(target.pos); state.look.copy(target.look); state.ready = true; }
  state.cam.lerp(target.pos, e); state.look.lerp(target.look, e);
  camera.position.copy(state.cam); camera.lookAt(state.look);
  veil.material.opacity += ((state.focus ? 0.72 : 0) - veil.material.opacity) * e; veil.visible = veil.material.opacity > 0.01;
  for (const it of items) {
    it.t += Math.sign(it.to - it.t) * Math.min(Math.abs(it.to - it.t), dt / 0.85);
    const k = ease(it.t), big = Math.min(V.freeH / it.h, V.freeW / Math.hypot(it.w, it.dp), 1.8);
    const stage = STAGE.clone().setY(STAGE.y - it.h * big * 0.5);
    const p = it.home.clone().lerp(stage, k); p.y += Math.sin(Math.PI * k) * 1.4;
    const hov = hovered === it && !state.focus ? 1 : 0; it.hover += (hov - it.hover) * Math.min(1, dt * 8);
    it.holder.position.copy(p); it.holder.position.y += it.hover * 0.22 + (it.t > 0.99 && !reduce ? Math.sin(tt * 1.3) * 0.04 : 0);
    it.holder.scale.setScalar(1 + (big - 1) * k);
    it.tilt.rotation.x = it.baseTilt * (1 - k);
    if (state.focus === it && !drag && !reduce) it.extra += dt * 0.4;
    it.spin.rotation.y = it.baseRot * (1 - k) + it.extra * k;
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// ---------- about me + CV confetti ----------
$('#about-btn').onclick = () => $('#about').showModal();
$('#about .x').onclick = () => $('#about').close();
$('#about').addEventListener('click', (e) => { if (e.target === $('#about')) $('#about').close(); });
$('#cv').addEventListener('click', () => { confetti(); const t = $('#cv-thanks'); t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 3500); });
function confetti() {
  if (reduce) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
  const dpr = devicePixelRatio || 1; c.width = innerWidth * dpr; c.height = innerHeight * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr);
  const cols = ['#e4572e', '#f2b705', '#2f8f5b', '#5fb4e6', '#f06a9b', '#2a1a17'];
  const b = $('#cv').getBoundingClientRect(), ox = b.left + b.width / 2, oy = b.top + b.height / 2;
  const ps = Array.from({ length: 160 }, () => { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 6 + Math.random() * 9; return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, w: 5 + Math.random() * 6, h: 3 + Math.random() * 5, c: cols[Math.floor(Math.random() * cols.length)], s: (Math.random() - 0.5) * 0.4 }; });
  let f = 0;
  (function tick() {
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of ps) { p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.s; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); }
    if (++f < 150) requestAnimationFrame(tick); else c.remove();
  })();
}

// ---------- boot ----------
(async () => {
  resize(); requestAnimationFrame(frame);
  try {
    await Promise.race([document.fonts.load('600 92px Fraunces'), new Promise((r) => setTimeout(r, 2500))]);
    makeLid(); decorate();
    await loadAll((p) => { $('#load i').style.width = `${Math.round(15 + p * 85)}%`; });
  } catch (e) { console.error(e); }
  $('#load').classList.add('done'); setTimeout(() => $('#load').remove(), 600);
})();
