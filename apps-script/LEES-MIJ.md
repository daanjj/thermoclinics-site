# Formulieren op de website koppelen aan de centrale Google Sheet

De website heeft twee eigen formulieren:

- **Wachtlijst** (onder de agenda): naam, e-mail en optioneel een voorkeurslocatie, voor wie
  geen geschikte datum ziet.
- **Groepsaanvraag** (onder "Voor wie"): naam, e-mail en optioneel club en aantal deelnemers.

`WebForms.js` in deze map ontvangt die inzendingen en zet ze in de centrale Sheet, in de
tabbladen **Wachtlijst** en **Groepsaanvragen**. Bij elke groepsaanvraag krijgt
info@thermoclinics.nl een mail (verstuurd vanaf de info@-alias); op "Beantwoorden" klikken
mailt direct de aanvrager. Elke inzending komt ook in het logdocument van het project.

Zolang het script niet gekoppeld is, opent versturen een e-mail aan info@thermoclinics.nl
met de ingevulde gegevens. De formulieren werken dus nu al, alleen nog niet automatisch.

## Waar het script hoort

`WebForms.js` is geschreven voor het Apps Script-project van de centrale Sheet, dat in de
repository **ThermoClinicEventsAdmin** staat en met `clasp push` naar Google gaat. Het gebruikt
daaruit `EMAIL_SENDER_ALIAS`, `FALLBACK_EMAIL_SENDER_NAME`, `logMessage` en `flushLogs`.
Alle andere namen beginnen met `WEBFORMS`/`webforms`; het project had nog geen `doPost` of
`doGet`, dus er botst niets. Er zijn geen nieuwe Google-machtigingen nodig.

Plak het script **niet** alleen in de online editor: de volgende `clasp push` vanuit de
repository haalt het dan weer weg.

## Eenmalig installeren

1. Kopieer `WebForms.js` naar de hoofdmap van de ThermoClinicEventsAdmin-repository,
   commit het en doe `clasp push` (zoals bij elke wijziging).
2. Open de centrale Sheet → **Extensies → Apps Script**, met een account dat de Sheet mag
   bewerken (bijvoorbeeld daan@hittebewustsporten.nl of joost@thermoclinics.nl). De web-app
   draait daarna als dat account:
   - De rijen in de Sheet worden door dat account toegevoegd.
   - De melding bij een groepsaanvraag gaat vanaf info@thermoclinics.nl als dat account die
     alias heeft (zoals joost@), anders vanaf het eigen adres. Werken doet het in beide gevallen.
   - Wordt dat account ooit opgeheven, maak de implementatie dan opnieuw aan met een ander account.
3. Klik rechtsboven op **Implementeren → Nieuwe implementatie**. Kies bij "Type" (tandwiel)
   **Web-app** en vul in:
   - Beschrijving: `Website-formulieren`
   - Uitvoeren als: **Ik**
   - Wie heeft toegang: **Iedereen**
   Staat "Iedereen" er niet bij, dan heeft de Workspace-beheerder web-apps beperkt tot het
   eigen domein. Websitebezoekers zijn niet ingelogd, dus dan moet dat in de Google
   Workspace-beheerconsole worden toegestaan.
4. Klik op **Implementeren**. Vraagt Google om toegang, klik dan op **Toegang verlenen** en
   kies het account. Bij "Google heeft deze app niet geverifieerd": **Geavanceerd → Ga naar
   (naam van het project) → Toestaan**. Dat is normaal bij een eigen script.
5. Kopieer de **URL van de web-app** (eindigt op `/exec`). Open hem in je browser: je ziet
   "ThermoClinics formulieren: actief."
6. Zet die URL in `shared/app.js` van de website bij `FORMS_ENDPOINT` (of stuur hem naar je
   ontwikkelaar).

De tabbladen hoef je niet zelf te maken: het script maakt ze bij de eerste inzending aan,
met de juiste kolomkoppen. Maak je ze liever zelf, gebruik dan precies de namen
**Wachtlijst** en **Groepsaanvragen**.

## Later iets aanpassen in WebForms.js

Een web-app draait op een vaste versie. Na `clasp push` kies je daarom in de editor
**Implementeren → Implementaties beheren → potloodje → Versie: Nieuwe versie →
Implementeren**. De URL blijft hetzelfde; op de website hoeft niets te veranderen.
Wijzigingen in de rest van het project (triggers, menu) hebben hier geen last van en
andersom.

## Privacy

De tabbladen Wachtlijst en Groepsaanvragen bevatten namen en e-mailadressen. Publiceer ze
nooit. Controleer onder Bestand → Delen → Publiceren op het web → "Gepubliceerde inhoud en
instellingen" dat alleen de tabbladen voor de website zijn aangevinkt (de agenda,
"Google Form stats" en eventueel "Goedgekeurd" voor de testimonials), niet
"Volledig document".

## Spam

Het script negeert inzendingen waarin een voor mensen onzichtbaar veld is ingevuld, of die
binnen 3 seconden na het laden van de pagina zijn verstuurd: dat doen alleen bots. Dezelfde
inzending binnen 10 minuten wordt maar één keer opgeslagen. Komt er toch spam door, dan kan
er een onzichtbare controle van Cloudflare (Turnstile) bij.
