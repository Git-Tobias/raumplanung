# Raumplaner

[Wohnung 08 öffnen](https://git-tobias.github.io/raumplanung/)

Der Raumplaner zeigt sechs Innenräume und die Dachterrasse im ersten Obergeschoss. Im Grundriss lassen sich Abstände messen und Möbel verschieben. Die 3D-Ansicht und der Rundgang verwenden dieselben Positionen und Maße.

## Wie genau ist der Plan?

Grundriss, Einrichtung und Außenflächen verwenden einen gemeinsamen Maßstab. Im Plan entsprechen 83 Zeichnungseinheiten einem Meter. Das Modell speichert Möbelmaße in Zentimetern und rechnet sie für 3D in Meter um. Im Ausdruck bei 100 % lässt sich der Maßstab mit der eingezeichneten Meterstrecke prüfen.

Die Vorlage nennt insgesamt 76,74 m² für die Innenräume. Die Flächen von Wohnraum, Sportzimmer und Bad dienen zur Kalibrierung. Die Raumangaben stammen aus der Vorlage. Gezeichnete Wandkanten und Türnischen können davon abweichen. Maße ohne Aufmaß oder bestätigte Produktdaten bleiben Näherungen.

Für die Dachterrasse wurden zwei nordorientierte Luftbilder an der Hausfassade ausgerichtet. Die Hauptfläche des Decks misst im Modell rund 9,60 × 4,25 m. Einschließlich des Rücksprungs an der Wohnzimmertür ergeben sich etwa 43,4 m². Der bepflanzte Schotterstreifen zählt separat und bleibt frei. Die Außenmaße, die Ausführung des Geländers, der Belag und die Sitzgruppe sind geschätzt. Vor einer passgenauen Bestellung die entscheidenden Abstände vor Ort messen.

Im Bad bleibt das Außenfenster erhalten. Die bodengleiche Dusche davor nutzt im Modell die volle Raumbreite von rund 139 cm. Vom Eingang aus liegt die Glastür rechts. Angenommen sind 90 cm Tiefe, eine 200 cm hohe Abtrennung mit 66 cm breiter Tür, Öffnung nach innen, Armaturen links und eine Ablaufrinne am Fenster. Die Trennwand zum Schlafzimmer ist geschlossen.

## Einrichten

Unter **Ganze Wohnung → Details → Standard wiederherstellen** lädt der aktuelle Entwurf nach Bestätigung die zuletzt veröffentlichte Einrichtung samt Sportzimmer, Terrasse und Licht. Die im Chat abgestimmten Möbel und Positionen bilden den Standard. Eigene Änderungen im Browser bleiben davon getrennt. „Rückgängig“ holt den vorherigen Stand in einem Schritt zurück. Für eine dauerhafte Sicherung vorher unter „Entwürfe“ eine Kopie anlegen.

- Mit dem Mausrad oder zwei Fingern direkt über einem Objekt zoomen. Alternativ + und − verwenden. Auf freier Fläche ziehen oder mit zwei Fingern verschieben. ◎ zeigt wieder den ganzen Raum oder die ganze Wohnung.
- „Begehen“ startet in der Mitte des vergrößerten Ausschnitts. Bei Hindernissen sucht der Planer in der Nähe einen freien Platz. Ohne Zoom gilt der gewohnte Raumstart. Der Ausdruck zeigt immer den vollständigen Grundriss.
- Alte Beispielmöbel entfallen aus „Entfernte Objekte“. Eigene Möbel lassen sich weiterhin wiederherstellen.
- Einen Raum im Plan oder in der Raumliste wählen. Im Möbelkatalog erscheinen passende Vorschläge zuerst. Im Sportzimmer kommen die Geräteaufstellungen und die RowErg-Funktion hinzu.
- „Raum leerräumen“ entfernt nach Bestätigung die beweglichen Objekte, deren Mittelpunkt im Raum liegt. „Rückgängig“ stellt die Einrichtung in einem Schritt wieder her. Entfernte Objekte lassen sich auch einzeln zurückholen.
- Entwürfe werden im jeweiligen Browser gespeichert. Unter „Entwürfe“ kann eine Variante angelegt werden. Eine geteilte Kopie und das gemeinsame Bearbeiten sind getrennte Optionen.

Neue Modelle und Änderungen am Gebäude erfolgen per Chat anhand von Links, Fotos, Beschreibungen oder Maßen. Die Plandaten stehen in `plan.ts`. Die Projektregeln und Prüfschritte stehen in [AGENTS.md](AGENTS.md).

## Preise und Einkaufsliste

Öffne **Preise** und wähle die ganze Wohnung oder einen Raum. Die Filter **Alle**, **Noch kaufen** und **Vorhanden** ändern die Liste. Die Summe oben gilt immer für alle offenen Käufe im gewählten Bereich.

- Anfangs gilt jedes Stück als vorhanden. Schalte **Noch kaufen** in der Liste oder in den Möbeldetails ein. Erst dann erscheint der Preis und zählt zur Summe. Nach dem Kauf schaltest du wieder aus. Der Betrag bleibt gespeichert.
- Tippe auf den Preis, um ihn zu ändern. Eine eigene Angabe hat Vorrang. Speichere das Feld leer, um wieder den hinterlegten Shoppreis zu nutzen. Frühere Shoppreise sind Richtwerte. Bei **Preis ergänzen** fehlt ein Betrag, den die Summe noch nicht enthält.
- Preisangaben aus Produktlinks oder Recherchen werden bei der Modellpflege im Chat hinterlegt. Links im Planer sind Notizen. Kopierlinks, Exporte und gemeinsame Entwürfe enthalten auch ausgeblendete eigene Preise.

## Bedienung am Handy und am Rechner

Tippe ein Möbelstück an. Unter dem Plan erscheinen Name, Maße, Drehen, Kopieren und Entfernen. Mit dem Kreuz hebst du die Auswahl auf. Für Maße, Farbe, Position und Preis öffnest du auf kleinen Bildschirmen **Details**. Am Rechner lässt sich der rechte Bereich über das Kreuz ausblenden und über **Details** wieder einblenden.

Im Sportzimmer kannst du den RowErg direkt im Plan aufbauen oder zerlegen. Bei ausgewählten Tischleuchten lässt sich das Licht schalten. Am runden Homary-Tisch kannst du das Tablett öffnen und schließen. Das Kontextmenü erreichst du am Rechner per Rechtsklick auf das Objekt.

| Taste | Aktion |
|---|---|
| R | Auswahl um 90° drehen |
| M | Messung ein- oder ausschalten |
| Strg oder Cmd + D | Möbel kopieren |
| Entf | Ausgewähltes Objekt entfernen |
| Strg oder Cmd + Z | Rückgängig |
| Esc | Menü schließen, Vollbild verlassen oder Auswahl aufheben |
| WASD oder Pfeiltasten | Im Rundgang bewegen |

## Entwicklung

[Architektur](docs/architektur.md) · [Gestaltung](docs/design.md) · [Modelle ergänzen](docs/modellierung.md) · [Entscheidungen](docs/entscheidungen.md) · [Fehlerlog](docs/fehlerlog.md) · [Prüfung](docs/pruefung.md)

## Sporthalle

[Interaktive Sporthalle öffnen](https://git-tobias.github.io/raumplanung/#sporthalle) oder unter Details „Sporthalle · Abstände messen“ wählen. Zwei Linien antippen, für freie Messpunkte den Linienfang ausschalten. „Überlagern“ einschalten und weitere Sportarten wählen. Die Messbeispiele beziehen sich auf das zuletzt eingeblendete Feld. Der Dialog ändert keinen Wohnungsentwurf.

Die Grafik zeigt die wichtigsten Spielmarkierungen als Nennmaße, keine Ausführungszeichnung. Maßquellen sind die Spielregeln von [IHF](https://www.ihf.info/sites/default/files/2025-07/09A%20-%20Rules%20of%20the%20Game_Indoor%20Handball_E.pdf), [FIBA](https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2024-v10a.pdf), [FIVB](https://www.fivb.com/wp-content/uploads/2025/01/FIVB-Volleyball_Rules2025_2028-EN-v05.pdf), [Badminton](https://www.bmhs.de/bm/files/Regelposter-Badminton.pdf), [Futsal](https://assets.dfb.de/uploads/000/341/436/original_Futsal_Laws_of_the_Game_2026-2027_EN.pdf) und [FIH](https://www.fih.hockey/static-assets/pdf/04_2026-11-10_fih_rules_of_indoor_hockey_2027_clean.pdf). Hallenfußball nutzt beispielhaft Handballmarkierungen. Die gemeinsame Mittellage, 45 × 27 m Hallengröße und Farben sind Annahmen.
