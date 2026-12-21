# Raumplaner

[Wohnung 08 öffnen](https://git-tobias.github.io/raumplanung/)

Der Raumplaner zeigt sechs Innenräume und die Dachterrasse im ersten Obergeschoss. Im Grundriss lassen sich Abstände messen und Möbel verschieben. Die 3D-Ansicht und der Rundgang verwenden dieselben Positionen und Maße.

## Wie genau ist der Plan?

Grundriss, Einrichtung und Außenflächen verwenden einen gemeinsamen Maßstab. Im Plan entsprechen 83 Zeichnungseinheiten einem Meter. Das Modell speichert Möbelmaße in Zentimetern und rechnet sie für 3D in Meter um. Im Ausdruck bei 100 % lässt sich der Maßstab mit der eingezeichneten Meterstrecke prüfen.

Die Vorlage nennt insgesamt 76,74 m² für die Innenräume. Die Flächen von Wohnraum, Sportzimmer und Bad dienen zur Kalibrierung. Die Raumangaben stammen aus der Vorlage. Gezeichnete Wandkanten und Türnischen können davon abweichen. Maße ohne Aufmaß oder bestätigte Produktdaten bleiben Näherungen.

Für die Dachterrasse wurden zwei nordorientierte Luftbilder an der Hausfassade ausgerichtet. Die Hauptfläche des Decks misst im Modell rund 9,60 × 4,25 m. Einschließlich des Rücksprungs an der Wohnzimmertür ergeben sich etwa 43,4 m². Der bepflanzte Schotterstreifen zählt separat und bleibt frei. Die Außenmaße, die Ausführung des Geländers, der Belag und die Sitzgruppe sind geschätzt. Vor einer passgenauen Bestellung die entscheidenden Abstände vor Ort messen.

Im Bad bleibt das Außenfenster erhalten. Die bodengleiche Dusche davor nutzt im Modell die volle Raumbreite von rund 139 cm. Vom Eingang aus liegt die Glastür rechts. Angenommen sind 90 cm Tiefe, eine 200 cm hohe Abtrennung mit 66 cm breiter Tür, Öffnung nach innen, Armaturen links und eine Ablaufrinne am Fenster. Die Trennwand zum Schlafzimmer ist geschlossen.

## Einrichten

- Einen Raum im Plan oder in der Raumliste wählen. Im Möbelkatalog erscheinen passende Vorschläge zuerst. Im Sportzimmer kommen die Geräteaufstellungen und die RowErg-Funktion hinzu.
- „Raum leerräumen“ entfernt nach Bestätigung die beweglichen Objekte, deren Mittelpunkt im Raum liegt. „Rückgängig“ stellt die Einrichtung in einem Schritt wieder her. Entfernte Objekte lassen sich auch einzeln zurückholen.
- Entwürfe werden im jeweiligen Browser gespeichert. Unter „Entwürfe“ kann eine Variante angelegt werden. Eine geteilte Kopie und das gemeinsame Bearbeiten sind getrennte Optionen.

Neue Modelle und Änderungen am Gebäude erfolgen per Chat anhand von Links, Fotos, Beschreibungen oder Maßen. Die Plandaten stehen in `plan.ts`. Die Projektregeln und Prüfschritte stehen in [AGENTS.md](AGENTS.md).
