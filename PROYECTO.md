# En busca de Sons Locals

## Descripción
Videojuego arcade 3D de recorrido lateral para navegador sobre música emergente de Castellón basado en el GDD completo.

## Fases y niveles
1. **Fase 1 — «Odisea Funkypunk» (Sanspok · Vila-real)**:
   - Objetivo: reunir **8 discos** (*Flowers In My Cheeks*) en un pentagrama infinito.
   - Escenario 3D low-poly fantástico inspirado en *Alicia en el país de las maravillas* (azul claro y blanco, lema «Arriba el capital, abajo las flores», flores rosas, dinero, cucarachas, bola del mundo con trazo negro, reloj, conejo, carta de corazones, sombrero y teteras).
2. **Fase 2 — «Historias de verano» (Andy Bby · Burriana)**:
   - Objetivo: reunir **7 discos** (*FAVOS SONGS*) en un pentagrama infinito.
   - Escenario 3D low-poly mediterráneo con mar, arena, sol y elementos veraniegos (flotador, crema solar, sombrilla, pelota y chanclas).
3. **Fase 3 — «La garra del diablo» (Linòpia · Castellón)**:
   - Objetivo: reunir **4 discos** (*La garra del diablo*) en un pentagrama infinito.
   - Escenario 3D low-poly oscuro heavy metal y pirata en barco naufragando (calaveras, anclas, rayos, barco pirata, sirenas y barriles pirata).

## Características y mecánicas
- **Pentagrama infinito y condición de victoria por discos**: no hay una línea de meta fija; el pentagrama y los elementos (discos, notas, cables rotos y vinilos rotos) se generan de forma continua e indefinida hasta que Josep Il·lusió alcanza la cantidad objetivo de discos del nivel (`8`, `7` o `4`).
- **Velocidad y obstáculos progresivos (dentro y entre niveles)**: cada nivel arranca ligeramente más rápido y con mayor densidad de obstáculos que el anterior (Fase 1: `5.8→10.6`, Fase 2: `6.8→12.2`, Fase 3: `7.9→13.8`), y dentro de cada fase aumentan poco a poco la velocidad y la frecuencia de cables y vinilos rotos manteniendo siempre un corredor esquivable.
- **Josep Il·lusió** en 3D low-poly hecho con formas básicas avanzando automáticamente por el pentagrama de 5 líneas con cámara lateral.
- Controles con flechas ↑ / ↓ en teclado y deslizamiento arriba / abajo en pantalla táctil (sin salto ni ataque).
- **Equipo Sons Locals (PNJ)**: ilustración de las tres integrantes del pódcast con bocadillos de diálogo para tutorial visual, presentación de artistas, consejos y transiciones entre niveles.
- **Elementos comunes**:
  - 3 vidas iniciales (máximo 3).
  - Cable roto: −1 vida (choca una sola vez).
  - Vinilo roto: −1 disco recogido en la fase (si tiene 0, no pierde nada; choca una sola vez).
  - Notas musicales: +1 punto; cada 10 puntos recupera 1 vida si no tiene las 3.
- **Sonido procedural (Web Audio API)**: «whoosh» al cambiar de línea, toque de triángulo en notas/discos, descarga eléctrica en cables rotos (más fuerte al perder las 3 vidas), cristal rompiéndose en vinilos rotos y base musical por nivel.
- Pantalla final con toda la colección musical conseguida (19 canciones entre Sanspok, Andy Bby y Linòpia).

## Tecnologías
- HTML5 + CSS3 + JavaScript con módulos ES (`type="module"`).
- **Three.js** (`0.170.0`) cargado desde CDN (`jsDelivr`) mediante `<script type="importmap">` en `index.html`.
- Sitio web estático con rutas relativas compatible con GitHub Pages (sin React, TypeScript, npm ni servidor en el juego).
