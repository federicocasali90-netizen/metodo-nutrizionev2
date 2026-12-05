/* ==========================================================================
   CAMERA: percorso tra le stazioni, morbidezza e inquadratura
   --------------------------------------------------------------------------
   - progress (0 … numero stazioni − 1) arriva dallo scroll (vedi ui.js).
   - La camera scorre su una curva che passa per tutte le stazioni, con un
     damping morbido (SMOOTHING).
   - Desktop: la scena si sposta dal lato opposto al testo (setViewOffset) e
     segue leggermente il mouse.
   - Telefono/schermi stretti: campo visivo più ampio, camera più lontana in
     verticale e scena spostata in alto, sopra le card dei testi.
   ========================================================================== */

import * as THREE from 'three';

const SMOOTHING = 3.2;          // più alto = la camera raggiunge prima la sezione
const MOUSE_PARALLAX = 0.45;    // spostamento massimo col mouse (unità 3D)
const FOV = { side: 36, stack: 44, portrait: 56 };

export function createCameraRig(camera, stations, { reduced }) {
  const N = stations.length;
  const posCurve = new THREE.CatmullRomCurve3(stations.map(s => s.camPos), false, 'centripetal');
  const tgtCurve = new THREE.CatmullRomCurve3(stations.map(s => s.camTarget), false, 'centripetal');

  const pos = new THREE.Vector3(), tgt = new THREE.Vector3(), dir = new THREE.Vector3();
  const right = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const focus = new THREE.Vector3();
  const mouse = { x: 0, y: 0, cx: 0, cy: 0 };
  const view = { w: 1, h: 1, layout: 'side', distMul: 1, shiftX: 0, liftY: 0 };
  let p = 0;
  let shift = 0;

  if (!reduced) {
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
  }

  const sideAt = (i) => {
    const s = stations[Math.max(0, Math.min(N - 1, i))];
    const dirSide = s.side === 'left' ? 1 : s.side === 'right' ? -1 : 0;
    return dirSide * (s.wide ? 1.3 : 1);
  };

  return {
    focus,
    get progress() { return p; },

    resize(w, h, layout) {
      const aspect = w / h;
      view.w = w; view.h = h; view.layout = layout;
      if (layout === 'side') {
        camera.fov = FOV.side;
        view.distMul = 1;
        view.shiftX = w >= 1280 ? 0.19 : 0.16;
        view.liftY = 0;
      } else {
        const portrait = aspect < 1;
        camera.fov = portrait ? FOV.portrait : FOV.stack;
        // più è stretto lo schermo, più la camera si allontana: niente oggetti tagliati ai lati
        view.distMul = portrait ? THREE.MathUtils.clamp(1 + (1 - aspect) * 0.75, 1.1, 1.7) : 1.05;
        view.shiftX = 0;
        view.liftY = portrait ? 0.2 : 0.14; // scena più in alto, sopra le card
      }
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },

    jumpTo(value) { p = value; },

    update(dt, target) {
      const k = reduced ? 1 : 1 - Math.exp(-dt * SMOOTHING);
      p += (target - p) * k;
      const u = THREE.MathUtils.clamp(p / (N - 1), 0, 1);
      posCurve.getPoint(u, pos);
      tgtCurve.getPoint(u, tgt);

      // distanza adattata al formato dello schermo
      dir.subVectors(pos, tgt).multiplyScalar(view.distMul);
      pos.copy(tgt).add(dir);

      // leggero parallax col mouse (solo desktop)
      if (!reduced && view.layout === 'side') {
        mouse.cx += (mouse.x - mouse.cx) * (1 - Math.exp(-dt * 2.5));
        mouse.cy += (mouse.y - mouse.cy) * (1 - Math.exp(-dt * 2.5));
        right.crossVectors(dir, up).normalize();
        pos.addScaledVector(right, -mouse.cx * MOUSE_PARALLAX * 2);
        pos.y += mouse.cy * MOUSE_PARALLAX;
      }

      camera.position.copy(pos);
      camera.lookAt(tgt);
      focus.copy(tgt);

      // scena spostata dal lato opposto al testo, in modo morbido tra due sezioni
      const i0 = Math.floor(p), f = p - i0;
      const ease = f * f * (3 - 2 * f);
      const wanted = THREE.MathUtils.lerp(sideAt(i0), sideAt(i0 + 1), ease);
      shift += (wanted - shift) * (reduced ? 1 : 1 - Math.exp(-dt * 4));
      const ox = -shift * view.shiftX * view.w;
      const oy = view.liftY * view.h;
      camera.setViewOffset(view.w, view.h, ox, oy, view.w, view.h);
    }
  };
}
