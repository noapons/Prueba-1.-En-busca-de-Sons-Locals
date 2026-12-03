# Estado del proyecto

## Qué funciona
- Conversión completa a **3D low-poly con Three.js (`0.170.0`)** mediante `<script type="importmap">` desde CDN, manteniendo intactas las reglas, controles y el Nivel 1 «Odisea Funkypunk» (Sanspok).
- Escenario 3D en azul claro y blanco con iluminación de estudio (`RoomEnvironment`), pentagrama 3D de 5 rieles horizontales con resaltado suave en la línea activa de Josep, compases instanciados y meta final 3D.
- Los 9 motivos decorativos inspirados en *Alicia en el país de las maravillas* (flores rosas, dinero, cucarachas, bola del mundo con anillos negros, relojes, conejo, carta de corazones, sombrero y teteras) modelados en 3D low-poly en el fondo con paralaje continuo para no confundirse con obstáculos.
- Josep Il·lusió en 3D low-poly hecho con formas básicas (mandarina, gafas, gran bigote, bastón, sombrero teatral y piernas animadas) avanzando automáticamente sobre `z = 0` y cambiando entre las 5 líneas con ↑ / ↓ o deslizamiento táctil.
- Discos (8), notas (+1 punto, +1 vida cada 10 hasta 3), cables rotos (−1 vida) y vinilos rotos (−1 disco recogido) centrados en cada riel (`z = 0`) con colisiones de un solo golpe alineadas exactamente con lo visible en pantalla.
- Pacing seguro para WebGL por software (`afterDraw`) y `requestAnimationFrame` en GPU.

## Decisiones técnicas
- Se coloca a Josep, los 5 rieles del pentagrama, los obstáculos y los coleccionables en el plano `z = 0` con espaciado vertical amplio (`2.05` unidades entre líneas) y cámara lateral de seguimiento, de modo que la lectura de línea y los choques coincidan exactamente con lo que se ve en pantalla.
- Se elimina `backdrop-filter` de las pantallas superpuestas sobre WebGL para evitar bloqueos de renderizado en navegadores sin aceleración por hardware.
- Se configura `vite.config.ts` para tratar `three` y `three/addons/*` como externos apuntando a la misma CDN fija (`0.170.0`) durante el entorno de vista previa/compilación, manteniendo intacta la carga estática por import map para GitHub Pages.

## Errores conocidos
- Ninguno detectado hasta el momento.

## Siguiente paso
- Probar la partida en la vista previa comprobando fluidez visual, claridad de las 5 líneas y ausencia de errores en consola.
