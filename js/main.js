/* ==========================================================================
   AVVIO: collega testi (content.js), UI, scena 3D e camera.
   ========================================================================== */

import * as THREE from 'three';
import content from './content.js';
import leaves from './data/logo-leaves.js';
import { initUI } from './ui.js';
import { initForm } from './form.js';
import { createWorld } from './scene.js';
import { createCameraRig } from './camera.js';
import { createModelLoader } from './models.js';
import { createEffects } from './effects.js';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const layoutFor = (w) => (w >= 900 ? 'side' : 'stack');

/* ---------- Schermata di caricamento ---------- */
const loaderEl = document.getElementById('loader');
const loaderBar = loaderEl.querySelector('.loader-bar span');
const loaderText = loaderEl.querySelector('.loader-text');
const setLoad = (value, text) => {
  loaderBar.style.transform = `scaleX(${value})`;
  if (text) loaderText.textContent = text;
};
const hideLoader = () => {
  loaderEl.classList.add('is-done');
  setTimeout(() => loaderEl.remove(), 900);
};
const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

/* Senza WebGL: sfondo statico con il logo, la pagina resta completa */
function fallback(ui) {
  root.classList.add('no-webgl');
  hideLoader();
  const loop = () => { ui.tick(); requestAnimationFrame(loop); };
  loop();
}

async function start() {
  const ui = initUI(content, { reduced });
  initForm();
  setLoad(0.2, 'Preparo la scena…');

  if (!webglAvailable()) return fallback(ui);

  const canvas = document.getElementById('scene');
  const mobile = matchMedia('(max-width: 899px), (pointer: coarse)').matches;
  // Modalità prudente: se in questa sessione la grafica 3D si era bloccata,
  // si riparte con risoluzione più bassa e senza bloom.
  let safeMode = false;
  try { safeMode = sessionStorage.getItem('mn3d-safe') === '1'; } catch (e) {}
  const dpr = Math.min(window.devicePixelRatio || 1, safeMode ? 1.5 : 2); // se il telefono fatica, effects.js la abbassa

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: dpr < 2, powerPreference: 'high-performance' });
  } catch (e) { return fallback(ui); }

  renderer.setPixelRatio(dpr);
  // se il telefono perde la grafica 3D (memoria piena), ricarica in modalità prudente
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    let already = false;
    try { already = sessionStorage.getItem('mn3d-safe') === '1'; sessionStorage.setItem('mn3d-safe', '1'); } catch (err) {}
    if (!already) location.reload();
  }, { once: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = mobile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

  await nextFrame();
  setLoad(0.45, 'Costruisco gli elementi 3D…');
  await nextFrame();

  const world = createWorld(renderer, { sections: content.sections, leaves, mobile });
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 160);
  const rig = createCameraRig(camera, world.stations, { reduced });
  setLoad(0.6, 'Accendo le luci…');
  const fx = await createEffects(renderer, world.scene, camera, { mobile, dpr, safeMode });

  const resize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    rig.resize(w, h, layoutFor(w));
    fx.setSize(w, h);
  };
  resize();
  window.addEventListener('resize', resize);

  // la camera parte già dalla sezione in vista (es. se la pagina si apre a metà)
  const startProgress = ui.tick();
  rig.jumpTo(startProgress);

  setLoad(0.75, 'Preparo i materiali…');
  renderer.compile(world.scene, camera);
  await nextFrame();

  // modelli .glb indicati in models.js (se ce ne sono)
  // modelli .glb: prima quello della sezione in vista, poi gli altri mentre scorri
  const models = createModelLoader(world.stations, { envMap: world.envMap, leaves, onLoaded: () => renderer.compile(world.scene, camera) });
  setLoad(0.82, 'Carico i modelli 3D…');
  await models.load(world.stations[Math.round(startProgress)]);
  models.near(startProgress);

  /* ---------- Ciclo di render ---------- */
  const clock = new THREE.Clock();
  let t = 0, running = true;
  const frame = () => {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!reduced) t += dt;
    const p = ui.tick();
    rig.update(dt, p);
    models.near(p);
    world.update(t, rig.focus, rig.progress);
    fx.tick(dt);
    fx.render();
    requestAnimationFrame(frame);
  };
  frame();

  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) { clock.getDelta(); frame(); }
  });

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); running = false; root.classList.add('no-webgl'); });

  setLoad(1, 'Pronto');
  root.classList.add('gl-ready');
  setTimeout(hideLoader, reduced ? 0 : 350);
}

start().catch((err) => {
  console.error(err);
  root.classList.add('no-webgl');
  hideLoader();
});
