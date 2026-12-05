# Istruzioni per Claude · Metodo Nutrizione 3D

Leggi tutto prima di agire. Questo repository (`metodo-nutrizionev2`) contiene la versione 3D di prova. È una **prova separata con un link suo**: non deve mai sostituire il sito principale, che vive nel repository `metodo-nutrizione` (cartella `sito/`).

## Cos'è

Landing page 3D di **Metodo Nutrizione**, l'agenzia di marketing (P.IVA 17720281009, Via Portuense 447, Roma) che lavora solo con nutrizionisti e biologi nutrizionisti. Obiettivo della pagina: far richiedere un'**analisi gratuita del profilo** tramite il modulo.

- **Tipo di sito**: statico. Nessun comando di build e nessuna dipendenza npm.
- **3D**: three.js r160 incluso in `js/vendor/`. Gli 11 modelli `.glb` sono in `models/`.
- **Test fatti**: nel browser a 1440 e 375 px, 60 fps, nessun errore in console. Non è ancora stata provata su telefoni veri.
- **Versione provvisoria**: `netlify.toml` (header `X-Robots-Tag`) e `index.html` (meta `robots`) chiedono a Google di non indicizzarla. Entrambe le righe sono segnate "VERSIONE PROVVISORIA".

## Come è pubblicata

- Sito Netlify **separato** collegato a questo repository, comando di build vuoto. `netlify.toml` pubblica la cartella principale (`.`).
- Il sito principale è un altro sito Netlify, collegato al repository `metodo-nutrizione`.
- ⚠️ Non usare "New version" sui siti esistenti e non cambiare le impostazioni del sito principale.
- Al primo invio del modulo FormSubmit manda un'email di attivazione a metodonutrizioneagency@gmail.com: va cliccata, altrimenti le richieste non arrivano. Dopo l'invio deve comparire `grazie.html`.

## Cosa NON toccare

- **Il modulo**: `action`, nomi dei campi, campi nascosti, validazione in `js/form.js`, email metodonutrizioneagency@gmail.com. Il redirect a `/grazie.html` si calcola da solo sul dominio.
- **I testi**: si cambiano solo su richiesta dell'utente, in `js/content.js`. Si parla sempre come azienda ("noi"), mai a nome di una singola persona. Niente promesse di risultati clinici o di peso. Niente testimonianze, numeri o recensioni inventati.
- **Le righe "VERSIONE PROVVISORIA"**: restano finché l'utente non dice di andare online davvero.

## Quando l'utente vorrà andare online davvero

1. Togli le due righe "VERSIONE PROVVISORIA" da `netlify.toml` e da `index.html`.
2. In `index.html` sostituisci `https://metodo-nutrizione.netlify.app/` (in `og:url` e `og:image`) con l'indirizzo definitivo.
3. Se l'utente ti dà l'ID del Pixel di Meta, scrivilo in `js/tracking.js` (`META_PIXEL_ID`). Il banner dei cookie compare da solo e l'evento "Lead" scatta su `grazie.html`.
4. Facoltativo: collega un dominio personalizzato da Netlify. Il modulo funziona senza modifiche.

## Struttura

| Cosa | Dove |
| --- | --- |
| Tutti i testi | `js/content.js` |
| Testi del modulo | `index.html`, blocco `form-card` |
| HTML delle sezioni (copia per Google) | `index.html` tra `<!--HUD-->` e `<!--/HUD-->`, generato da `tools/genera-html.html` |
| Modelli 3D e posizioni della camera | `models/*.glb`, `js/models.js` |
| Disegno dei modelli (per rigenerarli) | `js/model-library.js` + `tools/esporta-modelli.html` |
| Scena, luci, bloom | `js/scene.js`, `js/effects.js` |
| Camera e inquadratura su telefono | `js/camera.js` |
| Cookie e Pixel | `js/tracking.js` |
| Stile | `css/style.css` |

Gli strumenti in `tools/` funzionano solo in locale, con `python3 tools/salva_file.py` e `python3 -m http.server 8000`, e non servono per la pubblicazione. Dettagli in `LEGGIMI.md`.

## Cose ancora aperte (da ricordare all'utente)

- [ ] Prova su telefoni veri (iPhone con iOS 16.4 o successivo e Android di fascia media).
- [ ] Video di presentazione: oggi è un segnaposto.
- [ ] `privacy.html`: va rivista da un consulente.
- [ ] ID del Pixel di Meta, quando partono le campagne.
