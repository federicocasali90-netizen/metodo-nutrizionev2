/* Modulo di contatto: invio doppio e sicuro.
   1) Netlify Forms: la richiesta resta salvata nel pannello Netlify (sezione Forms).
   2) FormSubmit: manda l'email a metodonutrizioneagency@gmail.com.
   Basta che uno dei due risponda per andare a /grazie.html. Se falliscono entrambi
   (es. servizio giù) il visitatore vede un messaggio con l'email e può copiare i dati. */

export function initForm() {
  const form = document.getElementById('analysis-form');
  if (!form) return;
  document.getElementById('request-fields').disabled = false;

  // redirect calcolato sul dominio reale (Netlify o dominio personalizzato)
  if (/^https?:$/.test(location.protocol)) {
    form.elements._next.value = location.origin + '/grazie.html';
    form.elements._url.value = location.origin + '/';
  }

  const fail = document.getElementById('form-fail');
  const btn = form.querySelector('.form-submit');
  const btnLabel = btn.querySelector('.label').textContent;

  const withTimeout = (url, opts, ms = 12000) => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, { ...opts, signal: ctrl.signal }).finally(() => clearTimeout(t));
  };
  const toNetlify = (fd) => {
    const body = new URLSearchParams();
    for (const [k, v] of fd) if (!['_subject', '_template', '_next', '_url', '_captcha'].includes(k)) body.append(k, v);
    return withTimeout('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
      .then((r) => { if (!r.ok) throw new Error('netlify ' + r.status); return true; });
  };
  const toFormSubmit = (fd) => {
    const data = {};
    for (const [k, v] of fd) if (k !== 'form-name') data[k] = v;
    return withTimeout(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data),
    }).then((r) => r.json()).then((j) => { if (String(j.success) !== 'true') throw new Error('formsubmit'); return true; });
  };
  const summary = () => ['Richiesta analisi gratuita — Metodo Nutrizione',
    'Nome: ' + form.elements.name.value, 'WhatsApp: ' + form.elements.whatsapp.value,
    'Email: ' + form.elements.email.value, 'Instagram: ' + form.elements.instagram.value,
    'Come lavoro: ' + (form.elements.modalita.value || '-'), 'Note: ' + (form.elements.note.value || '-')].join('\n');

  form.querySelector('.form-copy').addEventListener('click', (e) => {
    const done = () => { e.target.textContent = 'Dati copiati ✓'; };
    if (navigator.clipboard) navigator.clipboard.writeText(summary()).then(done, () => prompt('Copia i tuoi dati:', summary()));
    else prompt('Copia i tuoi dati:', summary());
  });

  form.addEventListener('submit', (event) => {
    const name = form.elements.name.value.trim();
    const phone = form.elements.whatsapp.value.trim();
    const digits = phone.replace(/\D/g, '');
    let invalid = null;
    if (!name) invalid = form.elements.name;
    else if (digits.length < 8) invalid = form.elements.whatsapp;
    else if (form.elements.instagram.value.trim().replace(/^@/, '').length < 2) invalid = form.elements.instagram;
    if (invalid) {
      event.preventDefault();
      invalid.setCustomValidity(invalid === form.elements.whatsapp
        ? 'Inserisci un numero WhatsApp valido.'
        : invalid === form.elements.instagram
          ? 'Inserisci il tuo profilo Instagram, per esempio @tuoprofilo.'
          : 'Inserisci nome e cognome.');
      invalid.reportValidity();
      invalid.addEventListener('input', () => invalid.setCustomValidity(''), { once: true });
      return;
    }
    form.elements.name.value = name;
    form.elements.whatsapp.value = phone;
    form.elements.note.value = form.elements.note.value.trim();
    if (!window.fetch || !window.AbortController) return; // browser molto vecchi: invio classico a FormSubmit
    event.preventDefault();
    if (btn.getAttribute('aria-disabled') === 'true') return;
    btn.setAttribute('aria-disabled', 'true');
    btn.style.pointerEvents = 'none';
    btn.querySelector('.label').textContent = 'Invio in corso…';
    fail.hidden = true;
    const fd = new FormData(form);
    Promise.allSettled([toNetlify(fd), toFormSubmit(fd)])
      .then((rs) => rs.some((r) => r.status === 'fulfilled'))
      .then((sent) => {
        if (sent) { location.href = '/grazie.html'; return; }
        btn.removeAttribute('aria-disabled');
        btn.style.pointerEvents = '';
        btn.querySelector('.label').textContent = btnLabel;
        fail.hidden = false;
        fail.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
  });
}
