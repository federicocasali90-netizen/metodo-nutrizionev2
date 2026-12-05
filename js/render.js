/* ==========================================================================
   HTML DELLE SEZIONI
   Trasforma i testi di content.js in HTML. Lo usano:
   - la pagina (js/ui.js), a ogni apertura;
   - lo strumento tools/genera-html.html, che scrive lo stesso HTML dentro
     index.html: così i testi sono leggibili anche da Google e senza JavaScript.
   ========================================================================== */

const ICONS = {
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19l8-8"/>',
  shield: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
  tick: '<path d="m5 12 4.5 4.5L19 7"/>',
  studio: '<path d="M4 20V8l8-4 8 4v12M9 20v-6h6v6M2 20h20"/>',
  online: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8m-4-4v4M9 10l2 2 4-4"/>',
  both: '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>'
};
const icon = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
const arrow = (a = '→') => `<span class="arrow" aria-hidden="true">${a}</span>`;
const heading = (s, level = 'h2') => `<${level} id="${s.id}-title">${s.title} <span class="accent">${s.accent}</span></${level}>`;
const kicker = (text) => `<p class="kicker">${text}</p>`;

/* ---------- Una funzione per tipo di sezione ---------- */
export const RENDER = {
  hero: (s) => `
    <div class="hero-copy">
      <h1 id="${s.id}-title" class="hero-title">${s.title} <span class="accent">${s.accent}</span></h1>
      <p class="hero-sub">${s.sub}</p>
      <div class="actions">
        <a class="btn" href="${s.ctaPrimary.href}">${s.ctaPrimary.label} ${arrow()}</a>
        <a class="btn btn-ghost" href="${s.ctaSecondary.href}">${s.ctaSecondary.label} ${arrow('↓')}</a>
      </div>
      <p class="micro">${s.micro.map(m => `<span>${icon('tick')}${m}</span>`).join('')}</p>
      <ul class="trust" aria-label="Le nostre garanzie">
        ${s.trust.map(t => `<li>${icon(t.icon, 't-ico')}<div><strong>${t.title}</strong><span>${t.text}</span></div></li>`).join('')}
      </ul>
    </div>
    <div class="marquee" aria-hidden="true"><div class="marquee-track">${[...s.marquee, ...s.marquee].map(m => `<span>${m}<i></i></span>`).join('')}</div></div>`,

  video: (s) => `
    ${kicker(s.kicker)}${heading(s)}<p class="lead">${s.text}</p>
    <div class="video-box" role="img" aria-label="Segnaposto: video di presentazione da inserire">
      <span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>
      <strong>${s.placeholder.title}</strong><span>${s.placeholder.meta}</span>
      <span class="ph-badge">${s.placeholder.badge}</span>
    </div>`,

  problems: (s) => `
    ${kicker(s.kicker)}${heading(s)}<p class="lead">${s.lead}</p>
    <ol class="list-num">
      ${s.items.map((it, i) => `<li><span class="n">${i + 1}</span><div><h3>${it.title}</h3><p>${it.text}</p></div></li>`).join('')}
    </ol>
    <p><a class="text-link" href="${s.link.href}">${s.link.label}</a></p>`,

  cards: (s) => `
    ${kicker(s.kicker)}${heading(s)}<p class="lead">${s.text}</p>
    <div class="cards ${s.items.length > 3 ? 'cards-2' : ''}">
      ${s.items.map((it, i) => `<article class="card">${s.numbered ? `<span class="badge-n" aria-hidden="true">${i + 1}</span>` : icon(it.icon, 'card-ico')}<h3>${it.title}</h3><p>${it.text}</p><span class="tag">${it.tag}</span></article>`).join('')}
    </div>
    ${s.cta ? `<div class="foot"><a class="btn" href="${s.cta.href}">${s.cta.label} ${arrow()}</a>${s.note ? `<p class="note">${s.note}</p>` : ''}</div>` : ''}`,

  steps: (s) => `
    ${kicker(s.kicker)}${heading(s)}<p class="lead">${s.text}</p>
    <ol class="steps">
      ${s.items.map((it, i) => `<li><span class="step-n" aria-hidden="true">${i + 1}</span><div><h3>${it.title}</h3><p>${it.text}</p><span class="chip">${it.chip}</span></div></li>`).join('')}
    </ol>`,

  offer: (s) => `
    ${kicker(s.kicker)}${heading(s)}<p class="lead">${s.lead}</p>
    <p class="mini-title">${s.listKicker}</p>
    <ul class="checks">
      ${s.items.map(it => `<li>${icon('tick', 'check-ico')}<div><h3>${it.title}</h3><p>${it.text}</p></div></li>`).join('')}
    </ul>
    <div class="foot"><a class="btn" href="${s.cta.href}">${s.cta.label} ${arrow()}</a></div>`,

  quote: (s) => `
    ${kicker(s.kicker)}${heading(s)}
    <figure class="quote">
      <span class="qmark" aria-hidden="true">“</span>
      <blockquote><p>${s.quote}</p></blockquote>
      <figcaption><span class="avatar" aria-hidden="true">${s.initials}</span><div><strong>${s.author}</strong><span>${s.role}</span><a href="${s.handle.href}" target="_blank" rel="noopener">${s.handle.label}</a></div></figcaption>
    </figure>`,

  about: (s) => `
    ${kicker(s.kicker)}${heading(s)}
    ${s.paragraphs.map(p => `<p>${p}</p>`).join('')}
    <ul class="skills" aria-label="Competenze">${s.skills.map(k => `<li>${k}</li>`).join('')}</ul>
    <p class="principle">${s.principle}</p>
    <p class="caption">${s.caption}</p>`,

  faq: (s) => `
    ${kicker(s.kicker)}${heading(s)}
    <p class="lead">${s.textBefore} <a class="text-link inline" href="mailto:${s.email}">${s.email}</a>.</p>
    <div class="faq">
      ${s.items.map(it => `<details name="faq"><summary>${it.q}<span class="plus" aria-hidden="true"></span></summary><p>${it.a}</p></details>`).join('')}
    </div>`,

  contact: (s) => `
    <div class="contact-grid">
      <div>
        ${kicker(s.kicker)}${heading(s)}<p class="lead">${s.lead}</p>
        <p class="mini-title" id="after-title">${s.afterTitle}</p>
        <ol class="after" aria-labelledby="after-title">
          ${s.after.map((a, i) => `<li><b>${i + 1}</b><div><strong>${a.title}</strong><span>${a.text}</span></div></li>`).join('')}
        </ol>
        <p class="direct">${s.directText} <a href="mailto:${s.email}">${s.email}</a></p>
      </div>
      <div class="form-slot"></div>
    </div>`
};


