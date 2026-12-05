/* ==========================================================================
   LIBRERIA DEI MODELLI 3D
   --------------------------------------------------------------------------
   Qui sono disegnati i modelli di ogni sezione. Lo strumento in
   tools/esporta-modelli.html li trasforma in file .glb dentro /models,
   che sono quelli caricati dal sito. Questo stesso codice è usato anche come
   riserva se un file .glb non si carica.

   ANIMAZIONI PER NOME (valgono anche per modelli fatti in Blender):
   il nome di un oggetto decide come si muove (vedi js/animate.js)
     float…  sale e scende piano        spin…   ruota su sé stesso
     sway…   oscilla a destra e sinistra pulse…  si allarga e restringe
     orbit…  gira attorno al centro      drift…  fluttua in modo irregolare
   Unità: 1 = circa 1 metro. Ogni modello poggia a terra (y = 0).
   ========================================================================== */

import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const C = { emerald: 0x04744f, lime: 0x9bd845, mint: 0x7ff2c6, limeGlow: 0xd8f46a };

export function createMaterials() {
  const phys = (name, color, extra = {}) => Object.assign(new THREE.MeshPhysicalMaterial({ color, roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08, ...extra }), { name });
  const std = (name, opts) => Object.assign(new THREE.MeshStandardMaterial(opts), { name });
  return {
    emerald: phys('Emerald', C.emerald, { iridescence: 0.45, iridescenceIOR: 1.3 }),
    lime: phys('Lime', C.lime, { iridescence: 0.4, iridescenceIOR: 1.3 }),
    dark: std('Dark', { color: 0x0d2620, roughness: 0.45, metalness: 0.45 }),
    stone: std('Stone', { color: 0x10302a, roughness: 0.75, metalness: 0.1 }),
    paper: std('Paper', { color: 0x7fa595, roughness: 0.9, metalness: 0 }),
    glowMint: std('GlowMint', { color: 0x0a1f19, emissive: C.mint, emissiveIntensity: 2.4 }),
    glowLime: std('GlowLime', { color: 0x0a1f19, emissive: C.limeGlow, emissiveIntensity: 1.9 }),
    softLime: std('SoftLime', { color: 0x0a1f19, emissive: C.limeGlow, emissiveIntensity: 1.2 }),
    softMint: std('SoftMint', { color: 0x0a1f19, emissive: C.mint, emissiveIntensity: 0.9 }),
    screen: std('Screen', { color: 0x061611, emissive: 0x0b3a2d, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.2 }),
    glass: phys('Glass', 0xbff7e0, { roughness: 0.04, metalness: 0, transparent: true, opacity: 0.25, iridescence: 0 })
  };
}

/* ---------- Forme di base ---------- */
const named = (obj, name) => { obj.name = name; return obj; };

function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/* lastra con angoli e bordi arrotondati: w larghezza, h altezza, d spessore (asse z) */
function slab(w, h, d, r, mat, bevel = 0.03, q = 8) {
  const b = Math.min(bevel, d / 2 - 0.001);
  const geo = new THREE.ExtrudeGeometry(roundedRect(w - 2 * b, h - 2 * b, Math.max(0.001, r - b)), { depth: Math.max(0.001, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: q });
  geo.translate(0, 0, -(d - 2 * b) / 2);
  return new THREE.Mesh(geo, mat);
}

/* pannello piatto arrotondato (per schermi, tessere, scritte) */
const flat = (w, h, r, mat) => new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(w, h, r), 8), mat);

/* solido di rotazione da un profilo [[raggio, altezza], …] */
const lathe = (profile, mat, seg = 64) => new THREE.Mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);

function pedestal(M, r = 2.2) {
  const g = named(new THREE.Group(), 'pedestal');
  g.add(lathe([[0, 0], [r * 1.07, 0], [r * 1.07, 0.08], [r * 1.02, 0.14], [r, 0.3], [r * 0.97, 0.36], [0, 0.36]], M.stone, 64));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.985, 0.03, 6, 96), M.glowMint);
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.37;
  g.add(ring);
  return g;
}

