/* ==========================================================================
   ANIMAZIONI PER NOME
   --------------------------------------------------------------------------
   Ogni oggetto del modello si muove in base all'inizio del suo nome.
   Funziona con i modelli generati qui e con quelli fatti in Blender:
   basta dare all'oggetto un nome che inizia con una di queste parole.

     float…  sale e scende piano          spin…   ruota su sé stesso
     sway…   oscilla a destra e sinistra  pulse…  si allarga e restringe
     orbit…  gira attorno al centro       drift…  fluttua in modo irregolare

   La forza dei movimenti si regola in SPEED qui sotto.
   ========================================================================== */

const SPEED = {
  float: { amp: 0.09, freq: 0.9 },
  spin: { speed: 0.45 },
  sway: { amp: 0.4, freq: 0.45 },
  pulse: { amp: 0.07, freq: 2 },
  orbit: { speed: 0.3 },
  drift: { amp: 0.14, freq: 0.5 }
};
const KINDS = Object.keys(SPEED);

export function createAnimator(root) {
  const items = [];
  let i = 0;
  root.traverse((obj) => {
    const name = (obj.name || '').toLowerCase();
    const kind = KINDS.find(k => name.startsWith(k));
    if (!kind) return;
    items.push({
      obj, kind, phase: i++ * 1.37,
      pos: obj.position.clone(), rot: obj.rotation.clone(), scale: obj.scale.clone()
    });
  });

  return function update(t) {
    for (const it of items) {
      const { obj, kind, phase, pos, rot, scale } = it;
      switch (kind) {
        case 'float':
          obj.position.y = pos.y + Math.sin(t * SPEED.float.freq + phase) * SPEED.float.amp;
          break;
        case 'spin':
          obj.rotation.y = rot.y + t * SPEED.spin.speed;
          break;
        case 'sway':
          obj.rotation.y = rot.y + Math.sin(t * SPEED.sway.freq + phase) * SPEED.sway.amp;
          break;
        case 'pulse': {
          const s = 1 + Math.sin(t * SPEED.pulse.freq + phase) * SPEED.pulse.amp;
          obj.scale.set(scale.x * s, scale.y * s, scale.z * s);
          break;
        }
        case 'orbit':
          obj.rotation.y = rot.y + t * SPEED.orbit.speed;
          break;
        case 'drift': {
          const a = SPEED.drift.amp, f = SPEED.drift.freq;
          obj.position.x = pos.x + Math.sin(t * f + phase) * a;
          obj.position.y = pos.y + Math.sin(t * f * 1.3 + phase * 2) * a;
          obj.rotation.z = rot.z + Math.sin(t * f * 0.7 + phase) * 0.12;
          obj.rotation.y = rot.y + Math.sin(t * f * 0.5 + phase) * 0.2;
          break;
        }
      }
    }
  };
}
