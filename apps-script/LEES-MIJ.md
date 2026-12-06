# Formulieren op de website koppelen aan de Google Sheet

De website heeft twee eigen formulieren:

- **Wachtlijst** (onder de agenda): naam, e-mail en optioneel een voorkeurslocatie, voor wie
  geen geschikte datum ziet.
- **Groepsaanvraag** (onder "Voor wie"): naam, e-mail en optioneel club en aantal deelnemers.

Het script `formulieren.gs` in deze map ontvangt die inzendingen en zet ze in de centrale
Sheet, in de tabbladen **Wachtlijst** en **Groepsaanvragen** (die maakt het script zelf aan).
Bij elke groepsaanvraag krijgt info@thermoclinics.nl een mail; op "Beantwoorden" klikken
mailt direct de aanvrager.

Zolang het script niet gekoppeld is, opent versturen een e-mail aan info@thermoclinics.nl
met de ingevulde gegevens. De formulieren werken dus nu al, alleen nog niet automatisch.

## Eenmalig installeren (ca. 10 minuten)

Doe dit met het Google-account dat de centrale Sheet beheert. Het script komt in het
script-project van de centrale Sheet zelf, naast eventuele scripts die daar al staan.

1. Open de centrale Sheet en kies **Extensies → Apps Script**.
2. **Controleer eerst** of er in een van de bestaande bestanden al een functie `doPost` of
   `doGet` staat (zoeken met Ctrl+F of Cmd+F, per bestand). Staat die er al, stop dan en
   overleg met je ontwikkelaar: twee keer dezelfde functie werkt niet. Alle andere namen in
   dit script beginnen met `WEBFORMS` of `webforms` en botsen dus niet met bestaande code.
3. Klik links naast "Bestanden" op **+ → Script**, noem het bestand `formulieren` en plak de
   volledige inhoud van `formulieren.gs`. Verander niets aan de bestaande bestanden.
4. Kopieer uit de adresbalk van de Sheet het lange stuk tussen `/d/` en `/edit` en plak dat
   bij `WEBFORMS_SPREADSHEET_ID`, tussen de aanhalingstekens. Klik op het opslaan-icoon.
5. Klik rechtsboven op **Implementeren → Nieuwe implementatie**. Kies bij "Type" (tandwiel)
   **Web-app** en vul in:
   - Uitvoeren als: **Ik**
   - Wie heeft toegang: **Iedereen**
6. Klik op **Implementeren** en daarna op **Toegang verlenen**. Kies je account. Google laat
   een waarschuwing zien ("Google heeft deze app niet geverifieerd"); dat is normaal bij een
   eigen script. Klik op **Geavanceerd → Ga naar (naam van het project)** en daarna op
   **Toestaan**. Het script vraagt toegang tot je spreadsheets (om rijen toe te voegen) en
   tot het versturen van mail (voor de melding bij een groepsaanvraag).
7. Kopieer de **URL van de web-app** (eindigt op `/exec`). Open hem in je browser: je ziet
   "ThermoClinics formulieren: actief."
8. Zet die URL in `shared/app.js` bij `FORMS_ENDPOINT` (of stuur hem naar je ontwikkelaar).

De tabbladen **Wachtlijst** en **Groepsaanvragen** hoef je niet zelf te maken: het script
maakt ze bij de eerste inzending aan, met de juiste kolomkoppen. Maak je ze liever zelf,
gebruik dan precies deze namen; het script voegt dan alleen rijen toe.

**Let op bij "Publiceren op het web":** deze twee tabbladen bevatten namen en
e-mailadressen. Publiceer ze nooit. Controleer onder Bestand → Delen → Publiceren op het web
→ "Gepubliceerde inhoud en instellingen" dat alleen de tabbladen voor de website zijn
aangevinkt (de agenda, "Google Form stats" en eventueel "Goedgekeurd" voor de
testimonials), niet "Volledig document".

Bestaande triggers en scripts (bijvoorbeeld het script dat de keuzes in het
inschrijfformulier bijwerkt) blijven gewoon werken.

## Later iets aanpassen in het script

Pas de code aan, sla op, en kies **Implementeren → Implementaties beheren → potloodje →
Versie: Nieuwe versie → Implementeren**. De URL blijft hetzelfde, op de website hoeft dan
niets te veranderen.

## Spam

Het script negeert inzendingen waarin een voor mensen onzichtbaar veld is ingevuld, of die
binnen 3 seconden na het laden van de pagina zijn verstuurd: dat doen alleen bots. Dezelfde
inzending binnen 10 minuten wordt maar één keer opgeslagen. Komt er toch spam door, dan kan
er een onzichtbare controle van Cloudflare (Turnstile) bij.