/* Il logo vero: 4 foglie estruse, leggermente curvate per un aspetto organico */
export function leafLogo(leaves, M, quality = { curve: 4, bevel: 3 }) {
  const g = new THREE.Group();
  const depth = 0.3;
  leaves.forEach((leaf, idx) => {
    const p = leaf.p, n = p.length / 2;
    const pt = i => { i = (i + n) % n; return [p[i * 2], p[i * 2 + 1]]; };
    const s = new THREE.Shape(); s.moveTo(...pt(0));
    for (let i = 0; i < n; i++) {
      const [x0, y0] = pt(i - 1), [x1, y1] = pt(i), [x2, y2] = pt(i + 1), [x3, y3] = pt(i + 2);
      s.bezierCurveTo(x1 + (x2 - x0) / 6, y1 + (y2 - y0) / 6, x2 - (x3 - x1) / 6, y2 - (y3 - y1) / 6, x2, y2);
    }
    const geo = new THREE.ExtrudeGeometry(s, { depth, curveSegments: quality.curve, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.045, bevelSegments: quality.bevel });
    geo.translate(0, 0, -depth / 2 + (idx % 2 ? 0.07 : -0.07));
    // curvatura: le foglie si incurvano in avanti al centro e ai lati
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, pos.getZ(i) + 0.18 * Math.sin((y + 1.5) / 3 * Math.PI) - 0.07 * x * x);
    }
    pos.needsUpdate = true;
    g.add(named(new THREE.Mesh(geo, leaf.d ? M.emerald : M.lime), `leaf_${idx}`));
  });
  return g;
}

