# Raumplaner

## Auftrag

- Ausschließlich Git-Tobias/raumplanung, main und die bestehende [Website](https://git-tobias.github.io/raumplanung/). Zuerst Remote, Branch, aktuellen Stand und lokale Änderungen prüfen. README, betroffene Regeln, Quellen und Tests lesen. Fremde Arbeit schützen. Bei Fragen und Prüfungen nichts ändern.
- Gebäude, Grundrisswechsel und neue Katalogmodelle nur per Chat. Kein Bauteil-Editor, Generator, URL-Import oder Produktbutton. Neueste ausdrückliche Korrektur vor Zeichnung und Annahme. Keine Originalfotos, privaten Vorlagen, Entwürfe oder Geheimnisse veröffentlichen.
- Wohnung, Sportzimmer und Dachterrasse gemeinsam planen. [Entscheidungen](docs/entscheidungen.md) und [Modellierung](docs/modellierung.md) beachten. Ein Maßstab für beide Achsen, cm im Planer, Meter und Y nach oben im Raumgraphen. Maße belegen, Näherungen kenntlich machen.
- Bei Produktlinks oder Recherchen belegte Europreise der genauen Variante mit Quelle und Datum in `catalog/prices.ts` hinterlegen. „Noch kaufen“ bleibt standardmäßig aus. Nur bei eingeschaltetem Schalter den Preis zeigen und mitrechnen. Private Preisangaben bleiben im Entwurf.
- Mobile Bedienung zuerst. [Design](docs/design.md) und vorhandene Aktionen wiederverwenden. Entwürfe lokal ohne Profilwahl. Alte Varianten, Rückgängig, Offline-Modus, Export, Import und unabhängige Kopierlinks erhalten. Nur ausdrücklich gewählte gemeinsame Bearbeitung synchronisieren.

- Jede im Chat vereinbarte Möblierung und Position als neuen Wohnungsstandard in `plans/inventory.ts` pflegen. Start und „Standard wiederherstellen“ müssen übereinstimmen. Änderungen im Browser bleiben im jeweiligen Entwurf.

## Änderungen

- Kleine zusammenhängende Änderungen mit überprüfbarem Ergebnis. [Modulzuordnung](docs/architektur.md) beachten. TypeScript strict für Modell und Plandaten. Planlogik von WebGL trennen. Nur bei Bedarf rendern, Ressourcen teilen und freigeben.
- Bei Korrekturen in plan.ts die ID wohnung08 erhalten. Andere Grundrisse separat kalibrieren und eigene Speicherplätze verwenden. Katalog nur ergänzen. Modell- und Bestandskennungen erhalten. Eigene Änderungen und entfernte Objekte beim Laden respektieren.
- Relevante Regeln und Regressionstests mitpflegen. Wiederkehrende Fehler mit Ursache und Test im [Fehlerlog](docs/fehlerlog.md) festhalten. Vor der Freigabe [Prüfablauf](docs/pruefung.md) durchführen, insbesondere `tsc -p tsconfig.json`, `node build.mjs`, `node test.cjs` und Browsertests.
- index.html ausschließlich generieren. wohnung.html bleibt Weiterleitung. Nach erfolgreicher Prüfung Änderungen einschließlich index.html gemeinsam auf main veröffentlichen, sofern nicht ausdrücklich anders beauftragt. Pages-Build und Live-Version prüfen. Commit, Annahmen, Ergebnisse und Lücken kurz auf Deutsch melden.
