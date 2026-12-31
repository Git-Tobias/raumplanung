# Modelle ergänzen

1. Produktvariante, Maßzeichnung und Ansichten vergleichen. Herstellerangaben und bestätigte Maße übernehmen. Bei entscheidenden Lücken nachfragen. Schätzungen zu Höhe, Farbe und beweglichen Teilen direkt bei der jeweiligen Geometrie festhalten. Keine Fotos einbetten.
2. In `catalog/models.ts` eine Definition anhängen. ID, Bezeichnung, Typ, Breite, Tiefe, Höhe, Farbe und Quelle angeben. Ein Produktlink ist eine Notiz. Kein automatischer Preis. Ablageflächen über `top`, nutzbare Höhe über `topRatio` und Randabzug über `edgeCm` definieren. Für schaltbare Tischleuchten den Typ `portable` verwenden.
3. Raumvorschläge über `slot` zuordnen. Beauftragten Bestand in `plans/inventory.ts` mit eigener stabiler Kennung platzieren. Bei belegtem Platz und fremden Änderungen den Bestand schützen. Historische Vergleiche in `storage/inventory.ts` nur gezielt ergänzen.
4. Bestehende Bauteile aus `models/furniture/components.ts` und Oberflächen wiederverwenden. Spezifische Modelle getrennt anlegen und über `items.ts` einbinden. Gehäuse, Kanten, Fugen, Füße, Beschläge, Griffe, Polster und Funktionsteile entsprechend der Vorlage ausarbeiten. Detailmaßstab sind die Geräte in `models/equipment/graph.ts`.
5. In `symbols.js` ein maßgleiches Symbol mit gleicher Orientierung und Drehmitte vorsehen. Stellfläche, Bedienfläche und Schwenkbereich unabhängig von der optischen Detaillierung prüfen. Für neue Funktionen Regeln zu Einrasten, Wechselwirkungen und gespeichertem Zustand festlegen.
6. Vorderseite, Rückseite, beide Seiten, Draufsicht und Rundgang kontrollieren. Alle vier Drehungen, Boden- und Wandkontakt, Türfreiheit, Durchgänge, Kopieren, Rückgängig und Wiederherstellen testen. Den neuen Katalogplatz am Ende von `tests/catalog.json` sichern.

## Sportzimmer

Freistehend ohne Wand- oder Deckenbefestigung planen. Raumhöhe 290 cm als Schätzung behandeln. Keine zusätzliche Heizungsposition oder Tragfähigkeit annehmen. Rack samt 220-cm-Stange drehen und Platz für Scheibenwechsel, Bank und Überkopfbewegungen prüfen. Die beladene Yaheetech-Ablage nur schiebend einplanen. Kettlebells bleiben am Boden. Beim RowErg wechseln Geometrie, Stellfläche, Bewegungsraum und Warnungen zusammen. Bestätigte Maße und Annahmen stehen in `catalog/equipment.ts`.