/* ---------- I modelli, uno per sezione ---------- */
export const LIBRARY = {
  hero(M, { leaves }) {
    const root = new THREE.Group();
    root.add(pedestal(M, 2.2));
    const float = named(new THREE.Group(), 'float_hero');
    const sway = named(leafLogo(leaves, M), 'sway_logo');
    float.position.y = 2.15;
    float.add(sway);
    root.add(float);
    return root;
  },

  video(M) {
    const root = new THREE.Group();
    root.add(lathe([[0, 0], [0.95, 0], [0.95, 0.05], [0.85, 0.12], [0, 0.12]], M.stone));
    const neck = slab(0.2, 1.35, 0.12, 0.06, M.dark); neck.position.set(0, 0.78, -0.1);
    root.add(neck);
    const head = named(new THREE.Group(), 'float_screen');
    head.position.y = 2.65;
    const frame = slab(5, 2.9, 0.16, 0.18, M.dark);
    const screen = flat(4.72, 2.62, 0.12, M.screen); screen.position.z = 0.081;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.55, 48), M.softLime); disc.position.z = 0.09;
    const tri = new THREE.Shape(); tri.moveTo(-0.17, -0.24); tri.lineTo(0.27, 0); tri.lineTo(-0.17, 0.24); tri.closePath();
    const play = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.02, bevelSegments: 2 }), M.dark);
    play.position.set(0.03, 0, 0.09);
    const ring = named(new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.03, 8, 64), M.glowLime), 'pulse_play');
    ring.position.z = 0.09;
    const bar = flat(3.6, 0.05, 0.02, M.softMint); bar.position.set(0, -1.05, 0.09);
    const knob = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), M.glowMint); knob.position.set(-0.6, -1.05, 0.095);
    head.add(frame, screen, disc, play, ring, bar, knob);
    root.add(head);
    return root;
  },

  problems(M) {
    // un'agenda aperta con poche date segnate, e pagine che volano via
    const root = new THREE.Group();
    root.add(pedestal(M, 2.6));
    const book = named(new THREE.Group(), 'float_book');
    book.position.set(0, 1.55, 0);
    book.rotation.x = -0.25;
    const left = new THREE.Group(), right = new THREE.Group();
    left.rotation.y = 0.32; right.rotation.y = -0.32;
    const coverL = slab(1.7, 2.2, 0.07, 0.08, M.emerald); coverL.position.x = -0.85;
    const coverR = slab(1.7, 2.2, 0.07, 0.08, M.emerald); coverR.position.x = 0.85;
    const pagesL = slab(1.58, 2.06, 0.1, 0.04, M.paper, 0.02); pagesL.position.set(-0.82, 0, 0.08);
    const pagesR = slab(1.58, 2.06, 0.1, 0.04, M.paper, 0.02); pagesR.position.set(0.82, 0, 0.08);
    left.add(coverL, pagesL); right.add(coverR, pagesR);
    // calendario sulla pagina sinistra: 5 x 5 giorni, solo alcuni segnati
    const booked = new Set([3, 11, 17]);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const i = r * 5 + c;
      const cell = flat(0.22, 0.22, 0.04, booked.has(i) ? M.glowLime : M.stone);
      cell.position.set(-1.38 + c * 0.28, 0.62 - r * 0.3, 0.135);
      left.add(cell);
    }
    // righe sulla pagina destra
    for (let i = 0; i < 7; i++) {
      const line = flat(i === 0 ? 0.8 : 1.15, 0.04, 0.02, i === 0 ? M.softMint : M.stone);
      line.position.set(0.8 + (i === 0 ? -0.17 : 0), 0.75 - i * 0.24, 0.135);
      right.add(line);
    }
    book.add(left, right);
    root.add(book);
    // pagine che si staccano
    const loose = [[-2.3, 2.6, 0.4, 0.4, 0.3], [2.2, 2.9, -0.2, -0.3, -0.5], [1.6, 1.0, 0.9, 0.2, 0.8], [-1.9, 1.1, 1.0, -0.6, -0.3], [0.2, 3.4, -0.6, 0.7, 0.2]];
    loose.forEach(([x, y, z, rx, rz], i) => {
      const page = named(slab(0.9, 1.15, 0.02, 0.03, M.paper, 0.008), `drift_page_${i}`);
      page.position.set(x, y, z); page.rotation.set(rx, rz, rz * 0.5);
      const stripe = flat(0.6, 0.035, 0.015, M.softMint); stripe.position.set(0, 0.3, 0.012);
      page.add(stripe);
      root.add(page);
    });
    return root;
  },

  services(M) {
    // sei colonne collegate a un unico obiettivo al centro
    const root = new THREE.Group();
    root.add(pedestal(M, 4.4));
    const coreMat = Object.assign(M.glowLime.clone(), { name: 'CoreGlow', emissiveIntensity: 1.1 });
    root.add(lathe([[0, 0], [0.42, 0], [0.42, 0.08], [0.3, 0.16], [0.26, 1.3], [0.34, 1.42], [0, 1.42]], M.dark));
    const core = named(new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), coreMat), 'spin_core');
    core.position.y = 2.15;
    const orbit = named(new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.025, 8, 96), M.glowMint), 'orbit_ring');
    orbit.position.y = 2.15; orbit.rotation.x = Math.PI / 2.6;
    root.add(core, orbit);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + Math.PI / 6, r = 3.3, h = 1.2 + (i % 3) * 0.55;
      const col = lathe([[0, 0], [0.44, 0], [0.44, 0.08], [0.34, 0.15], [0.32, h - 0.1], [0.38, h - 0.04], [0.38, h], [0, h]], i % 2 ? M.emerald : M.lime, 48);
      col.position.set(Math.cos(a) * r, 0.36, Math.sin(a) * r);
      const cap = named(new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), M.glowMint), `pulse_cap_${i}`);
      cap.position.set(col.position.x, 0.36 + h + 0.3, col.position.z);
      const start = cap.position.clone(), end = core.position.clone();
      const mid = start.clone().lerp(end, 0.5); mid.y += 1.1;
      const arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(start, mid, end), 40, 0.018, 6, false), M.softMint);
      root.add(col, cap, arc);
    }
    return root;
  },

  process(M) {
    // tre piattaforme a gradini, con una bandiera sull'ultima
    const root = new THREE.Group();
    const spots = [[-2.7, 0.4, 0.6], [0, 1.2, -0.2], [2.7, 2.0, -1]];
    spots.forEach(([x, h, z], i) => {
      const plat = lathe([[0, 0], [1.3, 0], [1.3, 0.08], [1.2, 0.16], [1.15, h - 0.06], [1.12, h], [0, h]], i === 2 ? M.lime : M.stone, 64);
      plat.position.set(x, 0, z);
      const ring = named(new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.035, 8, 96), i === 2 ? M.glowLime : M.glowMint), `pulse_step_${i}`);
      ring.rotation.x = Math.PI / 2; ring.position.set(x, h + 0.02, z);
      root.add(plat, ring);
      if (i < 2) {
        const chev = new THREE.Shape();
        chev.moveTo(-0.28, -0.12); chev.lineTo(0, 0.12); chev.lineTo(0.28, -0.12); chev.lineTo(0.28, -0.02); chev.lineTo(0, 0.22); chev.lineTo(-0.28, -0.02); chev.closePath();
        const arrow = named(new THREE.Mesh(new THREE.ExtrudeGeometry(chev, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 }), M.softLime), `float_chevron_${i}`);
        const [nx, nh, nz] = spots[i + 1];
        arrow.position.set((x + nx) / 2, (h + nh) / 2 + 1.1, (z + nz) / 2);
        arrow.rotation.z = -Math.PI / 2 + Math.atan2(nh - h, nx - x);
        root.add(arrow);
      }
    });
    const [fx, fh, fz] = spots[2];
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.7, 12), M.dark); pole.position.set(fx + 0.5, fh + 0.85, fz);
    const flagShape = new THREE.Shape(); flagShape.moveTo(0, 0); flagShape.quadraticCurveTo(0.45, 0.12, 0.85, -0.05); flagShape.lineTo(0.85, -0.5); flagShape.quadraticCurveTo(0.45, -0.38, 0, -0.55); flagShape.closePath();
    const flag = named(new THREE.Mesh(new THREE.ExtrudeGeometry(flagShape, { depth: 0.02, bevelEnabled: false }), M.glowLime), 'sway_flag');
    flag.position.set(fx + 0.5, fh + 1.68, fz);
    const goal = named(new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), M.glowMint), 'pulse_goal');
    goal.position.set(fx + 0.5, fh + 1.78, fz);
    root.add(pole, flag, goal);
    return root;
  },

  offer(M) {
    // smartphone con il profilo Instagram e una lente che lo analizza
    const root = new THREE.Group();
    root.add(pedestal(M, 2));
    const phone = named(new THREE.Group(), 'float_phone');
    phone.position.set(0, 2.2, 0); phone.rotation.x = -0.1;
    const body = slab(1.7, 3.3, 0.16, 0.26, M.dark, 0.04, 12);
    const screen = flat(1.56, 3.14, 0.2, M.screen); screen.position.z = 0.081;
    const notch = flat(0.42, 0.09, 0.045, M.dark); notch.position.set(0, 1.44, 0.086);
    const avatar = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), M.glowLime); avatar.position.set(-0.46, 1.08, 0.086);
    const avatarRing = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.25, 32), M.softMint); avatarRing.position.set(-0.46, 1.08, 0.086);
    const n1 = flat(0.62, 0.07, 0.03, M.softMint); n1.position.set(0.24, 1.16, 0.086);
    const n2 = flat(0.45, 0.05, 0.025, M.stone); n2.position.set(0.15, 1.0, 0.086);
    const btn = flat(1.3, 0.2, 0.1, M.softLime); btn.position.set(0, 0.68, 0.086);
    phone.add(body, screen, notch, avatar, avatarRing, n1, n2, btn);
    const tileMats = [M.emerald, M.lime, M.stone, M.lime, M.emerald, M.stone, M.stone, M.emerald, M.lime];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const tile = flat(0.44, 0.44, 0.05, tileMats[r * 3 + c]);
      tile.position.set(-0.48 + c * 0.48, 0.2 - r * 0.48, 0.086);
      phone.add(tile);
    }
    const lens = named(new THREE.Group(), 'drift_lens');
    lens.position.set(0.5, 2.5, 0.85);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.075, 16, 64), M.softLime);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.7, 48), M.glass);
    const handle = lathe([[0, 0], [0.09, 0], [0.1, 0.1], [0.09, 0.9], [0.06, 1.0], [0, 1.0]], M.dark, 20);
    handle.position.set(0.55, -0.55, 0); handle.rotation.z = Math.PI * 0.75;
    lens.add(rim, glass, handle);
    root.add(phone, lens);
    return root;
  },

  audience(M) {
    // lo studio, il laptop per l'online, due anelli intrecciati per "entrambi"
    const root = new THREE.Group();
    const base = slab(10, 2.8, 0.18, 0.4, M.stone); base.rotation.x = -Math.PI / 2; base.position.y = 0.09;
    root.add(base);
    // studio
    const studio = named(new THREE.Group(), 'studio');
    studio.position.set(-3.3, 0.18, 0);
    const body = slab(1.9, 1.35, 1.6, 0.06, M.emerald); body.position.y = 0.68;
    const roofShape = new THREE.Shape(); roofShape.moveTo(-1.12, 0); roofShape.lineTo(0, 0.82); roofShape.lineTo(1.12, 0); roofShape.closePath();
    const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: 1.8, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }), M.lime);
    roof.position.set(0, 1.35, -0.9);
    const door = slab(0.46, 0.78, 0.06, 0.05, M.dark); door.position.set(0, 0.39, 0.81);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), M.glowLime); knob.position.set(0.15, 0.4, 0.85);
    const w1 = flat(0.34, 0.34, 0.04, M.softMint); w1.position.set(-0.55, 0.85, 0.805);
    const w2 = flat(0.34, 0.34, 0.04, M.softMint); w2.position.set(0.55, 0.85, 0.805);
    const sign = flat(0.7, 0.16, 0.05, M.glowLime); sign.position.set(0, 1.18, 0.805);
    studio.add(body, roof, door, knob, w1, w2, sign);
    // laptop
    const laptop = named(new THREE.Group(), 'float_laptop');
    laptop.position.set(0, 0.55, 0);
    const kb = slab(2, 1.3, 0.08, 0.08, M.dark); kb.rotation.x = -Math.PI / 2;
    const pad = flat(0.6, 0.36, 0.05, M.stone); pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.045, 0.38);
    const lid = new THREE.Group(); lid.position.set(0, 0, -0.65); lid.rotation.x = -0.28;
    const shell = slab(2, 1.3, 0.06, 0.08, M.dark); shell.position.y = 0.65;
    const disp = flat(1.84, 1.12, 0.05, M.screen); disp.position.set(0, 0.65, 0.031);
    const check = new THREE.Shape(); check.moveTo(-0.22, 0); check.lineTo(-0.07, -0.15); check.lineTo(0.24, 0.17); check.lineTo(0.18, 0.23); check.lineTo(-0.07, -0.03); check.lineTo(-0.16, 0.06); check.closePath();
    const tick = new THREE.Mesh(new THREE.ShapeGeometry(check), M.glowLime); tick.position.set(0, 0.68, 0.034);
    const circle = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.38, 48), M.softMint); circle.position.set(0, 0.68, 0.034);
    lid.add(shell, disp, tick, circle);
    laptop.add(kb, pad, lid);
    // anelli
    const rings = named(new THREE.Group(), 'spin_rings');
    rings.position.set(3.2, 1.55, 0);
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.14, 16, 64), M.emerald); r1.position.x = -0.35;
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.14, 16, 64), M.lime); r2.position.x = 0.35; r2.rotation.y = Math.PI / 2;
    rings.add(r1, r2);
    root.add(studio, laptop, rings);
    return root;
  },

  quote(M) {
    // fumetto con le virgolette
    const root = new THREE.Group();
    root.add(pedestal(M, 1.8));
    const bubble = named(new THREE.Group(), 'float_bubble');
    bubble.position.y = 2.7;
    const body = slab(3.6, 2.3, 0.5, 0.75, M.emerald, 0.12, 16);
    const tailShape = new THREE.Shape(); tailShape.moveTo(-0.9, -0.9); tailShape.lineTo(-1.5, -1.65); tailShape.quadraticCurveTo(-0.8, -1.3, -0.2, -0.9); tailShape.closePath();
    const tail = new THREE.Mesh(new THREE.ExtrudeGeometry(tailShape, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 4 }), M.emerald);
    tail.position.z = -0.13;
    bubble.add(body, tail);
    // virgolette: un disco con la sua coda sottile, due volte
    const tailCurve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.14, -0.06, 0), new THREE.Vector3(0.14, -0.36, 0), new THREE.Vector3(-0.14, -0.5, 0));
    [-0.34, 0.34].forEach((x, i) => {
      const mark = new THREE.Group();
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.12, 32), M.glowLime); disc.rotation.x = Math.PI / 2;
      const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.065, 10, false), M.glowLime);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8), M.glowLime); tip.position.copy(tailCurve.getPoint(1));
      mark.add(disc, tail, tip);
      mark.position.set(x, 0.12, 0.3); mark.rotation.z = Math.PI; mark.name = `quote_mark_${i}`;
      bubble.add(mark);
    });
    root.add(bubble);
    return root;
  },

  about(M, { leaves }) {
    // monolite con il logo
    const root = new THREE.Group();
    root.add(pedestal(M, 2));
    const mono = slab(2.2, 4.4, 0.5, 0.14, M.dark, 0.05); mono.position.set(0, 2.56, -0.7);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.24, 4.44, 0.54)), new THREE.LineBasicMaterial({ color: C.mint, name: 'EdgeMint' }));
    frame.position.copy(mono.position);
    const logo = named(leafLogo(leaves, M, { curve: 3, bevel: 2 }), 'sway_logo');
    logo.scale.setScalar(0.62); logo.position.set(0, 2.6, 0.2);
    root.add(mono, frame, logo);
    return root;
  },

  faq(M) {
    // punti di domanda che girano attorno a una risposta
    const root = new THREE.Group();
    root.add(pedestal(M, 2));
    const orbit = named(new THREE.Group(), 'orbit_questions');
    orbit.position.y = 2.25;
    const answer = named(new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), M.glowLime), 'pulse_answer');
    orbit.add(answer);
    const curve = new THREE.CatmullRomCurve3([[-0.45, 0.55], [-0.38, 0.92], [0, 1.1], [0.38, 0.95], [0.45, 0.6], [0.2, 0.32], [0, 0.12], [0, -0.15]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
    const makeQ = (mat, scale, angle, y, i) => {
      const q = named(new THREE.Group(), `float_question_${i}`);
      q.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.11, 10, false), mat));
      const capA = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), mat); capA.position.copy(curve.getPoint(0));
      const capB = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), mat); capB.position.copy(curve.getPoint(1));
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), mat); dot.position.y = -0.5;
      q.add(capA, capB, dot);
      q.scale.setScalar(scale);
      q.position.set(Math.cos(angle) * 1.55, y, Math.sin(angle) * 1.55);
      q.rotation.y = -angle + Math.PI / 2;
      return q;
    };
    orbit.add(makeQ(M.emerald, 0.95, 0, -0.1, 0), makeQ(M.lime, 0.75, Math.PI * 0.7, 0.3, 1), makeQ(M.glowMint, 0.6, Math.PI * 1.35, -0.3, 2));
    [[0.9, 0.7, 0.6], [-1, -0.4, 0.9], [0.2, 0.9, -1.1]].forEach(([x, y, z], i) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.12 + i * 0.04, 20, 14), i === 1 ? M.glass : M.emerald); b.position.set(x, y, z); orbit.add(b);
    });
    root.add(orbit);
    return root;
  },

  contact(M) {
    // il portale del prossimo passo, con un aeroplanino di carta che ci gira attorno
    const root = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const s = slab(3.2 - i * 0.4, 0.9, 0.18, 0.06, M.stone); s.rotation.x = -Math.PI / 2; s.position.set(0, 0.09 + i * 0.18, 2.2 - i * 0.9);
      root.add(s);
    }
    root.add(lathe([[0, 0], [0.9, 0], [0.9, 0.06], [0.7, 0.5], [0, 0.5]], M.dark, 48));
    const portalMat = Object.assign(M.glowLime.clone(), { name: 'PortalGlow', emissiveIntensity: 1.4 });
    const portal = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 16, 120), portalMat); portal.position.y = 3.1;
    const outer = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.05, 8, 120), M.dark); outer.position.y = 3.1;
    const inner = named(new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.04, 6, 120), M.glowMint), 'spin_inner');
    inner.position.y = 3.1;
    const veil = new THREE.Mesh(new THREE.CircleGeometry(2.5, 96), Object.assign(new THREE.MeshBasicMaterial({ color: C.mint, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }), { name: 'Veil' }));
    veil.position.y = 3.1;
    root.add(portal, outer, inner, veil);
    // aeroplanino di carta
    const plane = new THREE.BufferGeometry();
    const v = [0, 0, 0.9, -0.62, 0, -0.5, 0, 0.03, -0.5, 0, 0, 0.9, 0, 0.03, -0.5, 0.62, 0, -0.5, 0, 0, 0.9, 0, 0.03, -0.5, 0, -0.22, -0.42];
    plane.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    plane.computeVertexNormals();
    const paperPlane = new THREE.Mesh(plane, Object.assign(M.paper.clone(), { name: 'PaperPlane', side: THREE.DoubleSide, emissive: new THREE.Color(0x7ff2c6), emissiveIntensity: 0.25 }));
    paperPlane.position.set(3.3, 0, 0); paperPlane.rotation.set(0.15, Math.PI, -0.35);
    const orbit = named(new THREE.Group(), 'orbit_plane');
    orbit.position.y = 3.3; orbit.rotation.x = 0.2;
    orbit.add(paperPlane);
    root.add(orbit);
    return root;
  }
};

export const MODEL_KEYS = Object.keys(LIBRARY);

/* Costruisce un modello: usato dallo strumento di esportazione e come riserva */
export function buildModel(key, materials, ctx) {
  const root = LIBRARY[key](materials, ctx);
  root.name = key;
  root.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    // unisce i vertici identici: file molto più leggeri, stesso aspetto
    if (!o.geometry.index) o.geometry = mergeVertices(o.geometry);
  });
  return root;
}
