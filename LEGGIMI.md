# Metodo Nutrizione 3D · prova funzionante (step 4: pronta per la pubblicazione)

## Come aprirla

Apri il Terminale dentro questa cartella e lancia `python3 -m http.server 8000`, poi vai su **http://localhost:8000**.
Con il doppio clic su `index.html` la scena non parte: i browser bloccano i moduli JavaScript aperti come file locale. Online, per esempio su Netlify, funziona caricando la cartella così com'è.

## Dove si modifica cosa

| Cosa | File |
| --- | --- |
| ✏️ **Tutti i testi** (barra, sezioni, footer) | `js/content.js` (poi aggiorna `index.html`, vedi sotto) |
| ✏️ ID del Pixel di Meta | `js/tracking.js` (`META_PIXEL_ID`) |
| ✏️ Indirizzo del sito per l'anteprima social | `index.html`, `og:url` e `og:image` |
| ✏️ Testi del modulo di contatto | `index.html`, blocco `form-card` |
| Quale modello `.glb` usa ogni sezione e posizione della camera | `js/models.js` (`MODELS`, `LAYOUT`) |
| Disegno dei modelli (per rigenerare i `.glb`) | `js/model-library.js` |
| Animazioni degli oggetti | `js/animate.js` |
| Atmosfera: colori, nebbia, luci, fasci di luce, particelle | `js/scene.js` (`COLORS`, `FOG`, `LIGHTS`, `ACCENTS`) |
| Bagliore (bloom): intensità, raggio, soglia | `js/effects.js` (`BLOOM`) |
| Movimento della camera e inquadratura su telefono | `js/camera.js` |
| Collegamento scroll → camera, barra, indicatore | `js/ui.js` |
| Stile della UI in sovrimpressione | `css/style.css` |
| Avvio, caricamento, fallback senza WebGL | `js/main.js` |

## Come funziona

- Ogni sezione di `content.js` ha una **stazione** nel mondo 3D (`station`). Scorrendo, la camera vola da una stazione all'altra lungo un sentiero luminoso, con un movimento morbido.
- **Desktop**: il testo sta su un lato (`side`) e la scena si sposta dal lato opposto. La camera segue leggermente il mouse.
- **Telefono** e schermi sotto i 900 px: scena in alto, card dei testi in basso, campo visivo più ampio, pulsante "Richiedi l'analisi gratuita" fisso in basso.
- **Luci**: un faro dall'alto illumina la sezione in vista, ogni stazione ha un fascio di luce e una pozza luminosa a terra, impulsi di luce corrono sul sentiero e il colore delle luci sfuma da una sezione all'altra (menta, lime, verde acqua).
- **Bloom**: bagliore morbido solo sulle parti più luminose. Prima del bloom un filtro pulisce i pixel non validi, che su Mac e iPhone diventerebbero quadrati neri.
- **Prestazioni**: la scena parte alla risoluzione piena dello schermo (massimo 2×, anche su telefono); se il dispositivo scende sotto i 38 fps la risoluzione cala a gradini (1,5× → 1,25× → 1×) e solo alla fine si spegne il bloom. Poi: ombre più leggere su telefono, animazioni solo vicino alla camera, pausa quando la scheda non è visibile.
- **Fallback**: senza WebGL compare il logo piatto e tutti i testi restano leggibili. Con "riduci movimento" attivo la camera si sposta senza animazioni.

## I modelli 3D

Ogni sezione ha il suo modello, un vero file `.glb` nella cartella `models/`:

| Sezione | File | Cosa rappresenta |
| --- | --- | --- |
| Hero | `hero.glb` | Il logo, con le 4 foglie curvate |
| Video | `video.glb` | Schermo con tasto play e barra di avanzamento |
| Il punto di partenza | `problems.glb` | Agenda con pochi giorni occupati e pagine che volano via |
| Cosa facciamo | `services.glb` | Sei colonne collegate a un unico obiettivo |
| Come funziona | `process.glb` | Tre gradini con frecce e bandiera |
| L'analisi gratuita | `offer.glb` | Smartphone con il profilo e una lente che lo analizza |
| Per chi è | `audience.glb` | Studio, laptop e due anelli intrecciati |
| Testimonianza | `quote.glb` | Fumetto con le virgolette |
| Chi c'è dietro | `about.glb` | Monolite con il logo |
| Domande | `faq.glb` | Punti di domanda attorno a una risposta |
| Il prossimo passo | `contact.glb` | Portale con un aeroplanino di carta |

