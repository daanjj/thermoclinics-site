/* TIJDELIJK: drie voorstellen voor de witte knop (btn-ghost), te bekijken met
   ?knop=1, ?knop=2 of ?knop=3 achter de url. Weghalen zodra er een gekozen is. */
(function(){
  const k = new URLSearchParams(location.search).get('knop');
  if(['1','2','3'].includes(k)) document.documentElement.classList.add('knop-' + k);
})();

/* ============================================================
   Taalafhankelijke teksten (i18n)
   De pagina kiest de set op basis van <html lang="..">.
   nl = standaard/fallback, en = Engels.
   ============================================================ */
const i18n = {
  nl: {
    noClinics: 'Er staan nu geen open clinics gepland. Mail <a href="mailto:info@thermoclinics.nl">info@thermoclinics.nl</a> om er een te organiseren voor jouw groep of vereniging.',
    calendarError: 'De agenda kan nu niet geladen worden. Mail <a href="mailto:info@thermoclinics.nl">info@thermoclinics.nl</a> voor de eerstvolgende data.',
    locale: 'nl-NL',
    seats: n => n + ' plek' + (n === 1 ? '' : 'ken') + ' vrij',
    full: 'Vol',
    signUp: 'Schrijf je in &rarr;',
    testimonialBy: 'Deelnemer ThermoClinic',
    prevQuote: 'Vorige quote',
    nextQuote: 'Volgende quote',
    nextClinic: 'Eerstvolgende open clinic:',
    formSending: 'Versturen…',
    formInvalid: 'Vul je naam en een geldig e-mailadres in.',
    formError: 'Versturen is niet gelukt. Probeer het nog eens, of mail naar <a href="mailto:info@thermoclinics.nl">info@thermoclinics.nl</a>.',
    formDone: { wachtlijst: 'Dank je! Je staat op de lijst en hoort het als eerste zodra er nieuwe data zijn. Je krijgt een bevestiging per mail.',
                groep: 'Dank je! We nemen binnen een paar werkdagen contact met je op om de clinic te plannen. Je krijgt een bevestiging per mail.' },
    mailSubject: { wachtlijst: 'Wachtlijst ThermoClinics', groep: 'Aanvraag groepsclinic' },
    closeMessage: 'Melding sluiten'
  },
  en: {
    noClinics: 'There are no open clinics scheduled right now. Email <a href="mailto:info@thermoclinics.nl">info@thermoclinics.nl</a> to arrange one for your group or club.',
    calendarError: 'The calendar can\'t be loaded right now. Email <a href="mailto:info@thermoclinics.nl">info@thermoclinics.nl</a> for the next available dates.',
    locale: 'en-GB',
    seats: n => n + ' spot' + (n === 1 ? '' : 's') + ' left',
    full: 'Full',
    signUp: 'Sign up &rarr;',
    testimonialBy: 'ThermoClinic participant',
    prevQuote: 'Previous quote',
    nextQuote: 'Next quote',
    nextClinic: 'Next open clinic:',
    formSending: 'Sending…',
    formInvalid: 'Please enter your name and a valid email address.',
    formError: 'Sending didn\'t work. Please try again, or email <a href="mailto:info@thermoclinics.nl">info@thermoclinics.nl</a>.',
    formDone: { wachtlijst: 'Thank you! You\'re on the list and will be the first to hear about new dates. A confirmation is on its way to your inbox.',
                groep: 'Thank you! We\'ll get in touch within a few working days to plan the clinic. A confirmation is on its way to your inbox.' },
    mailSubject: { wachtlijst: 'ThermoClinics waiting list', groep: 'Group clinic request' },
    closeMessage: 'Close message'
  },
  fr: {
    noClinics: 'Aucune clinic ouverte n\'est prévue pour le moment. Envoie un e-mail à <a href="mailto:info@thermoclinics.nl">info@thermoclinics.nl</a> pour en organiser une pour ton groupe ou ton club.',
    calendarError: 'L\'agenda ne peut pas être chargé pour le moment. Envoie un e-mail à <a href="mailto:info@thermoclinics.nl">info@thermoclinics.nl</a> pour connaître les prochaines dates.',
    locale: 'fr-FR',
    seats: n => n + ' place' + (n === 1 ? '' : 's') + ' libre' + (n === 1 ? '' : 's'),
    full: 'Complet',
    signUp: 'Je m\'inscris &rarr;',
    testimonialBy: 'Participant ThermoClinic',
    prevQuote: 'Citation précédente',
    nextQuote: 'Citation suivante',
    nextClinic: 'Prochaine clinic ouverte :',
    formSending: 'Envoi…',
    formInvalid: 'Indique ton nom et une adresse e-mail valide.',
    formError: 'L\'envoi n\'a pas fonctionné. Réessaie, ou envoie un e-mail à <a href="mailto:info@thermoclinics.nl">info@thermoclinics.nl</a>.',
    formDone: { wachtlijst: 'Merci ! Tu es sur la liste et nous te préviendrons en priorité des nouvelles dates. Tu vas recevoir une confirmation par e-mail.',
                groep: 'Merci ! Nous te contacterons d\'ici quelques jours ouvrables pour planifier la clinic. Tu vas recevoir une confirmation par e-mail.' },
    mailSubject: { wachtlijst: 'Liste d\'attente ThermoClinics', groep: 'Demande de clinic de groupe' },
    closeMessage: 'Fermer le message'
  }
};
const t = i18n[document.documentElement.lang] ?? i18n.nl;

