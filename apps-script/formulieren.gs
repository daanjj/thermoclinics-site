/**
 * ThermoClinics: ontvangt de wachtlijst- en groepsformulieren van de website
 * en zet ze in de centrale Google Sheet. Zie apps-script/LEES-MIJ.md voor het
 * installeren (eenmalig, ca. 10 minuten).
 *
 * Per formulier een eigen tabblad; het tabblad wordt vanzelf aangemaakt bij
 * de eerste inzending:
 *   - "Wachtlijst":       Tijdstip, Naam, E-mail, Voorkeurslocatie, Taal
 *   - "Groepsaanvragen":  Tijdstip, Naam, E-mail, Club of organisatie, Aantal deelnemers, Taal
 * Bij elke groepsaanvraag gaat er een mail naar NOTIFY_EMAIL (beantwoorden
 * gaat direct naar de aanvrager).
 */

// ID van de centrale Sheet: het lange stuk in de adresbalk tussen /d/ en /edit.
const SPREADSHEET_ID = 'PLAK_HIER_HET_ID_VAN_DE_SHEET';

// Wie een mail krijgt bij een groepsaanvraag. Leeg ('') = geen mail.
const NOTIFY_EMAIL = 'info@thermoclinics.nl';

const FORMS = {
  wachtlijst: {
    tab: 'Wachtlijst',
    headers: ['Tijdstip', 'Naam', 'E-mail', 'Voorkeurslocatie', 'Taal'],
  },
  groep: {
    tab: 'Groepsaanvragen',
    headers: ['Tijdstip', 'Naam', 'E-mail', 'Club of organisatie', 'Aantal deelnemers', 'Taal'],
  },
};

// Minimaal aantal milliseconden tussen het laden van de pagina en versturen.
// Sneller dan dit is vrijwel altijd een bot.
const MIN_FILL_MS = 3000;

function doPost(e) {
  const p = (e && e.parameter) || {};
  const form = FORMS[p.type];
  if (!form) return json({ ok: false, error: 'type' });

  // Spam: het verborgen veld "website" is ingevuld, of het formulier is te
  // snel verstuurd. Doe alsof het gelukt is, zodat een bot niets leert.
  if (p.website || !(Number(p.t) >= MIN_FILL_MS)) return json({ ok: true });

  const name = clean(p.name, 100);
  const email = clean(p.email, 200).toLowerCase();
  const club = clean(p.club, 150);
  const location = clean(p.location, 100);
  const count = clean(p.count, 6).replace(/[^0-9]/g, '');
  const lang = clean(p.lang, 5);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: 'invalid' });
  }

  // Dezelfde inzending (formulier + e-mail) binnen 10 minuten maar één keer opslaan.
  const cache = CacheService.getScriptCache();
  const key = p.type + ':' + email;
  if (cache.get(key)) return json({ ok: true });
  cache.put(key, '1', 600);

  const row = p.type === 'groep'
    ? [new Date(), name, email, club, count ? Number(count) : '', lang]
    : [new Date(), name, email, location, lang];

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(form.tab);
    if (!sheet) {
      sheet = ss.insertSheet(form.tab);
      sheet.appendRow(form.headers);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow(row.map(safeCell));
  } finally {
    lock.releaseLock();
  }

  if (p.type === 'groep' && NOTIFY_EMAIL) {
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      replyTo: email,
      subject: 'Groepsclinic aangevraagd: ' + (club || name),
      body: 'Nieuwe aanvraag via de website:\n\n'
        + 'Naam: ' + name + '\n'
        + 'E-mail: ' + email + '\n'
        + 'Club of organisatie: ' + (club || '-') + '\n'
        + 'Aantal deelnemers: ' + (count || '-') + '\n'
        + 'Taal van de pagina: ' + (lang || '-') + '\n\n'
        + 'Beantwoord deze mail om direct te reageren. '
        + 'Alle aanvragen staan in het tabblad "' + form.tab + '".',
    });
  }

  return json({ ok: true });
}

// Openen van de webapp-link in de browser: laat alleen zien dat hij werkt.
function doGet() {
  return ContentService.createTextOutput('ThermoClinics formulieren: actief.');
}

function clean(value, max) {
  return String(value || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
}

// Tekst die met = + - of @ begint, zou Sheets als formule kunnen lezen.
function safeCell(value) {
  return (typeof value === 'string' && /^[=+\-@]/.test(value)) ? "'" + value : value;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