- **Peso**: circa 3,5 MB in tutto, circa 1 MB se il server li comprime. All'apertura si carica solo il modello della sezione in vista; gli altri arrivano mentre scorri, due sezioni prima.
- **Riserva**: se un file non si carica, il sito costruisce lo stesso modello dal codice (`js/model-library.js`).

### Sostituire un modello

1. Fai il modello, per esempio in Blender, con 1 unità = 1 metro, appoggiato a terra.
2. Esportalo come `.glb` e salvalo in `models/` con lo stesso nome (es. `models/hero.glb`), oppure scrivi il nuovo percorso in `MODELS` dentro `js/models.js`.
3. Se ha un'altra scala, scrivi `{ url: 'models/mio.glb', fit: true }`: verrà ridimensionato da solo.
4. **Animazioni**: il nome dell'oggetto decide come si muove. Gli oggetti che iniziano con `float` salgono e scendono, `spin` ruota, `sway` oscilla, `pulse` pulsa, `orbit` gira attorno, `drift` fluttua.

### Rigenerare i modelli dal codice

Se modifichi `js/model-library.js`, rigenera i file:
1. In un Terminale lancia `python3 tools/salva_file.py`.
2. In un altro Terminale lancia `python3 -m http.server 8000`.
3. Apri `http://localhost:8000/tools/esporta-modelli.html?salva=http://localhost:8799` e premi **Crea i file .glb**.


## Testi dentro index.html (Google e senza JavaScript)

I testi di `content.js` sono scritti anche dentro `index.html`, così Google li legge subito e la pagina si capisce anche senza JavaScript. Quando modifichi `content.js` le modifiche si vedono già sul sito; per aggiornare anche la copia dentro `index.html`:
1. In un Terminale lancia `python3 tools/salva_file.py`.
2. In un altro Terminale lancia `python3 -m http.server 8000`.
3. Apri `http://localhost:8000/tools/genera-html.html?salva=http://localhost:8799` e premi **Aggiorna index.html**.

## Cookie e Pixel di Meta

- **Oggi** il Pixel è spento: non si carica nulla, il banner non compare e il link "Preferenze cookie" è nascosto.
- **Per attivarlo**: scrivi l'ID del Pixel in `js/tracking.js` (`META_PIXEL_ID`). Da quel momento compare il banner con "Rifiuta" e "Accetta" dello stesso peso, e il Pixel parte solo dopo "Accetta".
- **Evento Lead**: su `grazie.html`, la pagina dopo l'invio del modulo, viene registrato l'evento "Lead". Nelle campagne Meta usa questo evento come obiettivo per sapere quanto costa ogni richiesta.
- **Privacy**: l'informativa descrive già il Pixel, attivo solo con il consenso. Falla comunque rivedere da un consulente.

## Icona e anteprima social

- `favicon.svg` e `apple-touch-icon.png` sono le icone del sito.
- `og-image.png` (1200×630) è l'immagine che compare quando il link viene condiviso su WhatsApp, Instagram o Facebook.
- ✏️ In `index.html` sostituisci `https://metodo-nutrizione.netlify.app/` con l'indirizzo definitivo, altrimenti l'anteprima non trova l'immagine.

## Pubblicazione su Netlify

Carica la cartella intera, oppure collegala da GitHub. `netlify.toml` è già pronto: nessun comando di build, cartella principale come sito, modelli e librerie tenuti in memoria dal browser per una settimana.

## Modulo

È identico alla landing attuale: invio con FormSubmit a metodonutrizioneagency@gmail.com e redirect a `/grazie.html` sul dominio in cui il sito è pubblicato. `privacy.html` e `grazie.html` sono già nella cartella.

## Prossimi step consigliati

1. Rifinire inquadratura e distanza di ogni stazione (`cam` e `look` in `LAYOUT`).
2. Far rifinire da un grafico 3D i modelli più importanti, partendo dall'hero, e sostituire i file in `models/`.
3. Testare su un telefono vero di fascia media e regolare le ombre.
