# Estado del proyecto

## Qué funciona
- Pentagrama 3D infinito en las 3 fases (*Odisea Funkypunk*, *Historias de verano* y *La garra del diablo*), con rieles, banda del pentagrama y líneas de compás reciclándose continuamente delante de Josep.
- Generación continua e indefinida de discos enteros, notas musicales, cables rotos y vinilos rotos delante del jugador y limpieza automática por detrás sin fugas de memoria.
- Velocidad y dificultad escaladas poco a poco tanto dentro de cada fase como entre los tres niveles (Fase 1: `5.8→10.6`, Fase 2: `6.8→12.2`, Fase 3: `7.9→13.8`), con densidad moderada de obstáculos y un corredor seguro garantizado.
- Renovación estética sin alterar jugabilidad ni archivos de configuración/lógica:
  - Tutorial inicial dividido en 2 pasos secuenciales dentro de `#pantalla-inicio` manteniendo la paleta Sons Locals (amarillo predominante, azul y naranja) con textos en negro:
    1. Paso 1 (`#tutorial-paso-1`): bienvenida y presentación del nivel junto al botón **Continuar**.
    2. Paso 2 (`#tutorial-paso-2`): pantalla de controles visuales con texto mínimo e iconos propios de los elementos reales del juego (Josep sobre pentagrama de 5 líneas con `↑`/`↓` y deslizar, discos enteros para la meta, nota musical `+1` / `×10 = +1 vida`, cable roto `-1 vida` y vinilo roto `-1 disco`).
  - Avatares del equipo Sons Locals inspirados directamente en la foto de referencia adjunta en ambiente de estudio de radio con micrófonos, auriculares y notas musicales (`src/assets/images/equipo_sons_locals_radio_1797356375913.jpg` y respaldo vectorial en `assets/equipo-sons-locals.svg`).
  - Decorados 3D de fondo considerablemente más grandes, detallados y con paletas saturadas e iluminación reforzada por artista (Sanspok Alicia-funkpunk, Andy Bby costa mediterránea con palmeras y olas animadas, Linòpia heavy metal pirata con vela calavera y garra del diablo) situados detrás del pentagrama sin interferir en el primer plano jugable.
- Victoria automática en cada nivel al alcanzar la meta de discos (`8/8`, `7/7` y `4/4`) y transición al siguiente nivel hasta completar la colección total (19 discos).
- Todos los controles (↑ / ↓ y táctil), reglas de vidas/puntos, sonidos del GDD y guía de Equipo Sons Locals funcionando sin cambios en hitboxes ni velocidades.
- Pantalla y efecto de derrota (Game Over) rediseñados con identidad visual Sons Locals:
  - Eliminado por completo el efecto visual y sonoro de electrocutado al perder la última vida (`js/audio.js` y `js/main.js`).
  - Nueva escena `#pantalla-derrota` protagonizada por las tres presentadoras del programa de radio con expresión triste frente a los micrófonos (`src/assets/images/equipo_sons_locals_derrota_1797356788464.jpg` y respaldo `assets/equipo-sons-locals-derrota.svg`), manteniendo la paleta amarillo, azul y naranja con textos en negro y botón de reintento (`#btn-reintentar-derrota`).
  - Nuevo sonido cómico sintetizado de trompeta triste de fallo («wah-wah-wah-waaaah» en 4 notas descendentes con filtro wah y vibrato final) en `audio.derrota()`.

## Decisiones técnicas
- Todo el refuerzo de iluminación, saturación y escala/detalle de los decorados se encapsuló en `js/escena.js`, dejando intactos `js/config.js`, `js/entidades.js`, `js/jugador.js`, `js/controles.js`, `js/estado.js`.
- La transición entre Paso 1 y Paso 2 del tutorial se gestiona únicamente en la interfaz (`js/hud.js` + `index.html` + `css/estilos.css`) sin modificar la lógica jugable ni las transiciones entre fases.
- Al llegar a 0 vidas en `js/main.js`, se detiene el parpadeo de herida de Josep Il·lusió para evitar el efecto visual de electrocución mientras se reproduce `audio.derrota()` (trompeta triste) y se muestra `#pantalla-derrota`.

## Errores conocidos
- Ninguno detectado hasta el momento.

## Siguiente paso
- Perder las 3 vidas en una fase para comprobar que no suena ni se muestra efecto de electrocutado, aparece la pantalla de Game Over Sons Locals con las tres chicas tristes, suena la trompeta triste («wah-wah-wah-waaaah») y el botón **Volver a intentarlo** reinicia correctamente la fase.

