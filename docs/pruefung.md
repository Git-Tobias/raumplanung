# Prüfung und Veröffentlichung

## Lokal prüfen

Im Hauptverzeichnis einer vollständigen Git-Arbeitskopie ausführen. Für den Build wurden Node 24.24 und TypeScript 5.9.3 verwendet. Der Browserlauf benötigt Python 3.10 oder höher, Playwright, Chromium mit WebGL 2, Pillow und PyMuPDF. Die Referenzen wurden mit Chromium 143 unter Linux erstellt. Three.js wird für den Test aus dem lokalen Paket geladen. Der Test fängt sämtliche Netzaufrufe ab und arbeitet mit einer leeren Browserumgebung.

```sh
npm install --prefix .git/deps --no-save typescript@5.9.3 three@0.169.0
export PATH="$PWD/.git/deps/node_modules/.bin:$PATH"
export THREE="$PWD/.git/deps/node_modules/three"
python3 -m venv .git/venv
. .git/venv/bin/activate
python3 -m pip install playwright Pillow PyMuPDF
python3 -m playwright install chromium
tsc -p tsconfig.json
node build.mjs
node test.cjs
python3 -B tests/browser.py
```

Alternativ führt `node tests/check.mjs` sämtliche Prüfungen aus und vergleicht die erzeugte Seite mit der zuvor vorhandenen Datei. Bei abweichendem Build das Ergebnis prüfen und erneut ausführen. Für einen vorhandenen Chromium-Browser kann `CHROME` auf dessen ausführbare Datei zeigen.

## Prüfumfang

- Die Fachtests prüfen alle Katalogplätze, Drehungen und Grundrisssymbole, Maßstab, Materialien, Kollisionen, Türbereiche, erreichbare Räume, RowErg, Varianten, Migration, Rückgängig, Kopien und Synchronisationskonflikte.
- Der Browserlauf prüft sechs mobile Formate, Desktop, Rechtsklick, Tastatur, Zoom, Preisfilter, Kaufstatus, eigene und fehlende Preise, gleichzeitige Touch-Eingaben, Export und Import, lokale Speicherung und Kopierlinks. Die PDFs müssen einseitig sein. Die Meterstrecke beträgt bei 1 zu 75 rund 13,33 mm und bei 1 zu 100 genau 10 mm. Im PDF sind 0,15 mm Rundungstoleranz vorgesehen. Ausdruck bei 100 % kontrollieren.
- 26 Referenzen decken die Preisliste, die Gesamtansicht, alle Räume, ausgewählte Objekte, den Editor, beide Wandhöhen und feste Standpunkte ab. Je Ansicht vergleicht der Test die mittleren RGB-Werte in 16 × 16 Feldern. Abweichungen über 3,5 Farbwerten im Mittel oder mehr als 16 Kanäle mit Differenz über 26 lösen eine Prüfung aus. Kleine Unterschiede innerhalb eines Felds können unentdeckt bleiben.
- Screenshots und PDFs bleiben in `.git/qa/`. Bei Abweichungen zuerst Ursache, Browser und Schriften prüfen. Nur gewollte Änderungen nach Sichtkontrolle über `python3 -B tests/browser.py --record` übernehmen, den Unterschied in `tests/views.json` prüfen und den normalen Lauf wiederholen.
- Leistung bei Bewegung getrennt für WebGL und Canvas messen. Ziel sind 60 Bilder pro Sekunde, möglichst mindestens 30 auf schwächeren Geräten und unter 100 ms Eingabeverzögerung. Nach dem Anhalten darf kein fortlaufender Zeichenaufruf übrig bleiben. Wiederholte Wechsel der Wandhöhe dürfen die belegten Geometrien und Texturen bei gleichem Zustand nicht weiter erhöhen. Die Zähler erfassen keine vollständige Speichermessung. Software-WebGL und simulierte Touch-Eingaben erlauben keine Aussage über reale Mobilgeräte.
- Auf iPhone/Safari und Android zusätzlich Vollbild, Querformat, zwei Finger, Bildschirmtastatur, längeres gleichzeitiges Gehen und Umschauen und Offline-Darstellung prüfen. Fehlende Geräte oder nicht durchführbare Prüfungen ausdrücklich melden.

## Freigabe

Remote, Branch und Stand von main erneut abgleichen. Nur geprüfte Dateien einschließlich der generierten Seite zusammen veröffentlichen. Bei konkurrierenden Änderungen neu abgleichen und prüfen. Den Pages-Lauf für den konkreten Commit abwarten, die ausgelieferte Seite mit dem Build vergleichen und den veröffentlichten Plan im Browser öffnen. Bei Fehlern den letzten funktionierenden Stand identifizieren, die Ursache mit einem Test reproduzieren und die Korrektur neu prüfen.
