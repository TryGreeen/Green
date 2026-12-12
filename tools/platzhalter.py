#!/usr/bin/env python3
"""Erzeugt die Platzhalter-Bilder (SVG) im THINK-3D-Stil.
Aufruf:  python3 tools/platzhalter.py   (aus dem Repo-Ordner)
Jedes Bild zeigt Motiv, Maße und Dateiname. Echte Fotos einfach mit
gleichem Namen als .jpg/.webp ablegen und im HTML die Endung anpassen."""
import os, math, random, textwrap, html

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "img", "placeholder")

ICONS = {
 "printer": '<rect x="14" y="10" width="72" height="80" rx="4"/><line x1="14" y1="30" x2="86" y2="30"/><rect x="40" y="24" width="20" height="12" rx="2"/><path d="M50 36 l-4 8 h8 z"/><rect x="30" y="74" width="40" height="6"/><rect x="34" y="68" width="32" height="6"/><rect x="38" y="62" width="24" height="6"/><rect x="42" y="56" width="16" height="6"/><line x1="10" y1="90" x2="90" y2="90"/>',
 "uv": '<rect x="12" y="68" width="76" height="14" rx="3"/><rect x="28" y="58" width="44" height="10" rx="2"/><rect x="34" y="14" width="32" height="14" rx="3"/><line x1="40" y1="30" x2="34" y2="54"/><line x1="50" y1="30" x2="50" y2="54"/><line x1="60" y1="30" x2="66" y2="54"/><line x1="12" y1="20" x2="34" y2="20"/><line x1="66" y1="20" x2="88" y2="20"/>',
 "lamp": '<line x1="50" y1="2" x2="50" y2="26"/><path d="M26 54 L38 26 H62 L74 54 Z"/><circle cx="50" cy="62" r="7"/><line x1="50" y1="76" x2="50" y2="94"/><line x1="30" y1="70" x2="18" y2="84"/><line x1="70" y1="70" x2="82" y2="84"/><line x1="22" y1="60" x2="8" y2="64"/><line x1="78" y1="60" x2="92" y2="64"/>',
 "led": '<path d="M6 60 C 26 30, 46 30, 50 50 S 74 70, 94 40"/><circle cx="14" cy="49" r="3"/><circle cx="28" cy="38" r="3"/><circle cx="42" cy="38" r="3"/><circle cx="54" cy="56" r="3"/><circle cx="68" cy="62" r="3"/><circle cx="82" cy="54" r="3"/>',
 "cube": '<path d="M50 6 L88 28 V72 L50 94 L12 72 V28 Z"/><path d="M12 28 L50 50 L88 28 M50 50 V94"/><path d="M50 32 L66 41 V59 L50 68 L34 59 V41 Z"/><path d="M34 41 L50 50 L66 41"/>',
 "person": '<circle cx="50" cy="34" r="16"/><path d="M16 92 C 18 66, 34 58, 50 58 S 82 66, 84 92"/><path d="M62 74 l10 -10 l6 6 l-10 10 z"/>',
 "gear": '<circle cx="50" cy="50" r="14"/><path d="M50 14 v10 M50 76 v10 M14 50 h10 M76 50 h10 M24.5 24.5 l7 7 M68.5 68.5 l7 7 M24.5 75.5 l7 -7 M68.5 31.5 l7 -7"/><circle cx="50" cy="50" r="27"/>',
 "sticker": '<path d="M14 14 H86 V64 L64 86 H14 Z"/><path d="M86 64 H70 Q64 64 64 70 V86"/><path d="M32 46 l8 -14 l8 14 z"/><circle cx="60" cy="38" r="8"/>',
 "phone": '<rect x="30" y="6" width="40" height="88" rx="8"/><circle cx="42" cy="18" r="4"/><circle cx="42" cy="30" r="4"/><path d="M38 52 Q50 40 62 52 T 62 72 Q50 84 38 72"/>',
 "wood": '<rect x="8" y="22" width="84" height="56" rx="3"/><path d="M8 38 Q30 30 50 40 T92 36 M8 62 Q30 54 54 64 T92 60"/><circle cx="50" cy="50" r="10"/>',
 "sign": '<rect x="10" y="16" width="80" height="50" rx="4"/><line x1="30" y1="66" x2="30" y2="92"/><line x1="70" y1="66" x2="70" y2="92"/><line x1="22" y1="34" x2="62" y2="34"/><line x1="22" y1="46" x2="78" y2="46"/>',
 "workshop": '<rect x="8" y="50" width="84" height="8"/><line x1="16" y1="58" x2="16" y2="92"/><line x1="84" y1="58" x2="84" y2="92"/><rect x="20" y="22" width="26" height="28" rx="2"/><path d="M58 50 V30 h18 v20"/><circle cx="67" cy="22" r="5"/>',
 "idea": '<path d="M36 64 C 24 54, 24 30, 50 22 C 76 30, 76 54, 64 64 V74 H36 Z"/><line x1="40" y1="82" x2="60" y2="82"/><line x1="44" y1="90" x2="56" y2="90"/><path d="M44 48 l6 8 l6 -8"/>',
}

