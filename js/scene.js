/* ==========================================================================
   SCENA 3D: mondo, luci, atmosfera
   Colori e nebbia: COLORS e FOG · Luci: LIGHTS · Colore delle luci per
   sezione: ACCENTS (uno per stazione, nell'ordine delle sezioni).
   ========================================================================== */

import * as THREE from 'three';
import { buildStations } from './models.js';

const COLORS = { background: 0x050d0b, ground: 0x06130f, grid: 0x7ff2c6, gridDim: 0x0e3b2e, path: 0x7ff2c6, particles: 0xbff7e0 };
const FOG = { desktop: 0.034, mobile: 0.028 };

const LIGHTS = {
  key: 1.5,        // luce principale con ombre
  stage: 105,      // faro dall'alto sulla stazione in vista
  rim: 30,         // luce di contorno colorata
  accent: 16,      // seconda luce colorata
  beams: 0.16,     // intensità dei fasci di luce
  pools: 0.55      // intensità delle pozze di luce a terra
};

/* Colore delle luci per ogni stazione: menta, lime o un mix */
const MINT = new THREE.Color(0x7ff2c6), LIME = new THREE.Color(0xd8f46a), SEA = new THREE.Color(0x3fe0a6);
const ACCENTS = [LIME, MINT, SEA, LIME, MINT, LIME, SEA, MINT, LIME, MINT, LIME];

/* Ambiente riflesso: softbox bianchi e luci colorate, generato in memoria (niente file da scaricare) */
function makeEnvironment(renderer) {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x020806);
  const box = (w, h, color, pos, rot) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.position.set(...pos); if (rot) m.rotation.set(...rot); env.add(m);
  };
  box(10, 3, new THREE.Color(4, 4, 4), [0, 6, 2], [Math.PI / 2, 0, 0]);
  box(4, 10, new THREE.Color(0.6, 3.2, 2.2), [-7, 0, 2], [0, Math.PI / 2, 0]);
  box(4, 10, new THREE.Color(3.2, 3.6, 0.9), [7, 0, 1], [0, -Math.PI / 2, 0]);
  box(8, 3, new THREE.Color(2.2, 2.4, 2.3), [0, -2, 7], [0, Math.PI, 0]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.035).texture;
  pmrem.dispose();
  return tex;
}

/* Fascio di luce finto (niente calcoli volumetrici): un cono trasparente
   che sfuma verso il basso e sui bordi */
