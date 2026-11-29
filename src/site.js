import '@fontsource/fraunces/latin-400.css';
import '@fontsource/fraunces/latin-600.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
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
scene.background = new THREE.Color('#ece7e0'); scene.fog = new THREE.Fog('#ece7e0', 24, 46);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.75;
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
scene.add(new THREE.HemisphereLight('#ffffff', '#cbbfb2', 0.7));
const sun = new THREE.DirectionalLight('#fff6ec', 2.0);
sun.position.set(-6, 14, 8); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 10; sun.shadow.blurSamples = 16; sun.shadow.bias = -0.0005;
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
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
const BW = 8.6, BD = 5.4, BH = 1.15, T = 0.09;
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
}

// ---------- products: one shared scale so real sizes stay true; packed close ----------
const K = 1.42;
const ROWS = { back: -1.8, middle: -0.35, front: 1.25 };
const items = [], pickables = [];
function layout() {
  for (const row of Object.keys(ROWS)) {
    const list = items.filter((it) => it.d.row === row); if (!list.length) continue;
    const gap = row === 'front' ? 0.2 : row === 'back' ? 0.68 : 0.12, total = list.reduce((a, it) => a + it.w, 0) + gap * (list.length - 1);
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
      const it = { d, holder, tilt, spin, w: s.x, h: s.y, t: 0, to: 0, hover: 0, extra: 0 };
      g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; for (const m of [].concat(o.material)) m.side = THREE.DoubleSide; o.userData.item = it; pickables.push(o); } });
      return it;
    } catch (e) { console.warn('Could not load', d.model, e); return null; }
    finally { onStep(++n / PRODUCTS.length); }
  }));
  for (const it of loaded) if (it) { it.i = items.length; items.push(it); }
  layout();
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
const STAGE = new THREE.Vector3(0, 3.0, 7.2);
function views() {
  const mob = mobile(), wide = innerWidth > 1100;
  const sx = wide ? -1.25 : -0.8; // shift the box right of the headline
  const boxV = mob ? { pos: new THREE.Vector3(0, 15, 17), look: new THREE.Vector3(0, 1.6, -1.4) } : { pos: new THREE.Vector3(sx + 0.6, 9.2, 15.2), look: new THREE.Vector3(sx, 1.15, -0.6) };
  const st = mob ? { pos: new THREE.Vector3(0, STAGE.y + 1.2, STAGE.z + 7.6), look: new THREE.Vector3(0, STAGE.y + 1.3, STAGE.z) } : { pos: new THREE.Vector3(wide ? 1.3 : 0.9, STAGE.y + 0.7, STAGE.z + 4.9), look: new THREE.Vector3(wide ? 1.35 : 0.95, STAGE.y + 0.15, STAGE.z) };
  return { boxV, st };
}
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
  for (const it of items) {
    it.t += Math.sign(it.to - it.t) * Math.min(Math.abs(it.to - it.t), dt / 0.85);
    const k = ease(it.t), big = Math.min(2.6 / it.h, 3.4 / it.w, 1.7);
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
    makeLid();
    await loadAll((p) => { $('#load i').style.width = `${Math.round(15 + p * 85)}%`; });
  } catch (e) { console.error(e); }
  $('#load').classList.add('done'); setTimeout(() => $('#load').remove(), 600);
})();
