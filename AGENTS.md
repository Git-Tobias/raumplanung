# Raumplaner

## Auftrag und Veröffentlichung

- Änderungen am Gebäude, Austausch des Grundrisses, neue Modelle und Katalogerweiterungen erfolgen ausschließlich per Chat. Als Vorlage dienen Link, Foto, Skizze, Maße oder Beschreibung. Kein Bauteil-Editor, Modellgenerator, URL-Importer oder Grundrisswechsel in der Weboberfläche. Die vorhandene Möbelplanung bleibt nutzbar. Produktlinks im Entwurf sind nur Metadaten.
- Nach beauftragten Änderungen den aktuellen Stand von Git-Tobias/raumplanung prüfen, relevante Quellen und Regeln aktualisieren, testen, index.html mit node build.mjs erzeugen und alles zusammen auf main veröffentlichen. Ausnahme bei ausdrücklichem Wunsch nach lokalem Entwurf. Keine parallele Website anlegen. GitHub Pages unter https://git-tobias.github.io/raumplanung/ und den zugehörigen Build prüfen. Stand, Annahmen und offene Prüfungen knapp melden. Keine persönlichen Entwürfe, Zugangsdaten oder Eingabefotos hochladen.
- index.html ist der einzige Einstieg, wohnung.html leitet weiter. Generierte Datei nie von Hand bearbeiten. Bestehende Änderungen respektieren, jeweils nur betroffene Dateien ändern und Vorhandenes wiederverwenden.
- Entwürfe bleiben im Browser ohne Profilwahl. Alte Speicherstände, Varianten, Rückgängig, Kopierlinks, Rundgang und Offline-Ansicht erhalten. Nur ausdrücklich geteilte Entwürfe synchronisieren.

## Maßstab und Raumfunktionen

- Maßstabstreue ist verbindlich für Grundriss, Außenflächen, sämtliche Möbel, Geräte und spätere Ergänzungen. Ein gemeinsamer Umrechnungsfaktor für beide Planachsen. Katalogmaße, Messwerkzeug, Fangraster und physische Abstände in Zentimetern, 3D in Metern. In allen Ansichten dieselbe Drehmitte und Stellfläche verwenden. Keine optische Größenkorrektur zugunsten einer schöneren Darstellung. Maßstab im Druck mit einer Kontrollstrecke prüfen.
- Bestätigte Maße und Herstellerdaten übernehmen. Schätzungen aus der Vorlage oder aus Fotos klar kennzeichnen. Bei einem neuen Grundriss zuerst Referenzmaße und Ausrichtung prüfen, Maßstab einmal in plan.ts festlegen und mit unabhängigen Strecken oder Flächen kontrollieren. Widersprüche offenlegen. Ein maßstäbliches Modell ersetzt kein Aufmaß.
- In Wohnung 08 bleibt die schmale Wand zwischen Wohnraum und Flur bis zum großen Durchgang durchgehend geschlossen. Die Wohnzimmertür öffnet zur Dachterrasse im 1. OG. Schotter und Pflanzengruppen gehören zur Darstellung, die Stellfläche endet am Schotter. Die braune Fläche dahinter liegt außerhalb. Die aus zwei nordorientierten Luftbildern geschätzten Außenmaße nur bei neuen Angaben präzisieren.
- Die Gesamtansicht zeigt die Raumwahl und wohnungsweite Funktionen. Raumvorschläge, Kosten, Objektauswahl und Leerräumen beziehen sich auf den gewählten Raum. RowErg, Geräte hinzufügen und Aufstellungen nur bei ausgewähltem Sportzimmer. Das Leerräumen nach Bestätigung als einen rückgängig machbaren Schritt ausführen. Zuordnung nach Objektmitte. Feste Bauteile, Bepflanzung auf dem Schotter und andere Räume bleiben unverändert.

## Qualitätsmaßstab

