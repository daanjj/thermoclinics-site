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

Doe dit met het Google-account dat de centrale Sheet beheert.

1. Ga naar **script.google.com** en klik op **Nieuw project**. Geef het de naam
   `ThermoClinics formulieren` (linksboven op "Naamloos project" klikken).
2. Verwijder alle tekst in `Code.gs` en plak de volledige inhoud van `formulieren.gs`.
3. Open de centrale Sheet in een ander tabblad en kopieer uit de adresbalk het lange stuk
   tussen `/d/` en `/edit`. Plak dat in het script bij `SPREADSHEET_ID`, tussen de
   aanhalingstekens. Klik op het opslaan-icoon.
4. Klik rechtsboven op **Implementeren → Nieuwe implementatie**. Kies bij "Type" (tandwiel)
   **Web-app** en vul in:
   - Uitvoeren als: **Ik**
   - Wie heeft toegang: **Iedereen**
5. Klik op **Implementeren** en daarna op **Toegang verlenen**. Kies je account. Google laat
   een waarschuwing zien ("Google heeft deze app niet geverifieerd"); dat is normaal bij een
   eigen script. Klik op **Geavanceerd → Ga naar ThermoClinics formulieren** en daarna op
   **Toestaan**. Het script vraagt toegang tot je spreadsheets (om rijen toe te voegen) en
   tot het versturen van mail (voor de melding bij een groepsaanvraag).
6. Kopieer de **URL van de web-app** (eindigt op `/exec`). Open hem in je browser: je ziet
   "ThermoClinics formulieren: actief."
7. Zet die URL in `shared/app.js` bij `FORMS_ENDPOINT` (of stuur hem naar je ontwikkelaar).

## Later iets aanpassen in het script

Pas de code aan, sla op, en kies **Implementeren → Implementaties beheren → potloodje →
Versie: Nieuwe versie → Implementeren**. De URL blijft hetzelfde, op de website hoeft dan
niets te veranderen.

## Spam

Het script negeert inzendingen waarin een voor mensen onzichtbaar veld is ingevuld, of die
binnen 3 seconden na het laden van de pagina zijn verstuurd: dat doen alleen bots. Dezelfde
inzending binnen 10 minuten wordt maar één keer opgeslagen. Komt er toch spam door, dan kan
er een onzichtbare controle van Cloudflare (Turnstile) bij.
