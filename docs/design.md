# Bedienung und Gestaltung

Der Plan bleibt beim Bearbeiten sichtbar. Raumwahl und Ansichten stehen oberhalb, die ausgewählte Einrichtung und ihre direkten Aktionen unterhalb der Arbeitsfläche. Die Hauptfarbe kennzeichnet Hinzufügen und aktive Zustände. Rote Schrift ist dem Entfernen und Warnungen vorbehalten. Text oder Symbol vermitteln die Bedeutung auch ohne Farbe.

- Bis 980 CSS-Pixel öffnet „Details“ die Eigenschaften über dem Plan. Die Fläche dahinter akzeptiert währenddessen keine Eingaben. Oberhalb dieser Breite lässt sich der rechte Bereich einklappen.
- Im Hochformat bis 710 Pixel bekommt der Ansichtswechsel eine eigene Zeile. Im niedrigen Querformat teilen sich Navigation und Kopfzeile den verfügbaren Platz. Sichere Bildschirmränder berücksichtigen.
- Mindestens 44 CSS-Pixel Höhe für Aktionen vorsehen. Auf schmalen Geräten Symbole mit zugänglicher Beschriftung verwenden. Tastaturfokus sichtbar halten und reduzierte Bewegung respektieren.
- Maße, Abstände und Farben der Oberfläche in `ui/theme.css` pflegen. Dieselbe Aktion per Touch, Klick, Rechtsklick und Kürzel auslösen. Keine separaten Datenänderungen in Menüs.
- In der Gesamtansicht Räume und globale Funktionen zeigen. Im Raum nur die zugehörigen Objekte, Kosten und Aufstellungen anbieten. Gerätefunktionen bleiben dem Sportzimmer vorbehalten.
- Ein Finger bewegt das Objekt, zwei Finger steuern den Bildausschnitt. Den Wechsel während einer Geste prüfen. Im Rundgang müssen Gehen und Umschauen gleichzeitig möglich sein.
- Direkte Aktionen wie Drehen und Kopieren dürfen kein Scrollen erfordern. Eingabefelder und Dialoge haben Vorrang vor Kürzeln. Die Detailansicht enthält selten benötigte Einstellungen und Bestätigungen.
