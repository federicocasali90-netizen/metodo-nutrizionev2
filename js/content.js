/* ==========================================================================
   ✏️  TESTI DELLA LANDING  —  QUI SI MODIFICANO TUTTI I TESTI
   --------------------------------------------------------------------------
   Ogni blocco di "sections" è una sezione della pagina, nell'ordine in cui
   compare. La camera 3D si ferma su una "stazione" per ogni sezione: il nome
   della stazione è in `station` (le forme 3D sono in js/models.js).

   - title + accent: il titolo; `accent` è la parte in corsivo colorato.
   - side: da che lato sta il testo su desktop ("left" o "right"); la scena 3D
     si sposta dal lato opposto.
   - wide: true per i pannelli larghi (molte card o il modulo).
   - dot: il nome breve mostrato nell'indicatore di avanzamento a destra.

   I testi del MODULO DI CONTATTO (etichette dei campi) sono in index.html,
   insieme al modulo, per non toccarne il funzionamento.
   ========================================================================== */

export default {
  brand: { line1: 'METODO', line2: 'NUTRIZIONE', full: 'Metodo Nutrizione' },

  nav: [
    { href: '#servizi', label: 'Cosa facciamo', short: 'Servizi' },
    { href: '#percorso', label: 'Come funziona', short: 'Metodo' },
    { href: '#analisi-gratuita', label: "L'analisi gratuita", short: 'Analisi' },
    { href: '#faq', label: 'Domande', short: 'FAQ' }
  ],
  navCta: { label: 'Analisi gratuita', href: '#analisi' },
  stickyCta: { label: "Richiedi l'analisi gratuita", href: '#analisi' },

  sections: [
    /* ---------- 1 · HERO ---------- */
    {
      id: 'inizio', type: 'hero', station: 'hero', side: 'left', dot: 'Inizio',
      title: "Un'agenda che non dipende solo dal", accent: 'passaparola.',
      sub: 'Profilo, contenuti, campagne Meta e percorso di contatto, collegati in un unico sistema e costruiti nel rispetto della comunicazione sanitaria. Chi ti scopre online capisce chi sei, cosa proponi e come prenotare.',
      ctaPrimary: { label: "Richiedi l'analisi gratuita del profilo", href: '#analisi' },
      ctaSecondary: { label: 'Cosa ricevi', href: '#analisi-gratuita' },
      micro: ['Gratuita', 'Senza impegno', 'Nessun pagamento richiesto'],
      trust: [
        { icon: 'check', title: 'Gratuita', text: 'Nessun pagamento richiesto' },
        { icon: 'lock', title: 'Senza impegno', text: 'Decidi tu se proseguire' },
        { icon: 'clock', title: 'Risposta in 48 ore', text: 'Lavorative, su WhatsApp' },
        { icon: 'leaf', title: 'Solo nutrizionisti', text: 'Un unico settore' }
      ],
      marquee: ['Posizionamento', 'Profilo social', 'Contenuti', 'Campagne Meta', 'Landing', 'Richieste']
    },

    /* ---------- 2 · VIDEO ---------- */
    {
      id: 'video', type: 'video', station: 'video', side: 'right', dot: 'Video',
      kicker: 'In 90 secondi',
      title: 'Chi siamo e come lavoriamo,', accent: 'prima di ogni richiesta.',
      text: 'Guarda come lavoriamo e cosa succede dopo il primo contatto, così sai esattamente con chi stai parlando.',
      placeholder: { title: 'Video di presentazione', meta: '60–90 secondi · da inserire', badge: 'Segnaposto · da completare' }
    },

    /* ---------- 3 · PROBLEMI ---------- */
    {
      id: 'problemi', type: 'problems', station: 'problems', side: 'left', dot: 'Il punto di partenza',
      kicker: 'Il punto di partenza',
      title: "La competenza c'è.", accent: 'Le richieste non sempre.',
      lead: 'Chi cerca un nutrizionista online decide in pochi secondi, in base a quanto capisce di te dal profilo. Se ti riconosci in una di queste situazioni, il punto da sistemare è la comunicazione, non il tuo lavoro.',
      link: { label: 'Scopri da dove partire →', href: '#analisi' },
      items: [
        { title: "L'agenda dipende dal passaparola.", text: 'Alcuni mesi è piena, altri no, e non è chiaro cosa faccia la differenza.' },
        { title: 'Pubblichi con costanza, ma le richieste non arrivano.', text: 'I contenuti raccolgono like, spesso da colleghi, ma raramente un messaggio per prenotare.' },
        { title: 'Le visite restano singole.', text: 'Chi arriva fa una prima visita e poi non prosegue con un percorso, e ogni mese si riparte da zero.' }
      ]
    },

    /* ---------- 4 · COSA FACCIAMO ---------- */
    {
      id: 'servizi', type: 'cards', numbered: true, station: 'services', side: 'left', wide: true, dot: 'Cosa facciamo',
      kicker: 'Cosa facciamo',
      title: 'Sei attività,', accent: 'un unico obiettivo.',
      text: 'Ogni attività lavora per la stessa cosa: far arrivare richieste in linea con il tuo lavoro e aiutare chi ti contatta a capire perché un percorso ha senso.',
      items: [
        { title: 'Posizionamento e offerta', text: 'Chiariamo a chi ti rivolgi e come presentare i tuoi percorsi, perché siano semplici da capire e da proporre.', tag: 'Target · Percorsi · Personal brand' },
        { title: 'Profilo social professionale', text: 'Bio, highlight, copertine e griglia: in pochi secondi si capisce chi sei, cosa offri e come prenotare.', tag: 'Instagram · Facebook · Identità visiva' },
        { title: 'Contenuti pronti da pubblicare', text: 'Piano editoriale, script dei reel, copertine ed editing. Tu porti la competenza davanti alla camera, noi la struttura.', tag: 'Piano editoriale · Script · Editing' },
        { title: 'Campagne Meta', text: "Annunci su Instagram e Facebook per la tua zona o per l'online, con un budget definito e il costo per richiesta sempre monitorato.", tag: 'Meta Ads · Richieste · Monitoraggio' },
        { title: 'Landing e percorso di contatto', text: 'Pagina, modulo e messaggi di risposta: meno passaggi tra il primo interesse e la prenotazione.', tag: 'Landing page · Modulo · Prenotazioni' },
        { title: 'Organizzazione delle richieste', text: 'Procedure e strumenti semplici per rispondere a tutti in tempi brevi, senza perdere contatti.', tag: 'Processi · Strumenti · Automazioni' }
      ],
      cta: { label: "Richiedi l'analisi gratuita", href: '#analisi' },
      note: 'Nessun contenuto promette risultati clinici o di peso: comunichiamo il tuo metodo, non numeri sulla bilancia.'
    },

    /* ---------- 5 · COME FUNZIONA ---------- */
    {
      id: 'percorso', type: 'steps', station: 'process', side: 'right', dot: 'Come funziona',
      kicker: 'Come funziona',
      title: 'Tre passaggi,', accent: 'e decidi tu quando fermarti.',
      text: "Si parte sempre dall'analisi gratuita. Il resto arriva solo se ha senso per te.",
      items: [
        { title: 'Analisi gratuita', text: 'Studiamo il tuo profilo e il percorso con cui oggi arrivano le richieste. Ti indichiamo i 3 interventi prioritari.', chip: 'Gratuita · Senza impegno' },
        { title: 'Proposta su misura', text: 'Se vuoi proseguire, ricevi una proposta scritta con attività, costi e tempi. Nessun pacchetto standard.', chip: 'Proposta scritta' },
        { title: 'Realizzazione e verifica', text: 'Realizziamo contenuti, campagne e pagine. Ogni mese guardiamo insieme richieste e costi e correggiamo ciò che non funziona.', chip: 'Verifica mensile' }
      ]
    },

    /* ---------- 6 · L'ANALISI GRATUITA ---------- */
    {
      id: 'analisi-gratuita', type: 'offer', station: 'offer', side: 'left', dot: "L'analisi gratuita",
      kicker: "L'analisi gratuita",
      title: 'Cosa ricevi,', accent: 'prima di decidere qualsiasi cosa.',
      lead: 'Analizziamo il tuo profilo e ti presentiamo i risultati in una videochiamata di 20 minuti, o per iscritto se preferisci. Se non siamo la soluzione giusta per te, te lo diciamo.',
      listKicker: 'Cosa ricevi',
      items: [
        { title: 'Revisione del profilo', text: 'Cosa vede un potenziale paziente nei primi secondi e cosa gli manca per contattarti.' },
        { title: 'Il percorso di contatto', text: 'Come una persona passa da follower a richiesta di appuntamento, e in quale punto si perde.' },
        { title: '3 interventi prioritari', text: 'Le prime azioni concrete in ordine di impatto, applicabili anche senza di noi.' }
      ],
      cta: { label: "Richiedi l'analisi gratuita", href: '#analisi' }
    },

    /* ---------- 7 · PER CHI È ---------- */
    {
      id: 'per-chi', type: 'cards', station: 'audience', side: 'right', dot: 'Per chi è',
      kicker: 'Per chi è',
      title: 'Per chi lavora in studio,', accent: 'online o in entrambi.',
      text: 'Per nutrizionisti e biologi nutrizionisti che vogliono richieste più regolari senza diventare esperti di marketing.',
      items: [
        { icon: 'studio', title: 'In studio', text: 'Farti trovare da chi vive nella tua zona e trasformare chi ti segue in visite prenotate.', tag: 'Pazienti del tuo territorio' },
        { icon: 'online', title: 'Online', text: "Un'offerta chiara e un percorso digitale che raggiunge persone in tutta Italia.", tag: 'Oltre i confini dello studio' },
        { icon: 'both', title: 'In entrambi', text: 'Studio e consulenze online collegati da un unico sistema, senza disperdere tempo ed energie.', tag: 'Una sola direzione' }
      ]
    },

    /* ---------- 8 · TESTIMONIANZA ---------- */
    {
      id: 'testimonianze', type: 'quote', station: 'quote', side: 'left', dot: 'Testimonianza',
      kicker: 'Chi lavora con noi',
      title: 'Le parole di una collega,', accent: 'non le nostre.',
      quote: 'Pubblicavo con costanza, ma il mio profilo non raccontava davvero di cosa mi occupo. Con Metodo Nutrizione abbiamo messo ordine: a chi mi rivolgo, come presento i miei percorsi e cosa succede quando una persona mi scrive. Ho apprezzato soprattutto il rispetto per il mio modo di comunicare: nessuna promessa facile, solo chiarezza.',
      initials: 'GG', author: 'Dott.ssa Giulia Giari', role: 'Nutrizionista · Roma',
      handle: { label: '@giuliagiari_nutrizione', href: 'https://www.instagram.com/giuliagiari_nutrizione/' }
    },

    /* ---------- 9 · CHI C'È DIETRO ---------- */
    {
      id: 'chi-siamo', type: 'about', station: 'about', side: 'right', dot: "Chi c'è dietro",
      kicker: "Chi c'è dietro",
      title: 'Esperienza di marketing reale,', accent: 'dedicata a un solo settore.',
      paragraphs: [
        'Metodo Nutrizione è un\'agenzia di marketing che lavora solo con nutrizionisti e biologi nutrizionisti. Veniamo da anni di lavoro su branding, posizionamento, social media e campagne Meta per ecommerce, attività locali e liberi professionisti.',
        'Il marketing lo conosciamo anche dal lato di chi investe e deve far tornare i conti, non solo da quello di chi lo vende.',
        'Per questo abbiamo scelto un solo settore. Conoscere i dubbi dei tuoi pazienti e i limiti della comunicazione sanitaria significa non partire da zero con te.'
      ],
      skills: ['Branding e posizionamento', 'Social media', 'Campagne Meta', 'Landing e percorsi di contatto'],
      principle: 'Tu ti occupi delle persone. Noi del sistema che te le fa incontrare.',
      caption: 'Un settore. Uno sguardo dedicato.'
    },

    /* ---------- 10 · FAQ ---------- */
    {
      id: 'faq', type: 'faq', station: 'faq', side: 'left', dot: 'Domande',
      kicker: 'Prima di iniziare',
      title: 'Le domande che ci fanno', accent: 'più spesso.',
      textBefore: 'Per tutto il resto scrivici a', email: 'metodonutrizioneagency@gmail.com',
      items: [
        { q: "L'analisi è davvero gratuita?", a: 'Sì. Non ti chiediamo pagamenti né impegni. Ricevi i 3 interventi prioritari per il tuo profilo e puoi applicarli anche da solo. Se vuoi proseguire con noi ti mandiamo una proposta, altrimenti finisce lì.' },
        { q: 'Cosa fate con i miei dati?', a: "Li usiamo solo per preparare l'analisi e ricontattarti. Non li cediamo a terzi e non ti iscriviamo a newsletter. Nel modulo non inserire dati dei tuoi pazienti." },
        { q: 'Quanto costa lavorare con voi?', a: "Dipende dalle attività che servono davvero al tuo studio. Dopo l'analisi ricevi una proposta scritta con attività, costi e tempi, senza sorprese." },
        { q: 'Vi occupate solo dei social?', a: 'No. I social sono una parte del lavoro: li colleghiamo a posizionamento, offerta, campagne Meta, landing e gestione delle richieste, in base alle priorità del tuo studio. Le campagne arrivano dopo aver sistemato profilo e percorso di contatto, così il budget non si disperde.' },
        { q: 'Devo già avere molti pazienti o follower?', a: "No. Lavoriamo sia con chi sta avviando l'attività sia con chi vuole crescere. L'analisi serve proprio a capire da dove partire nella tua situazione." },
        { q: 'Posso lavorare con voi se ricevo solo in studio?', a: 'Sì. In quel caso contenuti e campagne si concentrano sulla tua zona, per raggiungere persone che possono venire in studio.' },
        { q: 'Devo comparire nei video?', a: 'È consigliato: per un professionista sanitario metterci la faccia aiuta molto la fiducia. Ti prepariamo gli script e ti guidiamo, così registrare diventa semplice e veloce.' }
      ]
    },

    /* ---------- 11 · CONTATTO + MODULO ---------- */
    {
      id: 'analisi', type: 'contact', station: 'contact', side: 'right', wide: true, dot: 'Il prossimo passo',
      kicker: 'Il prossimo passo',
      title: "Inizia dall'analisi.", accent: 'È gratuita.',
      lead: "Lasciaci i tuoi contatti e il profilo Instagram: ci servono solo per preparare l'analisi e scriverti.",
      afterTitle: 'Cosa succede dopo che invii il modulo',
      after: [
        { title: 'Riceviamo la tua richiesta', text: 'Solo i dati che inserisci, nessun pagamento.' },
        { title: 'Ti scriviamo su WhatsApp entro 48 ore lavorative', text: "Per fissare la videochiamata o concordare l'invio per iscritto." },
        { title: "Ricevi l'analisi e decidi tu", text: 'Profilo, percorso di contatto e 3 interventi prioritari. Nessun obbligo di proseguire.' }
      ],
      directText: 'Preferisci scriverci direttamente?',
      email: 'metodonutrizioneagency@gmail.com'
    }
  ],

  footer: {
    tag: "Un'agenda che non dipende solo dal", tagAccent: 'passaparola.',
    back: "Torna all'inizio ↑",
    legal: 'Metodo Nutrizione · P.IVA 17720281009',
    claim: 'Marketing per nutrizionisti e biologi nutrizionisti.',
    links: [
      { label: 'Privacy', href: 'privacy.html' },
      { label: 'Contatti ↗', href: 'mailto:metodonutrizioneagency@gmail.com' }
    ]
  }
};
