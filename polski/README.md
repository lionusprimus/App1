# Polski – Polnisch lernen

Eine kleine Vokabel-App für Polnisch-Einsteiger im Liquid-Glass-Design. Alles steckt in einer einzigen `index.html`, ohne Build-Schritt und ohne Server.

## Funktionen

- **Karteikarten:** umdrehen, mit „Kann ich“ oder „Nochmal“ bewerten. Schwache Wörter kommen zuerst dran.
- **Quiz:** 10 Multiple-Choice-Fragen, Polnisch ↔ Deutsch gemischt
- **Schreiben:** Wort auf Polnisch eintippen, mit Tasten für ą ć ę ł ń ó ś ź ż
- **Aussprache:** alle kniffligen Laute mit deutschen Vergleichen und Hörbeispielen
- **Wortliste:** Lernstand pro Wort
- XP, Tagesserie und Fortschritt werden im `localStorage` des Browsers gespeichert
- 99 Wörter in 8 Kategorien, heller und dunkler Modus, für Handy optimiert

## Starten

`index.html` einfach im Browser öffnen.

Zum Veröffentlichen mit **GitHub Pages:** *Settings → Pages → Branch `main` / root*. Danach läuft die App unter `https://lionusprimus.github.io/App1/polski/`.

## Aussprache

Die App nutzt die Sprachausgabe des Browsers (Web Speech API). Ist keine polnische Stimme installiert, kann man sie in den Systemeinstellungen nachladen (Sprache: Polnisch).
