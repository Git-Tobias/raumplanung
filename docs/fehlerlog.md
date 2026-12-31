# Fehler und Regressionstests

| Fall | Ursache und Korrektur | Test |
|---|---|---|
| Beim Drehen verschwindet der Plan auf dem Handy | Die Aktionen standen unter dem langen Eingabeformular. Die Bedienleiste bleibt im sichtbaren Bereich und Details öffnen separat. | `mobile` in `tests/browser.py` |
| Die Auswahl verbreitert die Seite bei 320 Pixeln | Die Mindestbreite des Rasters folgte dem langen Produktnamen. Flexible Spalten und gekürzte Beschriftung halten alle Aktionen erreichbar. | `mobile`, 320 × 568 |
| Die Zeichenfläche schrumpft im Querformat auf wenige Pixel | Die kompakte Kopfzeile verließ das Raster. Im niedrigen Querformat erhält der Arbeitsbereich die verfügbare Höhe. | `mobile`, 568 × 320 und 844 × 390 |
| Katalogänderungen könnten alte Entwürfe einem falschen Modell zuordnen | Dauerhafte IDs werden auf die historischen Plätze abgebildet. Der Test vergleicht jeden bestehenden Platz und prüft auf doppelte IDs. | `test.cjs` und `tests/catalog.json` |
| Die Preistaste verdrängt im Querformat die Möbelwahl | Bei geringer Breite verkleinern sich die Abstände in der Kopfzeile. | `mobile`, 568 × 320 |
| Die Leerlaufprüfung zählt gelegentlich ein letztes Bild | Bei langsamem Software-WebGL konnte der letzte Aufbau in voller Auflösung erst während der Messung enden. Der Test wartet auf dessen Abschluss und prüft dann den Stillstand. | `motion` in `tests/browser.py` |
