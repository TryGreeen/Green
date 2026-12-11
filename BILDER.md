# Bilder für die THINK-3D-Website

Platzhalter liegen in `assets/img/placeholder/`, bereits erzeugte 3D-Bilder in `assets/img/bilder/` (können ebenfalls durch Fotos ersetzt werden). Jeder Platzhalter zeigt schon Motiv, Maße und Stil.

## So tauschst du ein Bild aus
1. Foto machen (Motiv siehe Tabelle) und auf die angegebene Größe zuschneiden (Seitenverhältnis ist wichtiger als die exakte Pixelzahl).
2. Als `.jpg` oder `.webp` speichern, **gleicher Name** wie der Platzhalter, z. B. `home-3d-druck.jpg`.
3. In `assets/img/placeholder/` ablegen und im HTML die Endung `.svg` durch `.jpg` ersetzen
   (Suchen & Ersetzen nach dem Dateinamen, z. B. `home-3d-druck.svg` → `home-3d-druck.jpg`).
4. Dateigröße klein halten: max. ca. 300 KB pro Bild (z. B. mit squoosh.app komprimieren).

## Stil-Leitfaden (damit alles zusammenpasst)
- **Dunkler Hintergrund** (schwarz, dunkelgrau, dunkles Holz) – keine weißen Hintergründe.
- **Akzentlicht in Lila/Blau und Pink/Magenta** (LED-Streifen hinter oder neben dem Motiv reichen völlig).
- Motiv **seitlich beleuchten**, damit Schichten, Strukturen und Kanten sichtbar werden.
- Ruhig mit **Unschärfe im Hintergrund** (Porträtmodus am Handy) arbeiten.
- Im unteren Drittel etwas „Luft“ lassen – dort liegen auf der Website teils Texte drüber.
- Keine Fremdmarken/Logos von Kunden ohne Erlaubnis zeigen.

## Benötigte Bilder

| Datei | Größe (px) | Wofür | Motiv |
|---|---|---|---|
| `home-3d-druck` | 1200×900 | 3D-Druck | Nahaufnahme: Druckkopf legt gerade eine Schicht, dunkler Raum, lila/pinkes Licht |
| `home-uv-druck` | 1200×900 | UV-Druck | Frisch UV-bedrucktes Objekt (z. B. Holz oder Acryl), Farben leuchten, dunkler Hintergrund |
| `home-loesungen` | 1200×900 | Technische Lösungen | Selbst gebaute Lampe mit LEDs, eingeschaltet, im dunklen Raum |
| `home-werkstatt` | 1000×1200 | Werkstatt / Über mich | Du in der Werkstatt zwischen deinen Druckern (Hochformat), warmes Licht + LED-Akzente |
| `home-geraete` | 1600×900 | Geräte-Park | Weitwinkel: alle Drucker/Geräte in Reihe, Status-LEDs an, dunkel ausgeleuchtet |
| `3d-hero` | 1400×1000 | 3D-Druck – Titelbild | Drucker in Aktion, Fokus auf Düse und Bauteil, Bokeh-Lichter im Hintergrund |
| `3d-prototyp` | 1000×1000 | Prototyp | Funktionsprototyp / technisches Bauteil auf dunkler Fläche |
| `3d-ersatzteil` | 1000×1000 | Ersatzteil | Nachgedrucktes Ersatzteil neben dem kaputten Original |
| `3d-figur` | 1000×1000 | Figur / Modell | Detailreiche Figur oder Modell, seitlich beleuchtet |
| `3d-gehaeuse` | 1600×1000 | Gehäuse & Halterungen | Mehrere gedruckte Gehäuse/Halterungen ordentlich nebeneinander |
| `3d-design` | 1000×1000 | 3D-Design am Rechner | Bildschirm mit CAD-Modell, im Vordergrund das gedruckte Teil |
| `3d-serie` | 1000×1000 | Kleinserie | Viele gleiche Teile in Reihen auf dem Druckbett |
| `uv-hero` | 1400×1000 | UV-Druck – Titelbild | UV-Drucker druckt, UV-Licht sichtbar, Objekt auf der Platte |
| `uv-holz` | 1000×1000 | Holz | Bedrucktes Holzbrett / Holzschild, Maserung sichtbar |
| `uv-acryl` | 1000×1000 | Acryl & Glas | Bedrucktes Acrylglas, von hinten beleuchtet |
| `uv-handyhuelle` | 1000×1000 | Handyhülle | Individuell bedruckte Handyhülle, schräg fotografiert |
| `uv-werbung` | 1600×1000 | Schilder & Werbung | Firmenschild oder Werbetafel mit UV-Druck, montiert |
| `uv-sticker` | 1000×1000 | Sticker & Folien | Konturgeschnittene Sticker vom Cutter, teilweise abgezogen |
| `loesungen-hero` | 1400×1000 | Lösungen – Titelbild | Eigene Lampe oder LED-Projekt leuchtend, dramatisch, dunkel |
| `loesungen-lampe` | 1200×900 | Lampenbau | Gedruckter Lampenschirm, eingeschaltet, Lichtmuster an der Wand |
| `loesungen-led` | 1200×900 | LED-Installation | Verbaute LED-Leisten (Regal, Vitrine, Auto o. Ä.) in Lila/Pink |
| `loesungen-sonderbau` | 1200×900 | Sonderanfertigung | Ein gelöstes Kundenproblem: Vorher/Nachher oder das fertige Teil im Einsatz |
| `kontakt-werkstatt` | 1200×900 | Werkstatt | Arbeitsplatz/Werkbank mit Werkzeug und Drucker, einladend |

Neu erzeugen (falls du Texte änderst): `python3 tools/platzhalter.py`
