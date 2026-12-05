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

export async function createEffects(renderer, scene, camera, { mobile, dpr, safeMode = false }) {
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
  // misure a tempo (non a fotogrammi), così anche un telefono lento si adatta in pochi secondi
  let samples = 0, total = 0, warmup = 1.0, last = 0;

  const fx = {
    get active() { return enabled; },
    render() { enabled ? composer.render() : renderer.render(scene, camera); },
    setSize(w, h) {
      size = [w, h];
      if (composer) composer.setSize(w, h);
    },
    /* misura la fluidità: se il dispositivo fatica, abbassa la qualità */
    tick() {
      // tempo reale tra due fotogrammi (il dt dell'animazione è limitato a 0,05 s)
      const now = performance.now(), dt = last ? (now - last) / 1000 : 0; last = now;
      if (dt > 0.5) return; // scheda rimasta in pausa: non conta
      if (warmup > 0) { warmup -= dt; return; }
      total += dt; samples++;
      if (total < 1.5) return;
      const fps = samples / total;
      samples = 0; total = 0;
      if (fps >= MIN_FPS) return;
      if (level < ladder.length - 1) {
        level++;
        applyRatio(ladder[level]);
        console.info(`Risoluzione ridotta a ${ladder[level]}× (${fps.toFixed(0)} fps).`);
        warmup = 0.5;
      } else if (enabled) {
        enabled = false;
        console.info(`Bloom spento automaticamente (${fps.toFixed(0)} fps).`);
      }
    }
  };
  if (!BLOOM.enabled || safeMode) return fx;

  let mods;
  try {
    mods = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'),
      import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'),
      import('three/addons/postprocessing/OutputPass.js'),
      import('three/addons/postprocessing/ShaderPass.js')
    ]);
  } catch (err) {
    console.warn('Bloom non disponibile, rendering normale.', err);
    return fx;
  }
  const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }, { ShaderPass }] = mods;

  const cfg = mobile ? BLOOM.mobile : BLOOM.desktop;
  /* Pulizia prima del bloom: alcune schede video (soprattutto Mac e iPhone)
     producono qualche pixel non valido (NaN) o troppo luminoso. Il bloom lo
     allargherebbe in grossi quadrati neri: qui viene azzerato o limitato. */
  const Sanitize = {
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
      void main(){
        vec4 c = texture2D(tDiffuse, vUv);
        #if __VERSION__ >= 300
          if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0, 0.0, 0.0, 1.0);
        #endif
        gl_FragColor = vec4(clamp(c.rgb, 0.0, 32.0), clamp(c.a, 0.0, 1.0));
      }`
  };
  const build = () => {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
    const c = new EffectComposer(renderer, target);
    c.setPixelRatio(renderer.getPixelRatio());
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new ShaderPass(Sanitize));
    // il bagliore lavora già a mezza risoluzione al suo interno
    c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), cfg.strength, cfg.radius, cfg.threshold));
    c.addPass(new OutputPass()); // tone mapping e colori finali
    c.setSize(size[0], size[1]);
    return c;
  };
  // controlla che il dispositivo riesca davvero a usare il buffer del bloom
  const works = (c) => {
    const gl = renderer.getContext();
    renderer.setRenderTarget(c.readBuffer);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    renderer.setRenderTarget(null);
    return ok && gl.getError() === gl.NO_ERROR;
  };
  composer = build();
  if (!works(composer)) {
    composer.dispose(); composer = null;
    console.warn('Bloom non supportato su questo dispositivo, rendering normale.');
    return fx;
  }
  enabled = true;
  return fx;
}
