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

   Su telefono il bloom lavora a risoluzione ridotta. Se la pagina scende
   sotto MIN_FPS si spegne da solo, per mantenere lo scroll fluido.
   ========================================================================== */

import * as THREE from 'three';

export const BLOOM = {
  desktop: { strength: 0.55, radius: 0.5, threshold: 1.0 },
  mobile:  { strength: 0.45, radius: 0.4, threshold: 1.05 },
  enabled: true
};
const MIN_FPS = 38;

export async function createEffects(renderer, scene, camera, { mobile, dpr }) {
  const plain = {
    render: () => renderer.render(scene, camera),
    setSize: () => {},
    tick: () => {},
    get active() { return false; }
  };
  if (!BLOOM.enabled) return plain;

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
    return plain;
  }
  const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }] = mods;

  const cfg = mobile ? BLOOM.mobile : BLOOM.desktop;
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(mobile ? Math.min(dpr, 1) : dpr);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), cfg.strength, cfg.radius, cfg.threshold);
  composer.addPass(bloom);
  composer.addPass(new OutputPass()); // tone mapping e colori finali

  let enabled = true;
  let samples = 0, total = 0, warmup = 90;

  return {
    get active() { return enabled; },
    render() { enabled ? composer.render() : renderer.render(scene, camera); },
    setSize(w, h) {
      composer.setSize(w, h);
      // il bagliore non ha bisogno di tutta la risoluzione
      const s = mobile ? 0.5 : 0.75;
      bloom.resolution.set(Math.round(w * s), Math.round(h * s));
    },
    /* misura la fluidità: se il dispositivo fatica, spegne il bloom */
    tick(dt) {
      if (!enabled) return;
      if (warmup > 0) { warmup--; return; }
      total += dt; samples++;
      if (samples >= 120) {
        const fps = samples / total;
        if (fps < MIN_FPS) {
          enabled = false;
          console.info(`Bloom spento automaticamente (${fps.toFixed(0)} fps).`);
        }
        samples = 0; total = 0;
      }
    }
  };
}