function beamMaterial(color, opacity) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color.clone() }, uOpacity: { value: opacity } },
    vertexShader: `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOpacity;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        float edge = pow(abs(dot(vN, vV)), 2.0);
        float fall = pow(vUv.y, 1.6);
        gl_FragColor = vec4(uColor, fall * edge * uOpacity);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
}

/* Pozza di luce a terra: un disco che sfuma dal centro */
function poolMaterial(color, opacity) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: color.clone() }, uOpacity: { value: opacity } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
      void main() {
        float d = distance(vUv, vec2(0.5)) * 2.0;
        float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.2);
        gl_FragColor = vec4(uColor, a * uOpacity);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
}

export function createWorld(renderer, { sections, leaves, mobile }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.background);
  scene.fog = new THREE.FogExp2(COLORS.background, mobile ? FOG.mobile : FOG.desktop);

  const envMap = makeEnvironment(renderer);

  /* ---------- Luci ---------- */
  scene.add(new THREE.HemisphereLight(0xbfeadb, 0x05110d, 0.5));

  // principale, con ombre morbide: segue la stazione in vista
  const key = new THREE.DirectionalLight(0xffffff, LIGHTS.key);
  key.castShadow = true;
  key.shadow.mapSize.set(mobile ? 512 : 1024, mobile ? 512 : 1024);
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
  key.shadow.bias = -0.0008;
  key.shadow.radius = 4;
  scene.add(key, key.target);

  // faro dall'alto, caldo e morbido, come su un palco
  const stage = new THREE.SpotLight(0xfff2dc, LIGHTS.stage, 0, 0.42, 0.85, 2);
  scene.add(stage, stage.target);

  // luci colorate di contorno: cambiano colore da una sezione all'altra
  const rim = new THREE.PointLight(MINT, LIGHTS.rim, 24, 1.6);
  const accent = new THREE.PointLight(LIME, LIGHTS.accent, 20, 1.6);
  scene.add(rim, accent);

  /* ---------- Terreno con griglia che sfuma nella nebbia ---------- */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ color: COLORS.ground, roughness: 0.9, metalness: 0.05 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.position.z = -90;
  scene.add(ground);
  const grid = new THREE.GridHelper(500, 250, COLORS.grid, COLORS.gridDim);
  grid.material.transparent = true;
  grid.material.opacity = 0.12;
  grid.position.set(0, 0.005, -90);
  scene.add(grid);

  /* ---------- Stazioni (una per sezione) ---------- */
  const stations = buildStations(scene, { sections, leaves, envMap, mobile });

  /* Fasci di luce e pozze luminose sotto ogni stazione */
  const beamGeo = new THREE.ConeGeometry(3.4, 11, mobile ? 24 : 40, 1, true);
  const poolGeo = new THREE.CircleGeometry(5.5, mobile ? 32 : 48);
  const glows = stations.map((st, i) => {
    const color = ACCENTS[i % ACCENTS.length];
    const beam = new THREE.Mesh(beamGeo, beamMaterial(color, LIGHTS.beams));
    beam.position.set(st.anchor.x, 5.5, st.anchor.z);
    const pool = new THREE.Mesh(poolGeo, poolMaterial(color, LIGHTS.pools));
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(st.anchor.x, 0.02, st.anchor.z);
    beam.renderOrder = pool.renderOrder = 2;
    scene.add(beam, pool);
    return { beam, pool, phase: i * 1.7 };
  });

  /* ---------- Sentiero luminoso che collega le stazioni ---------- */
  const pathCurve = new THREE.CatmullRomCurve3(stations.map(s => new THREE.Vector3(s.anchor.x, 0.03, s.anchor.z + 3)), false, 'centripetal');
  const pathMat = new THREE.MeshStandardMaterial({ color: 0x0a1f19, emissive: COLORS.path, emissiveIntensity: 2 });
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(pathCurve, mobile ? 240 : 480, 0.03, 6, false), pathMat));

  /* Impulsi di luce che viaggiano lungo il sentiero */
  const pulses = [];
  const pulseMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xd8f46a).multiplyScalar(3) });
  const pulseGeo = new THREE.SphereGeometry(0.07, 12, 8);
  for (let i = 0; i < (mobile ? 4 : 8); i++) {
    const m = new THREE.Mesh(pulseGeo, pulseMat);
    scene.add(m);
    pulses.push({ m, offset: i / (mobile ? 4 : 8) });
  }

  /* ---------- Particelle che fluttuano lungo il percorso ---------- */
  const count = mobile ? 220 : 520;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = pathCurve.getPoint(Math.random());
    pos[i * 3] = p.x + (Math.random() - 0.5) * 24;
    pos[i * 3 + 1] = Math.random() * 7 + 0.3;
    pos[i * 3 + 2] = p.z + (Math.random() - 0.5) * 14;
  }
  const particlesGeo = new THREE.BufferGeometry();
  particlesGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const particles = new THREE.Points(particlesGeo, new THREE.PointsMaterial({ color: COLORS.particles, size: mobile ? 0.06 : 0.05, transparent: true, opacity: 0.6, depthWrite: false, sizeAttenuation: true }));
  scene.add(particles);

  const lightOffset = new THREE.Vector3(5, 10, 7);
  const stageOffset = new THREE.Vector3(0.5, 9, 2.5);
  const rimOffset = new THREE.Vector3(-3.2, 3.5, 2);
  const accentOffset = new THREE.Vector3(3.5, 2.2, -2.5);
  const tmpColor = new THREE.Color();

  return {
    scene,
    stations,
    envMap,
    /* focus = punto guardato dalla camera · progress = posizione tra le sezioni */
    update(t, focus, progress = 0) {
      key.position.copy(focus).add(lightOffset);
      key.target.position.copy(focus);
      stage.position.copy(focus).add(stageOffset);
      stage.target.position.set(focus.x, 0, focus.z);

      // colore delle luci: sfuma tra la sezione attuale e la prossima
      const i0 = Math.max(0, Math.floor(progress)), f = progress - i0;
      tmpColor.copy(ACCENTS[i0 % ACCENTS.length]).lerp(ACCENTS[(i0 + 1) % ACCENTS.length], f * f * (3 - 2 * f));
      rim.color.copy(tmpColor);
      accent.color.copy(tmpColor).lerp(LIME, 0.5);
      rim.position.copy(focus).add(rimOffset);
      accent.position.copy(focus).add(accentOffset);

      // fasci e pozze respirano piano
      glows.forEach(({ beam, pool, phase }) => {
        const near = Math.abs(beam.position.z - focus.z) < 45;
        beam.visible = pool.visible = near;
        if (!near) return;
        const b = 0.85 + Math.sin(t * 0.6 + phase) * 0.15;
        beam.material.uniforms.uOpacity.value = LIGHTS.beams * b;
        pool.material.uniforms.uOpacity.value = LIGHTS.pools * b;
      });

      pulses.forEach(p => {
        const u = (p.offset + t * 0.012) % 1;
        pathCurve.getPoint(u, p.m.position);
        p.m.position.y = 0.06;
      });

      particles.rotation.y = Math.sin(t * 0.03) * 0.04;
      particles.position.y = Math.sin(t * 0.25) * 0.15;
      for (const st of stations) {
        // anima solo le stazioni vicine alla camera
        if (Math.abs(st.anchor.z - focus.z) < 40) st.update(t);
      }
    }
  };
}
