# THINK 3D – Website

Statische Website (HTML, CSS, JavaScript) – kein Build-Schritt, keine externen Dienste, keine Cookies.

## Seiten
- `index.html` – Startseite
- `3d-druck.html` – 3D-Design & 3D-Druck
- `uv-druck.html` – UV-Druck & Sticker
- `loesungen.html` – Info / Wir lösen Ihr Problem (Lampenbau, LED, Sonderanfertigungen)
- `kontakt.html` – Kontakt mit Anfrageformular (öffnet das E-Mail-Programm)
- `impressum.html`, `datenschutz.html` – Rechtliches

## Lokal ansehen
`index.html` im Browser öffnen – oder im Ordner `python3 -m http.server` starten und `http://localhost:8000` aufrufen.

## Struktur
- `assets/css/style.css` – komplettes Design (Farben oben als Variablen)
- `assets/js/main.js` – Animationen, Menü, Galerie-Lightbox, Formular
- `assets/img/brand/` – Logo und Schriftzug
- `assets/img/placeholder/` – Platzhalter-Bilder (siehe `BILDER.md`)
- `assets/fonts/` – lokal eingebundene Schriften (Space Grotesk, Inter; SIL Open Font License)

## Vor dem Livegang
- Platzhalter-Bilder durch echte Fotos ersetzen (`BILDER.md`).

## Kontaktformular (mit Dateianhängen)
Das Formular schickt Anfragen samt Anhängen über `kontakt.php` per E-Mail an **think3dshop@gmail.com** (Empfänger oben in `kontakt.php` änderbar).
- Läuft auf jedem Webhosting mit PHP, z. B. IONOS. Einfach alle Dateien inkl. `kontakt.php` hochladen.
- Erlaubt: bis 5 Dateien, max. 10 MB pro Datei, 20 MB gesamt (Bilder, PDF, STL, 3MF, STEP, OBJ, SVG, DXF, ZIP …).
- Absender der Mails ist `website@<deine-domain>`, „Antworten“ geht direkt an den Kunden.
- Spam-Schutz: verstecktes Feld + Mindestzeit. Auf dem Server wird nichts gespeichert.
- Tipp: Nach dem Hochladen einmal selbst eine Test-Anfrage mit Anhang schicken und im Gmail-Spam-Ordner nachsehen. Landet sie dort, in IONOS ein Postfach `website@deine-domain` anlegen.
- In der Netlify-Vorschau und der Claude-Vorschau funktioniert der Versand nicht (dort läuft kein PHP).
