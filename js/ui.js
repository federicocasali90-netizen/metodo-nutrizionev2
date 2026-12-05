/* ==========================================================================
   UI IN SOVRIMPRESSIONE (HUD)
   Costruisce barra, sezioni e indicatore di avanzamento a partire da
   content.js, e trasforma lo scroll in "progress" per la camera.
   ========================================================================== */

import { renderNav, renderSections, renderFooter, renderDots } from './render.js';

export function initUI(content, { reduced }) {
  const root = document.documentElement;
  const hud = document.getElementById('hud');
  const sections = content.sections;

  /* ---------- Barra in alto ---------- */
  const navEl = document.querySelector('.top-nav');
  navEl.innerHTML = renderNav(content);
  const navCta = document.querySelector('.header-cta');
  navCta.setAttribute('href', content.navCta.href);
  navCta.firstChild.textContent = content.navCta.label + ' ';

  /* ---------- Sezioni ---------- */
  // le sezioni sono già scritte in index.html (per Google e senza JavaScript):
  // qui vengono rigenerate da content.js, così una modifica ai testi si vede subito
  const formCard = document.getElementById('form-card');
  if (formCard && formCard.parentNode) formCard.parentNode.removeChild(formCard);
  hud.innerHTML = renderSections(content);

  // il modulo (in index.html) entra nella sezione contatti
  const slot = hud.querySelector('.form-slot');
  if (formCard && slot) { slot.appendChild(formCard); formCard.hidden = false; }

  /* ---------- Footer ---------- */
  document.getElementById('footer').innerHTML = renderFooter(content);

  /* ---------- CTA fissa su telefono ---------- */
  const sticky = document.querySelector('.sticky-cta');
  sticky.setAttribute('href', content.stickyCta.href);
  sticky.firstChild.textContent = content.stickyCta.label + ' ';

  /* ---------- Indicatore di avanzamento ---------- */
  const dots = document.getElementById('progress');
  dots.innerHTML = renderDots(content);
  const dotLinks = [...dots.querySelectorAll('a')];
  const bar = document.querySelector('.progress-bar span');

  /* ---------- Scroll → progress per la camera ---------- */
  const panels = [...hud.querySelectorAll('.panel')];
  let centers = [];
  const measure = () => {
    centers = panels.map(el => {
      const r = el.getBoundingClientRect();
      return r.top + window.scrollY + r.height / 2;
    });
  };
  measure();
  window.addEventListener('resize', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(hud);
  document.fonts && document.fonts.ready.then(measure);

  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const progress = () => {
    const v = window.scrollY + window.innerHeight / 2;
    if (v <= centers[0]) return 0;
    const last = centers.length - 1;
    if (v >= centers[last]) return last;
    let i = 0;
    while (i < last && v >= centers[i + 1]) i++;
    const f = (v - centers[i]) / (centers[i + 1] - centers[i]);
    // la camera "sosta" sulla sezione e si muove nel passaggio tra due sezioni
    return i + smooth(0.12, 0.88, f);
  };

  let active = -1;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    root.dataset.station = sections[i].station;
    dotLinks.forEach((a, k) => a.classList.toggle('is-active', k === i));
    const id = '#' + sections[i].id;
    navEl.querySelectorAll('a').forEach(a => {
      const on = a.getAttribute('href') === id;
      a.classList.toggle('is-active', on);
      on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    });
    sticky.classList.toggle('is-shown', i > 0 && sections[i].type !== 'contact');
  };

  /* ---------- Comparsa morbida dei pannelli ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    root.classList.add('motion');
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-in', e.isIntersecting)), { rootMargin: '-12% 0px -12% 0px' });
    panels.forEach(p => io.observe(p));
  }

  return {
    count: sections.length,
    /* letto a ogni frame dal ciclo di render */
    tick() {
      const p = progress();
      setActive(Math.round(p));
      if (bar) bar.style.transform = `scaleX(${(p / (sections.length - 1)).toFixed(4)})`;
      return p;
    }
  };
}
