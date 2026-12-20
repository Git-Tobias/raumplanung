# Raumplaner

- Git-Tobias/raumplanung veröffentlicht index.html aus main unter https://git-tobias.github.io/raumplanung/. Bei Veröffentlichung Live-Version prüfen.
- Ein Einstieg über index.html, wohnung.html leitet weiter. Nur planner.html, room.ts, wohnung.ts, view.js, canvas.js, wohnung.js, tools.js und sync.js ändern, index.html mit node build.mjs erzeugen. tsc -p tsconfig.json und node test.cjs prüfen.
- Lokale Entwürfe ohne Profilwahl. Alte Speicherstände migrieren. Nur explizit geteilte Entwürfe synchronisieren. Rundgang, Links, Varianten und Offline-Modus erhalten.

- Nur relevanten Code lesen und gezielt ändern. Bestehendes wiederverwenden. Betroffene Funktionen prüfen. Ergebnis und offene Punkte knapp nennen, keinen Code wiederholen.
- Mobile First, besonders iPhone/Safari. TypeScript strict für Raumobjekte, Maße und Materialien. 1 Einheit = 1 m, Y oben.
- Zustand, Raumgraph, 2D/3D-Mathematik und Snapping strikt von Three.js/WebGL trennen. Einfache Bounding Boxes für Raycasting, Snapping und Kollisionen.
- Geometrien und Materialien cachen, nie im Renderloop oder bei Re-Renders erzeugen. Wiederholungen mit InstancedMesh. Ungenutzte Geometrien, Materialien und Texturen per dispose() freigeben. Im Leerlauf nur bei Änderungen rendern.
- Dezente Fasen, Sockelleisten, Fensterbänke und zurückgesetzte Türrahmen. PBR mit MeshStandardMaterial und realistischen Maps. Kontaktschatten/AO, weiches HDRI, gerichtetes Sonnenlicht mit PCFSoftShadowMap und abgestimmtem Bias.