def svg(name, w, h, title, desc, icon, seed):
    rnd = random.Random(seed)
    bx, by = rnd.uniform(.05, .4), rnd.uniform(.05, .45)
    px, py = rnd.uniform(.6, .95), rnd.uniform(.5, .95)
    s = min(w, h)
    isz = s * .42
    ix, iy = (w - isz) / 2, (h - isz) / 2 - h * .06
    # Bodengitter
    hor = h * .66
    grid = []
    for i in range(-14, 15):
        grid.append(f'<line x1="{w/2 + i*w*.03:.1f}" y1="{hor:.1f}" x2="{w/2 + i*w*.16:.1f}" y2="{h:.1f}"/>')
    for k in range(1, 9):
        y = hor + (h - hor) * (k / 8) ** 1.8
        grid.append(f'<line x1="0" y1="{y:.1f}" x2="{w}" y2="{y:.1f}"/>')
    fs = max(16, s * .045)
    lines = textwrap.wrap(desc, width=max(28, int(w / (fs * .55))))[:3]
    pad = s * .06
    ty = h - pad - (len(lines)) * fs * 1.35
    desc_t = "".join(f'<tspan x="{pad:.0f}" dy="{fs*1.35 if i else 0:.0f}">{html.escape(l)}</tspan>' for i, l in enumerate(lines))
    chip = f"PLATZHALTER · {w}×{h}"
    cw = len(chip) * fs * .52 + fs * 1.6
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{html.escape(title)}">
<defs>
 <radialGradient id="b" cx="{bx}" cy="{by}" r=".75"><stop offset="0" stop-color="#3a33e6" stop-opacity=".75"/><stop offset="1" stop-color="#3a33e6" stop-opacity="0"/></radialGradient>
 <radialGradient id="p" cx="{px}" cy="{py}" r=".65"><stop offset="0" stop-color="#d63fd6" stop-opacity=".55"/><stop offset="1" stop-color="#d63fd6" stop-opacity="0"/></radialGradient>
 <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6e6af5"/><stop offset=".5" stop-color="#9a6cf7"/><stop offset="1" stop-color="#f06ef0"/></linearGradient>
 <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#06060c" stop-opacity="0"/><stop offset="1" stop-color="#06060c" stop-opacity=".92"/></linearGradient>
 <filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="{s*.012:.1f}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<rect width="{w}" height="{h}" fill="#0a0a14"/>
<rect width="{w}" height="{h}" fill="url(#b)"/>
<rect width="{w}" height="{h}" fill="url(#p)"/>
<g stroke="#6e6af5" stroke-opacity=".28" stroke-width="1">{''.join(grid)}</g>
<g transform="translate({ix:.1f} {iy:.1f}) scale({isz/100:.4f})" fill="none" stroke="url(#g)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)">{ICONS[icon]}</g>
<rect width="{w}" height="{h}" fill="url(#fade)"/>
<rect x="{s*.02:.0f}" y="{s*.02:.0f}" width="{w-s*.04:.0f}" height="{h-s*.04:.0f}" rx="{s*.03:.0f}" fill="none" stroke="#fff" stroke-opacity=".14" stroke-dasharray="10 10"/>
<g font-family="Space Grotesk, Inter, Segoe UI, Arial, sans-serif">
 <rect x="{pad:.0f}" y="{pad:.0f}" width="{cw:.0f}" height="{fs*1.9:.0f}" rx="{fs*.95:.0f}" fill="#000" fill-opacity=".45" stroke="#f06ef0" stroke-opacity=".6"/>
 <text x="{pad+fs*.8:.0f}" y="{pad+fs*1.28:.0f}" font-size="{fs*.8:.0f}" letter-spacing="2" fill="#f5c6f5">{chip}</text>
 <text x="{pad:.0f}" y="{ty - fs*.9:.0f}" font-size="{fs*1.45:.0f}" font-weight="700" fill="#fff">{html.escape(title)}</text>
 <text y="{ty + fs*.5:.0f}" font-size="{fs:.0f}" fill="#b9b9d4">{desc_t}</text>