/* ============================================================
   Geplande open clinics uit een gepubliceerd Google Sheet tabblad
   Werkwijze:
   1. In de Sheet staat een tabblad (bijv. "Website") dat met een
      ARRAYFORMULA alleen de open clinics met vrije plekken klaarzet,
      met vijf kolommen: A = datum (yyyy-mm-dd), B = tijdstip,
      C = locatie, D = aantal vrije plekken, E = formulier-keuzetekst
      (de exacte optietekst die het Apps Script in het formulier zet).
      Rij 1 is de kop.
   2. Bestand > Delen > Publiceren op het web > alleen dat tabblad,
      als TSV (tab-gescheiden, output=tsv). Plak de URL hieronder.
   3. FORM_URL: korte link naar het formulier (fallback, zonder voorselectie).
   4. FORM_PREFILL_BASE + FORM_ENTRY: voor een link die de clinic alvast
      selecteert. De keuzetekst (kolom E) moet teken-voor-teken gelijk zijn
      aan een optie in het formulier, anders negeert Google Forms hem.
   Niet bereikbaar of leeg: de fallback-tekst hieronder verschijnt.
   ============================================================ */
const CLINICS_TSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT4XnOhuKEIlaM5HtB3T5spvoTi1tJpi3o6yfNzUqkFkgn3Dkz4UZAQBvN9cB5nvP9BTJdlOQOj80OO/pub?gid=1311672863&single=true&output=tsv';
const FORM_URL = 'https://forms.gle/ppYkgLkQPBkrKdsA8';
const FORM_PREFILL_BASE = 'https://docs.google.com/forms/d/e/1FAIpQLSfuY652ieg5tA1C4OaZ0yH-ABqAXh7Yl4y_eEwNutwrAAcLRQ/viewform?usp=pp_url';
const FORM_ENTRY = 'entry.1849163621';
const MAX_EVENTS = 6;

