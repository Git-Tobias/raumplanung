# Raumplaner

- Git-Tobias/raumplanung veröffentlicht index.html aus main unter https://git-tobias.github.io/raumplanung/. Bei Veröffentlichung Live-Version prüfen.
- Modell in room.ts, WebGL in view.js, Bedienung und Canvas-Fallback in index.html (lokale Arbeitskopie Homegym.html). Generierte Blöcke nie direkt ändern. Prüfen mit tsc -p tsconfig.json, node build.mjs und node test.cjs.
- Beide Profile, alte Speicherstände und Offline-Betrieb erhalten. Wechsel, Neuladen und alle Ansichten testen.

- Nur relevanten Code lesen und gezielt ändern. Bestehendes wiederverwenden. Betroffene Funktionen prüfen. Ergebnis und offene Punkte knapp nennen, keinen Code wiederholen.
- Mobile First, besonders iPhone/Safari. TypeScript strict für Raumobjekte, Maße und Materialien. 1 Einheit = 1 m, Y oben.
- Zustand, Raumgraph, 2D/3D-Mathematik und Snapping strikt von Three.js/WebGL trennen. Einfache Bounding Boxes für Raycasting, Snapping und Kollisionen.
- Geometrien und Materialien cachen, nie im Renderloop oder bei Re-Renders erzeugen. Wiederholungen mit InstancedMesh. Ungenutzte Geometrien, Materialien und Texturen per dispose() freigeben. Im Leerlauf nur bei Änderungen rendern.
- Dezente Fasen, Sockelleisten, Fensterbänke und zurückgesetzte Türrahmen. PBR mit MeshStandardMaterial und realistischen Maps. Kontaktschatten/AO, weiches HDRI, gerichtetes Sonnenlicht mit PCFSoftShadowMap und abgestimmtem Bias.