</g>
</svg>'''

IMAGES = [
 # Dateiname, Breite, Höhe, Titel, Motiv-Beschreibung, Icon
 ("home-3d-druck", 1200, 900, "3D-Druck", "Nahaufnahme: Druckkopf legt gerade eine Schicht, dunkler Raum, lila/pinkes Licht", "printer"),
 ("home-uv-druck", 1200, 900, "UV-Druck", "Frisch UV-bedrucktes Objekt (z. B. Holz oder Acryl), Farben leuchten, dunkler Hintergrund", "uv"),
 ("home-loesungen", 1200, 900, "Technische Lösungen", "Selbst gebaute Lampe mit LEDs, eingeschaltet, im dunklen Raum", "lamp"),
 ("home-werkstatt", 1000, 1200, "Werkstatt / Über mich", "Du in der Werkstatt zwischen deinen Druckern (Hochformat), warmes Licht + LED-Akzente", "person"),
 ("home-geraete", 1600, 900, "Geräte-Park", "Weitwinkel: alle Drucker/Geräte in Reihe, Status-LEDs an, dunkel ausgeleuchtet", "workshop"),
 ("3d-hero", 1400, 1000, "3D-Druck – Titelbild", "Drucker in Aktion, Fokus auf Düse und Bauteil, Bokeh-Lichter im Hintergrund", "printer"),
 ("3d-prototyp", 1000, 1000, "Prototyp", "Funktionsprototyp / technisches Bauteil auf dunkler Fläche", "cube"),
 ("3d-ersatzteil", 1000, 1000, "Ersatzteil", "Nachgedrucktes Ersatzteil neben dem kaputten Original", "gear"),
 ("3d-figur", 1000, 1000, "Figur / Modell", "Detailreiche Figur oder Modell, seitlich beleuchtet", "cube"),
 ("3d-gehaeuse", 1600, 1000, "Gehäuse & Halterungen", "Mehrere gedruckte Gehäuse/Halterungen ordentlich nebeneinander", "cube"),
 ("3d-design", 1000, 1000, "3D-Design am Rechner", "Bildschirm mit CAD-Modell, im Vordergrund das gedruckte Teil", "idea"),
 ("3d-serie", 1000, 1000, "Kleinserie", "Viele gleiche Teile in Reihen auf dem Druckbett", "printer"),
 ("uv-hero", 1400, 1000, "UV-Druck – Titelbild", "UV-Drucker druckt, UV-Licht sichtbar, Objekt auf der Platte", "uv"),
 ("uv-holz", 1000, 1000, "Holz", "Bedrucktes Holzbrett / Holzschild, Maserung sichtbar", "wood"),
 ("uv-acryl", 1000, 1000, "Acryl & Glas", "Bedrucktes Acrylglas, von hinten beleuchtet", "sign"),
 ("uv-handyhuelle", 1000, 1000, "Handyhülle", "Individuell bedruckte Handyhülle, schräg fotografiert", "phone"),
 ("uv-werbung", 1600, 1000, "Schilder & Werbung", "Firmenschild oder Werbetafel mit UV-Druck, montiert", "sign"),
 ("uv-sticker", 1000, 1000, "Sticker & Folien", "Konturgeschnittene Sticker vom Cutter, teilweise abgezogen", "sticker"),
 ("loesungen-hero", 1400, 1000, "Lösungen – Titelbild", "Eigene Lampe oder LED-Projekt leuchtend, dramatisch, dunkel", "lamp"),
 ("loesungen-lampe", 1200, 900, "Lampenbau", "Gedruckter Lampenschirm, eingeschaltet, Lichtmuster an der Wand", "lamp"),
 ("loesungen-led", 1200, 900, "LED-Installation", "Verbaute LED-Leisten (Regal, Vitrine, Auto o. Ä.) in Lila/Pink", "led"),
 ("loesungen-sonderbau", 1200, 900, "Sonderanfertigung", "Ein gelöstes Kundenproblem: Vorher/Nachher oder das fertige Teil im Einsatz", "gear"),
 ("kontakt-werkstatt", 1200, 900, "Werkstatt", "Arbeitsplatz/Werkbank mit Werkzeug und Drucker, einladend", "workshop"),
]

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for i, (n, w, h, t, d, ic) in enumerate(IMAGES):
        with open(os.path.join(OUT, n + ".svg"), "w", encoding="utf-8") as f:
            f.write(svg(n, w, h, t, d, ic, i * 7 + 3))
    print(len(IMAGES), "Platzhalter erzeugt in", os.path.normpath(OUT))