async function loadClinics(){
  const box = document.getElementById('events');
  const fallback = document.getElementById('agenda-fallback');
  let clinics;
  try{
    const res = await fetch(CLINICS_TSV_URL);
    if(!res.ok) throw new Error(res.status);
    clinics = parseTSV(await res.text()).slice(1)           // kop overslaan
      .filter(r => r[0] && r[0].trim())                     // lege regels weg
      .slice(0, MAX_EVENTS)
      .map(toClinic);
  }catch(err){
    fallback.innerHTML = t.calendarError;
    return;
  }
  if(clinics.length === 0){
    fallback.innerHTML = t.noClinics;
    return;
  }
  box.innerHTML = clinics.map(c => {
    const seatLine = c.seats ? '<div class="eloc">' + c.seats + '</div>' : '';
    return '<div class="event">'
      + '<div class="edate">' + c.when + '</div>'
      + '<div class="etitle">' + (c.loc ? esc(c.loc) : 'ThermoClinic') + '</div>'
      + seatLine
      + '<div class="ebtn">' + signupLink(c, 'agenda', t.signUp) + '</div>'
      + '</div>';
  }).join('');

  // Dezelfde open clinics ook in de inschrijfkaart (#praktisch) en de
  // eerstvolgende in de hero, zodat de datums staan waar de knoppen heen wijzen.
  const open = clinics.filter(c => c.hasSeats);
  const list = document.getElementById('signup-dates');
  if(list && open.length){
    list.innerHTML = open.map(c => '<li>' + signupLink(c, 'praktisch',
      '<span class="sd-when">' + c.when + '</span>'
      + '<span class="sd-loc">' + esc(c.loc || 'ThermoClinic') + (c.seats ? ' &middot; ' + c.seats : '') + '</span>'
      + '<span class="sd-go" aria-hidden="true">&rarr;</span>') + '</li>').join('');
    list.hidden = false;
  }
  const next = document.getElementById('hero-next');
  if(next && open.length){
    const c = open[0];
    next.innerHTML = '<span class="hn-label">' + t.nextClinic + '</span> '
      + signupLink(c, 'hero_next', c.when + (c.loc ? ' &middot; ' + esc(c.loc) : '')
        + (c.seats ? ' &middot; ' + c.seats : '') + ' &rarr;');
    next.hidden = false;
  }
}

// Eén regel uit de Sheet omzetten naar een clinic-object.
function toClinic(r){
  const date  = (r[0]||'').trim();
  const time  = (r[1]||'').trim();
  const loc   = (r[2]||'').trim();
  const n     = parseInt(r[3], 10);
  const label = (r[4]||'').trim();   // exacte keuzetekst voor het formulier
  const hasSeats = !isNaN(n) && n > 0;
  const fmtDate = new Intl.DateTimeFormat(t.locale,{weekday:'short',day:'numeric',month:'long'});
  const when = fmtDate.format(new Date(date + 'T12:00:00')) + (time ? ' &middot; ' + esc(time) : '');
  const seats = isNaN(n) ? '' : (hasSeats ? t.seats(n) : t.full);
  // Prefill alleen bij een open clinic met vrije plekken; anders de gewone link.
  const link = (label && hasSeats)
    ? FORM_PREFILL_BASE + '&' + FORM_ENTRY + '=' + encodeURIComponent(label)
    : FORM_URL;
  return { date, loc, when, seats, hasSeats, link };
}

