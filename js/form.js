/* Modulo di contatto: stessa validazione e stesso invio della landing attuale
   (FormSubmit → metodonutrizioneagency@gmail.com → redirect a /grazie.html). */

export function initForm() {
  const form = document.getElementById('analysis-form');
  if (!form) return;
  document.getElementById('request-fields').disabled = false;

  // redirect calcolato sul dominio reale (Netlify o dominio personalizzato)
  if (/^https?:$/.test(location.protocol)) {
    form.elements._next.value = location.origin + '/grazie.html';
    form.elements._url.value = location.origin + '/';
  }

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
    const btn = form.querySelector('.form-submit');
    btn.setAttribute('aria-disabled', 'true');
    btn.style.pointerEvents = 'none';
    btn.querySelector('.label').textContent = 'Invio in corso…';
  });
}