export const renderNav = (content) =>
  content.nav.map(n => `<a href="${n.href}"><span class="l">${n.label}</span><span class="s">${n.short}</span></a>`).join('');

export const renderSections = (content) => content.sections.map((s, i) => `
    <section id="${s.id}" class="panel panel--${s.type} side-${s.side}${s.wide ? ' is-wide' : ''}" data-index="${i}" aria-labelledby="${s.id}-title">
      <div class="panel-inner${s.type === 'hero' ? '' : ' glass'}">${RENDER[s.type](s)}</div>
    </section>`).join('');

export const renderFooter = (content) => {
  const f = content.footer;
  return `
    <p class="footer-tag">${f.tag} <span class="accent">${f.tagAccent}</span></p>
    <div class="footer-row">
      <span>© <span id="year">${new Date().getFullYear()}</span> ${f.legal}</span>
      <span>${f.claim}</span>
      <span class="footer-links">${f.links.map(l => `<a href="${l.href}">${l.label}</a>`).join('')}<a href="#" data-cookie-settings>Preferenze cookie</a><a href="#inizio">${f.back}</a></span>
    </div>`;
};

export const renderDots = (content) =>
  content.sections.map((s, i) => `<a href="#${s.id}" data-i="${i}"><span class="dot-label">${s.dot}</span><i></i></a>`).join('');