// Inschrijflink naar het formulier, met Umami-klikevent: telt hoe vaak iemand
// vanaf welke plek (button) voor welke clinic naar het formulier gaat.
function signupLink(c, button, inner){
  return '<a href="' + esc(c.link) + '" target="_blank" rel="noopener"'
    + ' data-umami-event="signup_click" data-umami-event-button="' + button + '"'
    + ' data-umami-event-clinic="' + esc(c.date + (c.loc ? ' ' + c.loc : '')).replace(/"/g, '&quot;') + '">'
    + inner + '</a>';
}
function esc(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML;}
loadClinics();

/* ============================================================
   Testimonials uit een gepubliceerd Google Sheet tabblad
   Werkwijze:
   1. Inzendingen komen via een Google Form binnen in een Sheet.
   2. Maak in die Sheet een tabblad "Goedgekeurd" met twee kolommen:
      A = quote (zonder aanhalingstekens), B = naamsvermelding
      (bijv. "Marieke, AV Pijnenburg"). Rij 1 is de kop.
   3. Kopieer goedgekeurde inzendingen handmatig naar dit tabblad.
   4. Bestand > Delen > Publiceren op het web > alleen dit tabblad,
      als TSV (tab-gescheiden, output=tsv). Plak de URL hieronder.
   Niet geconfigureerd of mislukt: de vaste quote hierboven blijft staan.
   ============================================================ */
const TESTIMONIALS_TSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQBlZX9fNIaMtfLhI6Q2UsZ_7vDz-MUmFXZ5qPGwusCiJ05c2P_dxaYcz9c4uH05bQ--52pFFYO2uuE/pub?gid=1519514211&single=true&output=tsv';  // bijv. https://docs.google.com/spreadsheets/d/e/2PACX-.../pub?gid=0&single=true&output=tsv

async function loadTestimonial(){
  if(!TESTIMONIALS_TSV_URL) return;
  try{
    const res = await fetch(TESTIMONIALS_TSV_URL);
    if(!res.ok) throw new Error(res.status);
    const rows = parseTSV(await res.text()).slice(1)
      .filter(r => r[0] && r[0].trim())
      .map(r => [r[0].replace(/\r\n?/g, '\n').trim(), (r[1] || t.testimonialBy).trim()]);
    if(rows.length === 0) return;

    // Schud de volgorde, zodat bezoekers niet altijd dezelfde reeks zien.
    for(let i = rows.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [rows[i], rows[j]] = [rows[j], rows[i]];
    }

    const block = document.getElementById('quote-block');
    const textEl = document.getElementById('quote-text');
    const citeEl = document.getElementById('quote-cite');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0, counter = null;

    function render(){
      // \n wordt expliciet een <br>; lege regels (\n\n) blijven zo zichtbaar.
      textEl.innerHTML = '“' + esc(rows[i][0]).replace(/\n/g, '<br>') + '”';
      citeEl.textContent = rows[i][1];
      // Lange quotes niet vetgedrukt tonen, dat leest minder prettig.
      textEl.classList.toggle('quote-long', rows[i][0].length > 180);
      if(counter) counter.textContent = (i + 1) + ' / ' + rows.length;
    }

    function go(dir){
      i = (i + dir + rows.length) % rows.length;
      if(reduce){ render(); return; }
      block.style.opacity = '0';                       // uitfaden
      setTimeout(() => { block.style.opacity = '1'; render(); }, 250);
    }

    // Navigatieknoppen alleen tonen bij meerdere quotes.
    if(rows.length > 1){
      const nav = document.createElement('div');
      nav.className = 'quote-nav';
      const prev = document.createElement('button');
      prev.type = 'button'; prev.className = 'quote-arrow';
      prev.setAttribute('aria-label', t.prevQuote); prev.innerHTML = '&larr;';
      const next = document.createElement('button');
      next.type = 'button'; next.className = 'quote-arrow';
      next.setAttribute('aria-label', t.nextQuote); next.innerHTML = '&rarr;';
      counter = document.createElement('span');
      counter.className = 'quote-counter';
      prev.addEventListener('click', () => go(-1));
      next.addEventListener('click', () => go(1));
      nav.append(prev, counter, next);
      block.insertAdjacentElement('afterend', nav);
    }

    render();                       // eerste quote tonen
  }catch(err){ /* vaste quote blijft staan */ }
}

function parseTSV(text){
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for(let i = 0; i < text.length; i++){
    const c = text[i];
    if(inQuotes){
      if(c === '"'){
        if(text[i+1] === '"'){ field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if(c === '"') inQuotes = true;
    else if(c === '\t'){ row.push(field); field = ''; }
    else if(c === '\n' || c === '\r'){
      if(c === '\r' && text[i+1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if(field || row.length){ row.push(field); rows.push(row); }
  return rows;
}
loadTestimonial();
initLangMenu();
keepHashTargetInView();

/* ============================================================
   Bij binnenkomst via een link met #sectie (bijv. /#praktisch, waar
   /inschrijven-thermo-clinic naartoe doorstuurt) springt de browser
   meteen naar die sectie. Daarna laden de agenda en de quote boven de
   sectie nog in, waardoor de pagina langer wordt en de sectie uit beeld
   schuift. Daarom houden we de sectie bovenaan zolang de pagina nog van
   hoogte verandert, tot de bezoeker zelf scrolt, tikt of een toets
   indrukt (of na 10 seconden).
   ============================================================ */
function keepHashTargetInView(){
  let id;
  try{ id = decodeURIComponent(location.hash.slice(1)); }catch(e){ return; }
  const target = id && document.getElementById(id);
  if(!target || !('ResizeObserver' in window)) return;

  const root = document.documentElement;
  const userEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  let active = true;

  function pin(){
    if(!active) return;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';           // direct, niet animeren
    target.scrollIntoView({ block: 'start' });
    root.style.scrollBehavior = prev;
  }
  function stop(){
    if(!active) return;
    active = false;
    observer.disconnect();
    userEvents.forEach((e) => window.removeEventListener(e, stop, true));
  }

  const observer = new ResizeObserver(pin);
  observer.observe(document.body);
  userEvents.forEach((e) => window.addEventListener(e, stop, { capture: true, passive: true }));
  window.addEventListener('hashchange', stop);
  setTimeout(stop, 10000);
}

function initLangMenu(){
  const toggle = document.querySelector('.lang-toggle');
  if(!toggle) return;
  const container = toggle.closest('.lang');
  const menu = container.querySelector('.lang-menu');
  toggle.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = container.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
  document.addEventListener('click', (event) => {
    if(!container.contains(event.target)){
      container.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', (event) => {
    if(event.key === 'Escape' && container.classList.contains('open')){
      container.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });
  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      container.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ============================================================
   Formulieren op de pagina: wachtlijst (#wachtlijst) en groepsaanvraag (#groep)
   Werkwijze:
   1. Het formulier wordt verstuurd naar een Google Apps Script-webapp
      (apps-script/WebForms.js, in het project van de centrale Sheet), die de inzending
      in de Sheet zet (tabbladen "Wachtlijst" en "Groepsaanvragen") en bij een
      groepsaanvraag een mail stuurt. Installeren: apps-script/README.md.
   2. Plak de webapp-URL (eindigt op /exec) hieronder bij FORMS_ENDPOINT.
      Zolang die leeg is, opent versturen een e-mail aan info@ met de
      ingevulde gegevens, zodat de formulieren nu al werken.
   Spam: een onzichtbaar lokveld ("website") en de tijd sinds het laden
   van de pagina gaan mee; het script negeert inzendingen met een ingevuld
   lokveld of die binnen 3 seconden verstuurd zijn.
   Umami: na een gelukte inzending het event waitlist_submit of group_submit.
   ============================================================ */
const FORMS_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyKJZjd3jZgPwnrS75Bfe28OUR-6BYPQqYhLw63CHf2MIIEcesxVm7o6qalgiYGpqvq/exec';
const PAGE_LOADED_AT = Date.now();

function initLeadForms(){
  document.querySelectorAll('form.leadform').forEach((form) => {
    const status = form.querySelector('.lf-status');
    const button = form.querySelector('button[type=submit]');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const kind = form.dataset.form;                 // 'wachtlijst' of 'groep'
      const data = new FormData(form);
      const name = (data.get('name') || '').trim();
      const email = (data.get('email') || '').trim();
      if(!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
        status.className = 'lf-status lf-error';
        status.textContent = t.formInvalid;
        return;
      }
      data.set('type', kind);
      data.set('lang', document.documentElement.lang || 'nl');
      data.set('t', String(Date.now() - PAGE_LOADED_AT));

      if(!FORMS_ENDPOINT){ mailFallback(kind, data); return; }

      button.disabled = true;
      status.className = 'lf-status';
      status.textContent = t.formSending;
      try{
        // URL-encoded body: een "simple request", dus geen CORS-preflight
        // nodig richting script.google.com.
        const res = await fetch(FORMS_ENDPOINT, { method: 'POST', body: new URLSearchParams(data) });
        const json = await res.json();
        if(!json.ok) throw new Error(json.error || 'error');
        form.classList.add('lf-done');
        showSuccess(form, status, button, t.formDone[kind]);
        track(kind === 'groep' ? 'group_submit' : 'waitlist_submit',
          kind === 'groep'
            ? { count: data.get('count') || '', location: data.get('location') || '' }
            : { location: data.get('location') || '' });
      }catch(err){
        button.disabled = false;
        status.className = 'lf-status lf-error';
        status.innerHTML = t.formError;
      }
    });
  });
}

// Bedankt-melding met een kruisje: sluiten maakt het formulier weer leeg en
// zichtbaar, zodat iemand eventueel nog een aanvraag kan doen.
function showSuccess(form, status, button, message){
  status.className = 'lf-status lf-success';
  status.textContent = '';
  const text = document.createElement('span');
  text.textContent = message;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'lf-close';
  close.setAttribute('aria-label', t.closeMessage);
  close.title = t.closeMessage;
  close.innerHTML = '&times;';
  close.addEventListener('click', () => {
    form.reset();
    form.classList.remove('lf-done');
    status.className = 'lf-status';
    status.textContent = '';
    button.disabled = false;
    const first = form.querySelector('input[name=name]');
    if(first) first.focus();
  });
  status.append(text, close);
}

// Zonder FORMS_ENDPOINT: open een e-mail met de ingevulde gegevens.
function mailFallback(kind, data){
  const lines = [['name', 'Naam'], ['email', 'E-mail'], ['location', 'Voorkeurslocatie'], ['club', 'Club'], ['count', 'Aantal']]
    .filter(([k]) => data.get(k))
    .map(([k, label]) => label + ': ' + data.get(k));
  location.href = 'mailto:info@thermoclinics.nl?subject=' + encodeURIComponent(t.mailSubject[kind])
    + '&body=' + encodeURIComponent(lines.join('\n'));
}

initLeadForms();

/* ============================================================
   Umami: sectie-zichtbaarheid + scroll-diepte
   Stuurt custom events naar Umami zodat in het dashboard te zien is
   hoe ver bezoekers de pagina doorlopen (per sectie, en bij 50%/100%
   scroll als extra vangnet). Eén event per sectie/mijlpaal per bezoek.
   Het Umami-script staat met "defer" in <head>, dit bestand niet, dus
   window.umami kan nog niet bestaan op het moment dat dit script
   draait — daarom altijd via track() met een beschikbaarheidscheck.
   ============================================================ */
function track(name, data){
  if(window.umami && typeof window.umami.track === 'function') window.umami.track(name, data);
}

function initSectionTracking(){
  const sections = document.querySelectorAll('main section[id]');
  if(!sections.length || !('IntersectionObserver' in window)) return;
  const seen = new Set();
  // Een sectie telt als gezien zodra 40% ervan in beeld is, óf (bij secties
  // die hoger zijn dan het scherm, vooral op telefoons) zodra ze de helft van
  // het scherm vullen. Alleen 40% zou lange secties op mobiel nooit tellen.
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if(!entry.isIntersecting || seen.has(entry.target.id)) return;
      const fillsHalfScreen = entry.intersectionRect.height >= window.innerHeight * 0.5;
      if(entry.intersectionRatio >= 0.4 || fillsHalfScreen){
        seen.add(entry.target.id);
        track('section_view', { section: entry.target.id });
      }
    });
  }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
  sections.forEach((s) => observer.observe(s));
}

function initScrollDepthTracking(){
  const milestones = [50, 75, 100];
  const fired = new Set();
  function check(){
    const doc = document.documentElement;
    const scrolled = (window.scrollY + window.innerHeight) / doc.scrollHeight * 100;
    milestones.forEach((m) => {
      if(scrolled >= m && !fired.has(m)){
        fired.add(m);
        track('scroll_depth', { percent: m });
      }
    });
    if(fired.size === milestones.length) window.removeEventListener('scroll', check);
  }
  window.addEventListener('scroll', check, { passive: true });
  check();
}

initSectionTracking();
initScrollDepthTracking();
