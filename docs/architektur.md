# Aufbau und Abhängigkeiten

Die Seite wird als eine HTML-Datei ausgeliefert. Der Build fügt die Quellen in definierter Reihenfolge in denselben Gültigkeitsbereich ein. Deshalb globale Namen eindeutig halten. Für TypeScript dient die Liste in `tsconfig.json` gleichzeitig als Build-Reihenfolge. JavaScript und CSS bindet `build.mjs` ein. Die Vorlage ist `planner.html`.

| Aufgabe | Quelle |
|---|---|
| Plan-ID, Kalibrierung, Räume, Wände, Öffnungen und Startpunkte | `plan.ts` |
| Raumtypen, Dachterrasse, Erstausstattung und historische Plätze | `plans/` |
| Möbelkennungen, Typen, Maßquellen, Geräte und Aufstellungen | `catalog/` |
| Raumgrenzen, Duschfläche, Startpunkt und Umrechnung | `wohnung.ts` |
| Stellflächen, Drehung, Leuchten, Einrasten und Überlappungen | `geometry/placement.ts` |
| Geräteflächen, Sicherheitsabstände und Gerätegeometrie | `room.ts`, `models/equipment/graph.ts` |
| Feste Architektur, Möbelbauteile, Oberflächen und Texturen | `models/architecture/`, `models/furniture/`, `models/materials/` |
| Gemeinsamer Raumgraph für beide 3D-Ansichten | `models.ts` |
| Grundriss, WebGL, Canvas | `rendering/architecture.js`, `symbols.js`, `view.js`, `canvas.js` |
| Plan- und Kameragesten | `interaction/plan.js`, `interaction/camera.js` |
| Shoppreise, Kaufstatus, Summen und Preisliste | `catalog/prices.ts`, `ui/prices.js`, `ui/prices.css` |
| Sporthalle als Messhilfe ohne Zugriff auf Entwürfe | `geometry/court.ts`, `ui/court.js`, `ui/court.css` |
| Bedienleiste, Tastaturbefehle und Layout | `ui/controls.js`, `ui/theme.css`, `planner.html` |
| Zustand, Bearbeitung, Anzeige und Raumwerkzeuge | `wohnung.js`, `tools.js` |
| Speichern, Migration, Varianten und Teilen | `storage/`, `sync.js` |

## Datenfluss

Eine Änderung läuft über `change`, sichert den alten Stand einmal und aktualisiert nach dem Speichern die Ansichten. Beim Ziehen gilt nur die abgeschlossene Geste als Änderung. Abbruch stellt die vorherigen Positionen wieder her. Zoom, Kamera und offene Menüs gehören nicht zum Entwurf.

Das gespeicherte Feld `k` ist der dauerhafte Katalogplatz. Im neuen Code übersetzt `slot` stabile Modellnamen in diese Plätze. `seed` bezeichnet eine konkrete Erstausstattung. Kopien erhalten keine fremde Bestandskennung. Alte Pläne werden beim Laden durch `draft` normalisiert. Der zweite Ladevorgang muss dasselbe Ergebnis liefern. Ein Entwurf darf keine Architektur einschleusen.

## Darstellung

SVG und 3D leiten ihre Geometrie aus denselben Koordinaten ab. WebGL bündelt wiederkehrende Bauteile in InstancedMesh und benutzt MeshStandardMaterial, weiche Umgebung, Sonne, Kontaktschatten und PCFSoftShadowMap. Die Detaillierung gekrümmter Flächen richtet sich nach der projizierten Größe der nächsten Gruppengrenze. Beide Geometrien werden beim Aufbau erzeugt und bei Entfernung freigegeben. Die Schwellen für das Umschalten unterscheiden sich, damit die Darstellung an der Grenze ruhig bleibt.

Bei drei langsamen Bildern in Folge sinkt die interne Auflösung vorübergehend. Nach 200 ms Ruhe wird wieder mit voller Auflösung gezeichnet. Raummaße, Zoom und Kollisionsprüfung bleiben davon unabhängig. Der Canvas-Pfad verwendet denselben Raumgraphen ohne externe Bibliothek.
