/* ==========================================================================
   EFFETTI DI LUCE: BLOOM
   --------------------------------------------------------------------------
   Il bloom aggiunge un bagliore morbido solo alle parti più luminose della
   scena (anelli, sentiero, sfere che brillano), grazie alla soglia
   (threshold): ciò che è più scuro della soglia non brilla.

   Regolazioni in BLOOM:
   - strength: intensità del bagliore
   - radius: quanto si allarga
   - threshold: da che luminosità in su si accende (più alto = meno parti)

   La scena parte alla risoluzione piena dello schermo (max 2×) con bordi
   lisci. Se la pagina scende sotto MIN_FPS la risoluzione cala a gradini
   e, come ultima cosa, il bloom si spegne, per mantenere lo scroll fluido.
   ========================================================================== */

import * as THREE from 'three';

export const BLOOM = {
  desktop: { strength: 0.55, radius: 0.5, threshold: 1.0 },
  mobile:  { strength: 0.45, radius: 0.4, threshold: 1.05 },
  enabled: true
};
const MIN_FPS = 38;

export async function createEffects(renderer, scene, camera, { mobile, dpr }) {
  /* Nitidezza adattiva: si parte dalla risoluzione piena dello schermo (max 2×)
     e, solo se il dispositivo fatica, si scende di un gradino alla volta.
     All'ultimo gradino si spegne il bloom. */
  const ladder = [dpr, 1.5, 1.25, 1].filter((v, i, a) => v <= dpr && a.indexOf(v) === i);
  let level = 0;
  let size = [window.innerWidth, window.innerHeight];

  const applyRatio = (r) => {
    renderer.setPixelRatio(r);
    renderer.setSize(size[0], size[1], false);
    if (composer) { composer.setPixelRatio(r); composer.setSize(size[0], size[1]); }
  };

  let composer = null;
  let enabled = false;
  let samples = 0, total = 0, warmup = 90;

  const fx = {
    get active() { return enabled; },
    render() { enabled ? composer.render() : renderer.render(scene, camera); },
    setSize(w, h) {
      size = [w, h];
      if (composer) composer.setSize(w, h);
    },
    /* misura la fluidità: se il dispositivo fatica, abbassa la qualità */
    tick(dt) {
      if (warmup > 0) { warmup--; return; }
      total += dt; samples++;
      if (samples < 120) return;
      const fps = samples / total;
      samples = 0; total = 0;
      if (fps >= MIN_FPS) return;
      if (level < ladder.length - 1) {
        level++;
        applyRatio(ladder[level]);
        console.info(`Risoluzione ridotta a ${ladder[level]}× (${fps.toFixed(0)} fps).`);
        warmup = 60;
      } else if (enabled) {
        enabled = false;
        console.info(`Bloom spento automaticamente (${fps.toFixed(0)} fps).`);
      }
    }
  };
  if (!BLOOM.enabled) return fx;

  let mods;
  try {
    mods = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'),
      import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'),
      import('three/addons/postprocessing/OutputPass.js')
    ]);
  } catch (err) {
    console.warn('Bloom non disponibile, rendering normale.', err);
    return fx;
  }
  const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = mods;

  const cfg = mobile ? BLOOM.mobile : BLOOM.desktop;
  // bordi lisci anche con il bloom attivo (multisample, WebGL2)
  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType,
    samples: renderer.capabilities.isWebGL2 ? 4 : 0
  });
  composer = new EffectComposer(renderer, target);
  composer.setPixelRatio(dpr);
  composer.addPass(new RenderPass(scene, camera));
  // il bagliore lavora già a mezza risoluzione al suo interno
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), cfg.strength, cfg.radius, cfg.threshold));
  composer.addPass(new OutputPass()); // tone mapping e colori finali
  composer.setSize(size[0], size[1]);
  enabled = true;
  return fx;
}
