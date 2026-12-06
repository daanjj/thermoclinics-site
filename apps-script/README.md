# Connecting the website forms to the central Google Sheet

The website has two forms of its own:

- **Waiting list** (below the agenda): name, email and an optional phone number and preferred location, for
  visitors who don't see a date that suits them.
- **Group request** (below "Voor wie"): name, email and optionally phone number, club, number of
  participants and preferred location. Newer columns (Voorkeurslocatie, then Telefoonnr) sit at
  the end of the tabs; in a tab made before such a column existed, the script adds its
  header itself.

`WebForms.js` in this folder receives these submissions and adds them to the central Sheet,
in the tabs **Wachtlijst** and **Groepsaanvragen**. For each group request,
info@thermoclinics.nl gets an email (sent from the info@ alias when available); replying to
it goes straight to the requester. Everyone who submits either form gets a short
confirmation email in the language of the page (Dutch, English or French), from the same
address; replies to it land in the info@ inbox. Every submission is also written to the project's log
document.

Until the script is connected, submitting a form opens an email to info@thermoclinics.nl
with the details filled in. So the forms already work, just not automatically yet.

## Where the script belongs

`WebForms.js` is written for the Apps Script project of the central Sheet, which lives in the
**ThermoClinicEventsAdmin** repository and is deployed with `clasp push`. It uses
`EMAIL_SENDER_ALIAS`, `FALLBACK_EMAIL_SENDER_NAME`, `logMessage` and `flushLogs` from that
project. All other names start with `WEBFORMS`/`webforms`, and the project had no `doPost` or
`doGet` yet, so nothing clashes. No new Google permissions are needed.

Do **not** paste the script into the online editor only: the next `clasp push` from the
repository would remove it again.

## One-time setup

1. Copy `WebForms.js` to the root of the ThermoClinicEventsAdmin repository, commit it and
   run `clasp push` (as with any change).
2. Open the central Sheet → **Extensions → Apps Script**, with an account that can edit the
   Sheet (for example daan@hittebewustsporten.nl or joost@thermoclinics.nl). The web app will
   run as that account:
   - That account adds the rows to the Sheet.
   - The group request notification is sent from info@thermoclinics.nl if that account has
     the alias (like joost@), otherwise from its own address. Both work.
   - If that account is ever removed, create the deployment again with another account.
3. Click **Deploy → New deployment** (top right). Under "Select type" (gear icon) choose
   **Web app** and set:
   - Description: `Website forms`
   - Execute as: **Me**
   - Who has access: **Anyone**

   If "Anyone" is not available, the Workspace admin has limited web apps to your own
   domain. Website visitors are not logged in, so this must then be allowed in the Google
   Workspace admin console.
4. Click **Deploy**. If Google asks for access, click **Authorize access** and choose the
   account. At "Google hasn't verified this app": **Advanced → Go to (project name) (unsafe)
   → Allow**. This is normal for your own script.
5. Copy the **Web app URL** (ends in `/exec`). Open it in your browser: you should see
   "ThermoClinics formulieren: actief."
6. Put that URL in the website's `shared/app.js` at `FORMS_ENDPOINT` (or send it to your
   developer).

You don't need to create the tabs yourself: the script creates them on the first submission,
with the right column headers. If you prefer to create them yourself, use exactly the names
**Wachtlijst** and **Groepsaanvragen**.

## Changing WebForms.js later

A web app runs on a fixed version. So after `clasp push`, choose **Deploy → Manage
deployments → pencil icon → Version: New version → Deploy** in the editor. The URL stays the
same; nothing needs to change on the website. Changes to the rest of the project (triggers,
menu) don't affect the web app, and vice versa.

## Confirmation emails

The texts are in `WEBFORMS_CONFIRM_MAIL` at the top of `WebForms.js`, per form and language;
change them there and redeploy (see above). In `WEBFORMS_CONFIRM`, set a form to `false` to
stop sending its confirmation.

- The email greets the visitor by first name and repeats what they filled in (club, number of
  participants, preferred location), but only values that look like a plain
  name, place or number. Anything with a dot, slash or @ (links, addresses) is left out, so
  nobody can use the forms to send their own text from our address. A club name such as
  "St. Jansloop" is therefore not repeated in the email; it is still stored in full in the
  Sheet and shown in the notification to info@.
- At most `WEBFORMS_CONFIRM_DAILY_MAX` (100) confirmations go out per day, both forms
  together. Signups beyond
  that are still stored, just without an email, and the log notes it.
- The waiting list email says that people can reply to be taken off the list. Removing them is manual:
  delete their row in the Wachtlijst tab.

## Privacy

The Wachtlijst and Groepsaanvragen tabs contain names and email addresses. Never publish
them. Check under File → Share → Publish to web → "Published content and settings" that only
the tabs for the website are selected (the agenda, "Google Form stats" and, if used,
"Goedgekeurd" for the testimonials), not "Entire document".

## Spam

The script ignores submissions in which a field invisible to people is filled in, or that
were sent within 3 seconds of loading the page: only bots do that. The same submission within
10 minutes is stored only once. If spam still gets through, Cloudflare's invisible check
(Turnstile) can be added.
