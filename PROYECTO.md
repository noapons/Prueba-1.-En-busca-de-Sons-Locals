# En busca de Sons Locals

## Descripción
Videojuego arcade 3D de recorrido lateral para navegador sobre música emergente de Castellón.
**Versión 1 jugable**: únicamente el Nivel 1, **«Odisea Funkypunk»**, de la artista **Sanspok**.

## Características
- Escenario 3D low-poly con cámara lateral siguiendo a Josep y pentagrama de 5 líneas con rieles 3D.
- Mundo fantástico en azul claro y blanco inspirado en *Alicia en el país de las maravillas* con diseños propios en 3D low-poly (flores rosas, dinero, cucarachas, bola del mundo con trazo negro, relojes, conejo, carta de corazones, sombrero y teteras) exclusivamente decorativos en el fondo.
- **Josep Il·lusió** en 3D low-poly hecho con formas básicas (mandarina señor mayor con gafas, gran bigote, bastón y sombrero teatral) con animación al avanzar, limitado estrictamente a las 5 líneas.
- Controles con flechas ↑ / ↓ y deslizamiento táctil arriba / abajo (sin salto ni ataque).
- Velocidad progresiva a lo largo del nivel.
- **Coleccionables y obstáculos en 3D low-poly**:
  - 8 discos enteros de Sanspok (`x/8` en el HUD).
  - Notas musicales: +1 punto; cada 10 puntos recupera 1 vida (máximo 3).
  - Cable roto: −1 vida (choca una sola vez).
  - Vinilo roto: −1 disco recogido (si tiene 0, no pierde nada; choca una sola vez).
- Meta final en 3D: solo completa el nivel si se alcanzan los 8 discos. Si las vidas llegan a 0: pantalla «Has perdido» con botón para reintentar.

## Tecnologías
- HTML5 + CSS3 + JavaScript con módulos ES (`type="module"`).
- **Three.js** (`0.170.0`) cargado desde CDN (`jsDelivr`) mediante `<script type="importmap">` en `index.html`, sin librerías adicionales, sin React ni TypeScript en el juego.
- Web Audio API para efectos sonoros procedurales.
- Sitio web estático con rutas relativas compatible con GitHub Pages.

## Estructura del proyecto
- `index.html` — Entrada principal estática en la raíz; define el import map de Three.js (`0.170.0`) y carga `css/estilos.css` y `js/main.js`.
- `css/estilos.css` — Estilos de HUD, contenedor WebGL, avisos flotantes y modales en azul claro y blanco.
- `js/config.js` — Todos los valores ajustables (velocidades, cámara, vida, daño, distancias, cantidades y colores).
- `js/estado.js` — Estado central de la partida y fases (`inicio`, `jugando`, `victoria`, `incompleto`, `derrota`).
- `js/escena.js` — Escena Three.js, iluminación PBR (`RoomEnvironment`), pentagrama 3D de 5 líneas, meta y decoraciones low-poly en paralaje.
- `js/jugador.js` — Modelo 3D low-poly, animación de marcha y movimiento por líneas de Josep Il·lusió.
- `js/entidades.js` — Generación del nivel, mallas 3D low-poly y colisiones de un solo golpe alineadas con el plano del pentagrama (`z = 0`).
- `js/controles.js` — Lectura de teclado (↑/↓) y gestos táctiles (deslizar arriba/abajo).
- `js/audio.js` — Efectos sonoros sintetizados con Web Audio API.
- `js/hud.js` — Actualización de interfaz, avisos flotantes y pantallas superpuestas.
- `js/main.js` — Bucle principal 3D, cámara lateral, detección de WebGL por software y coordinación de módulos.
- `assets/` — Iconos SVG (`favicon.svg`, `disco-sanspok.svg`).

## Reglas técnicas del proyecto
- HTML, CSS y JavaScript con módulos ES. **Three.js para el 3D**, cargado desde CDN con import map y versión fija.
- Sitio web estático: sin React, TypeScript, npm, servidor ni compilación en el código del juego.
- `index.html`, en la raíz, carga directamente `css/estilos.css` y `js/main.js`. Rutas relativas, compatibles con GitHub Pages.
- Código organizado en módulos dentro de `js/`; recursos en `assets/`.
- Todos los valores ajustables van en `js/config.js`.
- Mantener `PROYECTO.md` y `ESTADO.md` actualizados.
- Sin claves de API ni funciones de Gemini dentro del juego.
- Sin sistemas no solicitados (ni inventario, ni diálogos, ni más niveles).
