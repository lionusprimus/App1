# Polski – Polnisch lernen

Eine Lern-App für Polnisch-Einsteiger im Liquid-Glass-Design. Reines HTML, CSS und JavaScript: kein Build-Schritt, kein Server, keine Abhängigkeiten.

**Live:** https://lionusprimus.github.io/App1/polski/

## Funktionen

- **Heute:** Tagesziel mit Fortschrittsring, Level und XP, Tagesserie und fällige Wiederholungen auf einen Blick
- **Verteilte Wiederholung:** Jedes Wort liegt in einer von 8 Boxen und kommt nach 1, 2, 4, 8, 16, 32 oder 64 Tagen wieder dran. Fehler schieben es zurück.
- **Üben** in 5 Arten:
  - Karteikarten (umdrehen, „Kann ich“ oder „Nochmal“)
  - Quiz mit Multiple Choice
  - Schreiben mit Sondertasten für ą ć ę ł ń ó ś ź ż
  - Hören (Diktat, auch langsam abspielbar)
  - Sprechen mit Spracherkennung
- **Grammatik:** Konjugation von 16 wichtigen Verben im Präsens und die 7 Fälle mit Spickzettel und Lückensätzen
- **Dialoge:** 5 Alltagsgespräche (Bäckerei, Bahnhof, Kennenlernen, Restaurant, Weg fragen) zum Durchspielen
- **Aussprache:** alle kniffligen Laute mit deutschen Vergleichen und Hörbeispielen
- **Wörter:** 352 Wörter in 18 Kategorien, Lernstand pro Wort, eigene Wörter hinzufügen
- **Abzeichen:** 17 Stück, zum Beispiel für die Serie, gelernte Wörter, Grammatik und Dialoge
- **Tägliche Erinnerung** als Kalendertermin (.ics)
- **Sync-Code und Backup-Datei**, um den Fortschritt auf ein anderes Gerät mitzunehmen (wird zusammengeführt)
- **Installierbar als App (PWA)** und offline nutzbar

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Grundgerüst |
| `style.css` | Liquid-Glass-Design, hell und dunkel |
| `data.js` | Wortschatz, Laute, Verben, Fälle, Dialoge – hier neue Inhalte eintragen |
| `app.js` | App-Logik |
| `sw.js` | Offline-Cache (bei Änderungen `CACHE` hochzählen) |
| `manifest.json`, `icon*` | App-Installation |

## GitHub Pages einschalten

*Settings → Pages → Source: Deploy from a branch → Branch `main`, Ordner `/ (root)` → Save.* Ein paar Minuten später läuft die App unter dem Link oben.

## Hinweise

- **Sprachausgabe** läuft über den Browser. Fehlt eine polnische Stimme, kann man sie in den Systemeinstellungen nachinstallieren.
- **Spracherkennung** klappt in Chrome (Android, Windows, Mac) und Safari (iPhone) und braucht Zugriff aufs Mikrofon.
- **Fortschritt** wird im `localStorage` des Browsers gespeichert. Eine echte automatische Synchronisierung bräuchte einen Server mit Konto, deshalb gibt es den Sync-Code.
