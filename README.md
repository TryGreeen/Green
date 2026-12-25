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

## Server-Einstellungen (.htaccess) und Fehlerseite
- `.htaccess` (wird bei IONOS automatisch genutzt): leitet immer auf https um, zeigt bei falschen Adressen die eigene Seite `404.html`, sperrt interne Dateien (README, BILDER.md, tools/), setzt Sicherheits-Header und sorgt für schnelleres Laden (Komprimierung, Browser-Cache).
- Voraussetzung: Das kostenlose SSL-Zertifikat für die Domain ist bei IONOS aktiv (sonst die https-Umleitung in `.htaccess` auskommentieren).
- Hinweis: Dateien, deren Name mit einem Punkt beginnt (`.htaccess`), sind in Windows/FTP-Programmen manchmal ausgeblendet – beim Hochladen mitnehmen.
- Domain ist `www.think3d.info`: Vorschaubild (`og:image`), `og:url`, `canonical`, `sitemap.xml` und `robots.txt` zeigen darauf. `.htaccess` leitet `think3d.info` (ohne www) auf `https://www.think3d.info` um.

## Hosting auf HomeDroid (ab V1.8)

- Die Seite läuft als PHP-App auf HomeDroid (Android-Handy als Server), öffentlich über einen Cloudflare-Tunnel. Schritt-für-Schritt: `Anleitung-HomeDroid.md` (auf Odin).
- Start (HomeDroid, Laufzeit PHP): `PHP_CLI_SERVER_WORKERS=4 exec php84 -d upload_max_filesize=10M -d post_max_size=22M -d max_file_uploads=5 -S 0.0.0.0:$PORT router.php` (Alpine nennt das Programm `php84`). Deployment „think3d“, Port 8380.
- `router.php` ersetzt die `.htaccess` (die nur Apache liest): Umleitung think3d.info → www, sperrt interne Dateien, eigene 404-Seite, Sicherheits- und Cache-Header. https macht Cloudflare.
- Kontaktformular: Ist die Umgebungsvariable `SMTP_PASS` gesetzt (Gmail-App-Passwort), geht die Mail per SMTP über smtp.gmail.com raus (`SMTP_USER`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` optional). Ohne `SMTP_PASS` wird wie bisher PHP `mail()` benutzt. Das Passwort gehört nie ins Repo.