- Für jede neue und überarbeitete Einrichtung sowie Architektur gilt die Detailtiefe der Sportgeräte in room.ts. Bei Links die konkrete Variante und Abmessungen an der Quelle prüfen, bei Bildern mehrere Ansichten auswerten. Bestätigte Maße haben Vorrang. Unklare entscheidende Maße erfragen, andere Annahmen und Maßquellen in den Projektdaten dokumentieren und kenntlich machen. Keine scheinpräzisen Herstellerangaben.
- Erkennbare Silhouette und maßstäbliche Proportionen aus allen Richtungen. Funktionsteile, Verbindungen, Fugen, Kanten, Standfüße, Griffe, Polster, Beschläge und materialgerechte Farben ausarbeiten, soweit für das Produkt sinnvoll. Kein Platzhalterquader für ein konkretes Produkt. Passendes detailliertes Grundrisssymbol mit gleicher Orientierung, Abmessung und Drehmitte. Stellfläche, Bedienraum, Durchgänge und Kollisionen prüfen.
- Wandanschlüsse, Sockel, Laibungen, Fensterscheiben und -bänke, Türrahmen, Türschwenkbereiche und Bodenübergänge durchgängig modellieren. Die Angabe des Nutzers geht der Zeichnung vor. In Wohnung 08 ist die Trennwand zwischen Bad und Schlafzimmer durchgehend geschlossen, ohne Fenster oder Tür. Beide Räume bleiben vom Flur erreichbar.
- Die bodengleiche Dusche am Außenfenster des Bads ist ein fester Einbau. Vom Badeingang aus liegt das feste Glasfeld links und der Zugang rechts. Beim Leerräumen erhalten und die Duschfläche bei der Möbelplanung freihalten. Abmessungen, Türanschlag, Öffnungsrichtung und Ausstattung sind Annahmen bis zur Bestätigung.
- Mobile First, besonders iPhone/Safari. TypeScript strict für Modell und Plandaten. 1 Einheit im 3D-Graph = 1 m, Y oben. Logik, Raumgraph, Maße, einfache Kollisionsboxen, Snapping und 2D von Three.js/WebGL trennen. Materialien, Geometrien und Texturen wiederverwenden, InstancedMesh für Wiederholungen, Ressourcen mit dispose() freigeben. Änderungen bedarfsgesteuert rendern. Dezente Fasen, MeshStandardMaterial, passende Maps, Kontaktschatten, weiches HDRI, Sonnenlicht und PCFSoftShadowMap mit abgestimmtem Bias.

## Änderungen und Prüfung

- plan.ts enthält den aktiven Plan samt Maßstab, Zonen, Startpunkten, Öffnungen und Erstausstattung. Änderungen desselben Plans behalten seine Kennung. Bei einem anderen Grundriss eine eigene Kennung und eigene Speicherplätze verwenden. Alte Varianten nicht überschreiben. Grundrissdaten kommen aus dem Code, Entwürfe liefern Einrichtung und Beleuchtung. Für bestehende Grundrisse neue Katalogpositionen anhängen, nie bestehende Indizes umsortieren. Neue fest platzierte Modelle mit stabiler Kennung in Bestandsentwürfe übernehmen, ohne lokale Änderungen zu überschreiben.
- wohnung.ts enthält den Katalog und die Planlogik, models.ts die Möbelgeometrie, room.ts die Geräte, symbols.js die Grundrissgrafik. Ansicht und Eingabe in planner.html, wohnung.js, tools.js, view.js und canvas.js, Austausch in sync.js. Bei Moduländerungen build.mjs und tsconfig.json synchron halten.
- tsc -p tsconfig.json, node build.mjs und node test.cjs ausführen. Regressionstests ergänzen. Grundriss einschließlich Drehung, 3D mit beiden Wandhöhen, Rundgang, Handybedienung, Canvas-Fallback, Speicherung und Links kontrollieren. Leistung bei Bewegung und im Leerlauf prüfen. Bei fehlender Prüfmöglichkeit benennen, was ungetestet ist.

## Oberflächen in Wohnung 08

- Die sechs Innenaufnahmen dienen allein als Vorlage für feste Bauteile. Keine Fotos, Personen, Dekoration oder Möbel daraus übernehmen. Sportzimmer samt Fenster, Boden, Wänden und Ausstattung aussparen.
- In der Standardansicht verlaufen die Dielen längs zur Terrasse. Flur und Schlafzimmer sind in diesem Stil angenähert. Der anthrazitfarbene Küchenbelag, die gläserne Rückwand, Heizkörper und der Stahlträger bleiben beim Leerräumen erhalten. Badbelag und Deck bleiben eigenständig. Oberflächenwahl und Kennungen der gespeicherten Varianten beibehalten.
- Die Maße der fotografierten Details und Farbtöne sind Schätzungen. Bei weiteren Aufnahmen die Zuordnung in plan.ts und alle Darstellungen gemeinsam prüfen.

- Teppiche sind bewegliche Einrichtungsgegenstände unter den Möbeln. Kollisionen mit Möbeln unterdrücken, Wände und Türbereiche weiter prüfen. Kibek Bodensee (2127760017) einmalig als entfernbaren Teppich im Wohnbereich ergänzen.
- Der runde Homary 12774 ersetzt den unveränderten Beispiel-Couchtisch auf dem Kibek. Maßzeichnung Ø 60 × 40 cm. Das Tablett schwenkt um den seitlichen Zapfen, der Öffnungswinkel ist geschätzt. Eigene Möbel und entfernte Modelle beim Laden erhalten.
- Westwing Melva (DEQ23WES84556-200415) in Webstoff Off-White, 238 × 101 × 75 cm. Die beiden gepolsterten Module bilden zusammen einen Dreisitzer. Nur das unveränderte Beispielsofa samt Verlängerung ablösen. Bei belegtem Platz die Melva im Archiv bereithalten.
- noo.ma Ande FUR1087 in Frosty Blue neben der Melva. Tiefe 40,8 cm laut Maßzeichnung. Platte auf 55 cm, seitliches Rohr bis 57 cm. Beim Drehen den Rohrüberstand mitführen.
