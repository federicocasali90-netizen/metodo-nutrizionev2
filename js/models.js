/* ==========================================================================
   MODELLI 3D DELLE STAZIONI
   --------------------------------------------------------------------------
   Ogni sezione della pagina ha una "stazione": un punto del mondo 3D con un
   modello sopra. I modelli sono file .glb nella cartella /models.

   🔁 PER CAMBIARE UN MODELLO
   - Sostituisci il file in /models con lo stesso nome (es. models/hero.glb),
     oppure scrivi qui sotto in MODELS il percorso del nuovo file.
   - Unità: 1 = circa 1 metro, il modello poggia a terra. Se il tuo modello ha
     un'altra scala, scrivi { url: 'models/mio.glb', fit: true }: verrà
     ridimensionato alla grandezza `fit` indicata in LAYOUT.
   - Animazioni: dai agli oggetti nomi che iniziano con float, spin, sway,
     pulse, orbit o drift (vedi js/animate.js).

   I file .glb attuali sono generati da js/model-library.js con lo strumento
   tools/esporta-modelli.html. Se un file non si carica, il sito costruisce
   lo stesso modello dal codice.
   ========================================================================== */

import * as THREE from 'three';
import { createAnimator } from './animate.js';

export const MODELS = {
  hero: 'models/hero.glb',          // logo N fatto di foglie
  video: 'models/video.glb',        // schermo del video
  problems: 'models/problems.glb',  // agenda con le pagine che volano via
  services: 'models/services.glb',  // sei colonne attorno a un obiettivo
  process: 'models/process.glb',    // tre gradini con bandiera
  offer: 'models/offer.glb',        // smartphone con il profilo e la lente
  audience: 'models/audience.glb',  // studio, laptop, anelli intrecciati
  quote: 'models/quote.glb',        // fumetto con le virgolette
  about: 'models/about.glb',        // monolite con logo
  faq: 'models/faq.glb',            // punti di domanda attorno a una risposta
  contact: 'models/contact.glb'     // portale con aeroplanino di carta
};

/* Dove si trova ogni stazione nel mondo e da dove la guarda la camera.
   anchor = posizione del modello · cam = posizione della camera rispetto al modello
   look = punto guardato rispetto al modello · fit = grandezza per modelli con { fit: true } */
const LAYOUT = {
  hero:     { anchor: [0, 0, 0],      cam: [0, 2.4, 9.5],     look: [0, 1.9, 0], fit: 4.2 },
  video:    { anchor: [7, 0, -18],    cam: [-1.5, 2.8, 10.5], look: [0, 2.2, 0], fit: 5 },
  problems: { anchor: [-6, 0, -36],   cam: [1.5, 2.8, 9.5],   look: [0, 1.8, 0], fit: 5 },
  services: { anchor: [0, 0, -54],    cam: [0, 6.4, 15.5],    look: [0, 1.2, 0], fit: 7.5 },
  process:  { anchor: [8, 0, -72],    cam: [-2.5, 4, 13],     look: [0, 1.4, 0], fit: 6.5 },
  offer:    { anchor: [-7, 0, -90],   cam: [1.5, 2.6, 8.5],   look: [0, 1.9, 0], fit: 4.5 },
  audience: { anchor: [0, 0, -108],   cam: [0, 3.4, 11],      look: [0, 1.2, 0], fit: 8 },
  quote:    { anchor: [7, 0, -126],   cam: [-1.5, 2.4, 8.5],  look: [0, 2.1, 0], fit: 4.5 },
  about:    { anchor: [-6, 0, -144],  cam: [1.5, 2.6, 8.5],   look: [0, 2.2, 0], fit: 5 },
  faq:      { anchor: [6, 0, -162],   cam: [-1.5, 2.8, 9],    look: [0, 2.1, 0], fit: 5 },
  contact:  { anchor: [0, 0, -180],   cam: [0, 2.4, 11],      look: [0, 2.4, 0], fit: 6 }
};

const PRELOAD_AHEAD = 2; // quante stazioni in avanti caricare mentre scorri

/* Segno discreto mostrato finché il modello non è caricato */
function loadingMarker() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.03, 6, 64), new THREE.MeshStandardMaterial({ color: 0x0a1f19, emissive: 0x7ff2c6, emissiveIntensity: 1.5 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.05;
  g.add(ring);
  return g;
}

/* Prepara le stazioni nell'ordine delle sezioni (i modelli arrivano dopo) */
export function buildStations(scene, { sections }) {
  return sections.map((sec, index) => {
    const key = sec.station;
    const L = LAYOUT[key];
    const holder = new THREE.Group();
    holder.position.fromArray(L.anchor);
    const marker = loadingMarker();
    holder.add(marker);
    scene.add(holder);
    const anchor = new THREE.Vector3().fromArray(L.anchor);
    return {
      id: sec.id, key, index, side: sec.side, wide: !!sec.wide, holder, anchor, fit: L.fit,
      camPos: anchor.clone().add(new THREE.Vector3().fromArray(L.cam)),
      camTarget: anchor.clone().add(new THREE.Vector3().fromArray(L.look)),
      marker, state: 'idle',
      update: () => {}
    };
  });
}

/* ---------- Caricamento dei .glb ---------- */
export function createModelLoader(stations, { envMap, leaves, onLoaded }) {
  let gltfLoader = null;
  const getLoader = async () => {
    if (!gltfLoader) {
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      gltfLoader = new GLTFLoader();
    }
    return gltfLoader;
  };

  const place = (st, model, scaleToFit) => {
    if (scaleToFit) {
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      model.scale.multiplyScalar(st.fit / Math.max(size.x, size.y, size.z || 1));
      box.setFromObject(model);
      model.position.y -= box.min.y;
    }
    model.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => { if ('envMap' in m && !m.envMap) { m.envMap = envMap; m.envMapIntensity = 1; m.needsUpdate = true; } });
    });
    st.holder.remove(st.marker);
    st.holder.add(model);
    st.update = createAnimator(model);
    st.state = 'ready';
    onLoaded && onLoaded(st);
  };

  /* riserva: stesso modello costruito dal codice */
  const fallback = async (st) => {
    const { buildModel, createMaterials } = await import('./model-library.js');
    place(st, buildModel(st.key, createMaterials(), { leaves }), false);
  };

  const load = async (st) => {
    if (st.state !== 'idle') return;
    st.state = 'loading';
    const entry = MODELS[st.key];
    const url = typeof entry === 'string' ? entry : entry && entry.url;
    const scaleToFit = typeof entry === 'object' && entry !== null && !!entry.fit;
    try {
      if (!url) throw new Error('nessun file indicato');
      const gltf = await (await getLoader()).loadAsync(url);
      place(st, gltf.scene, scaleToFit);
    } catch (err) {
      console.warn(`Modello "${st.key}" non caricato dal file, lo costruisco dal codice.`, err);
      await fallback(st);
    }
  };

  return {
    load,
    /* carica la stazione in vista e le prossime */
    near(progress) {
      const from = Math.max(0, Math.floor(progress) - 1);
      const to = Math.min(stations.length - 1, Math.ceil(progress) + PRELOAD_AHEAD);
      for (let i = from; i <= to; i++) if (stations[i].state === 'idle') load(stations[i]);
    }
  };
}
