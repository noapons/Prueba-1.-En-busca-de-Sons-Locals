# Estado del proyecto

## Qué funciona
- Pentagrama 3D infinito en las **4 fases** del GDD actualizado (*Odisea Funkypunk*, *AURA*, *Historias de verano* y *La garra del diablo*), con rieles, banda del pentagrama y líneas de compás reciclándose continuamente delante de Josep.
- Generación continua e indefinida de discos enteros, notas musicales, cables rotos y vinilos rotos delante del jugador y limpieza automática por detrás sin fugas de memoria.
- Velocidad y dificultad escaladas poco a poco tanto dentro de cada fase como entre los cuatro niveles (Fase 1 *Odisea Funkypunk*: `5.8→10.2`, Fase 2 *AURA*: `6.5→11.2`, Fase 3 *Historias de verano*: `7.2→12.4`, Fase 4 *La garra del diablo*: `8.0→13.8`), con densidad moderada de obstáculos y un corredor seguro garantizado.
- **Nueva Fase 2 *AURA* (marc, Benicàssim, 6 discos, *LOSQUESABENVOLAR*)** fiel al GDD:
  - Fondo rojo escarlata con mural de pintura de cera en blanco y negro (`crearTexturaMuralCeraAura`), astro concéntrico de anillos aura y los 7 motivos artesanales de cera en blanco, negro y rojo: dibujo de niño (`ninoCera`), guitarra en una silla (`guitarraSilla`), bucles temporales (`bucleTemporal`), tornado (`tornadoCera`), notas dibujadas (`notaCera`), foto de recuerdo (`fotoRecuerdo`) y bocadillo de pensamiento (`bocadilloPensamiento`).
  - Tema visual de interfaz `.aplicacion.tema-aura` en rojo escarlata con alto contraste y compatibilidad total con los modales unificados Sons Locals.
  - Patrón musical procedural `aura` en `js/audio.js` y saludo propio en `SALUDOS_TUTORIAL` de `js/hud.js`.
- **Sincronización con el resto de cambios del GDD**:
  - Colores de notas musicales alineados exactamente por fase (`js/config.js` y aviso flotante `+1` en `js/entidades.js`): Fase 1 **rosa** (`#ec4899`), Fase 2 **rojo** (`#dc2626`), Fase 3 **amarillo** (`#eab308`) y Fase 4 **malva** (`#c084fc`).
  - Cada nota recogida reproduce ahora su tono correspondiente dentro de la **escala mayor** (Do5 → Do6) con timbre de triángulo en `audio.recogerNota()`.
  - Textos dinámicos actualizados a **4 fases** y **25 canciones** (`8 + 6 + 7 + 4` de Sanspok, marc, ANDY BBY y Linòpia).
- Renovación estética sin alterar jugabilidad:
  - **Pentagrama restaurado a su estado original**: sin línea iluminada extra; las 5 líneas del pentagrama tienen su mismo grosor, color y estilo fijo.
  - **Identidad visual oficial unificada de Sons Locals en TODO el juego** (paleta exacta de `public/assets/aistudio/Logo_814678e7.png`: `#ffdb49`, `#38b6ff` / `#0d8bd9` / `#0272b8`, `#f15e43` / `#b9361f`), logo oficial visible en cabecera, tutorial, victoria de fase, victoria final y derrota, sin alterar el archivo PNG original.
  - **Tutorial limpio** sin *«Paso 1»*, *«Paso 2»*, *«En antena»* ni *«¡Al lío en 3 pasos!»*, con el nuevo texto inicial exacto de presentación: *«Empieza la aventura en Vila-real para conocer a Sanspok y su universo de Odisea Funkypunk. Ayuda a Josep Il·lusió a recoger sus ocho canciones para completar el àlbum.»* y el texto de objetivo exacto: *«Objetivo: Caza todas las canciones de Sanspok»*.
  - **Sin bocadillo bajo el pentagrama al arrancar cada fase**: eliminado `#guia-en-juego` de `index.html` y su llamada en `js/main.js` para mantener despejada la vista del pentagrama desde el inicio de cada nivel.
  - **Hoja de mandarina en el sombrero de Josep Il·lusió**: añadida una hoja verde de mandarina con nervadura central en un solo lateral del sombrero (estilo pluma de Robin Hood) tanto en el modelo 3D (`js/jugador.js`, compartida en juego y celebración final) como en `assets/favicon.svg`, manteniendo intacta la forma del gorro y los rasgos originales del personaje.
  - **Textos de presentación actualizados**: Fase 2 (*Benicàssim*, `marc` y álbum `«AURA»`, 6 canciones que *conforman* su primer EP) y Fase 3 (*Burriana*, `ANDY BBY` y `«Historias de verano»`, 7 canciones).
  - **Pantalla de derrota radiofónica** sin *«Fin de la emisión»* ni *«Qué pena...»*, con titular *«¡Vaya, se cortó la conexión!»*, tres presentadoras tristes y trompeta triste de fallo `audio.derrota()`.
  - **Micro-bocadillo recordatorio** (`#micro-bocadillo-vida`) al perder la primera vida, sin pausar el juego, indicando *«¡Eh! Si recoges 10 notas recuperas 1 vida.»* con el sonido corto de radio `audio.toqueRadio()`.
- Victoria automática en cada nivel al alcanzar la meta de discos (`8/8`, `6/6`, `7/7` y `4/4`) y transición al siguiente nivel hasta completar la colección total (**25 discos**).
- Todos los controles (↑ / ↓ y táctil), reglas de vidas/puntos y sonidos del GDD funcionando sin cambios en hitboxes.
- **Secuencia final de 3 pantallas al completar los 4 discos (`#pantalla-victoria-final`)** manteniendo intacta la estética unificada de Sons Locals:
  - **Pantalla 1 (Felicitación del equipo)**: bocadillo de diálogo 3D con las tres integrantes de Sons Locals felicitando textualmente a Josep Il·lusió por conseguir los 4 discos de Sanspok, marc, ANDY BBY y Linòpia.
  - **Pantalla 2 (Resumen de discos y canciones)**: escena **3D animada en tiempo real** (`js/celebracion3d.js`) que reutiliza el modelo original de Josep Il·lusió (`js/jugador.js`, ahora con la hoja de mandarina en el lateral del sombrero) bailando y saltando sobre un pedestal circular azul con confeti, flanqueado simétricamente por los **4 vinilos en 3D (2 a la izquierda: Sanspok rosa y marc rojo; 2 a la derecha: ANDY BBY amarillo y Linòpia malva)**, sin leyenda de colores debajo, acompañada de 4 acordeones `<details>` desplegables con vinilo del color de cada fase, género musical y listas de canciones exactas (**25 canciones completas**): **Fase 1 · Sanspok** (*funky punk y rock psicodélico y experimental*, 8 canciones), **Fase 2 · marc** (*Cantautor / Pop*, 6 canciones), **Fase 3 · ANDY BBY** (*Urbano / Pop fresco*, 7 canciones) y **Fase 4 · Linòpia** (*Heavy Metal y Metal Sinfónico*, 4 canciones).
  - **Accesos directos a los 4 álbumes en Spotify (Pantalla 2)**: barra `.final-spotify-panel` compacta (1 fila de 4 botones en escritorio sin scroll ni recortes; cuadrícula 2×2 en móvil) que abre en pestaña nueva (`target="_blank" rel="noopener noreferrer"`) el álbum exacto de cada artista: **Sanspok** – *Odisea Funkypunk*, **marc** – *AURA*, **ANDY BBY** – *HISTORIAS DE VERANO* y **Linòpia** – *La Garra del Diablo*, manteniendo intactos los textos, la animación 3D y el diseño Sons Locals.
  - **Audio de final de concierto**: al entrar en la pantalla final tras superar la Fase 4 (si el sonido está activado), suena una **música/fanfarria de victoria con acordes cálidos combinada de forma equilibrada con la ovación de aplausos** a través de un bus con compresor suave (`audio.aplausos()` en `js/audio.js`, sin saturación ni cortes bruscos) que se detiene automáticamente al silenciar el sonido o reiniciar la aventura (`audio.detenerAplausos()`).
  - **Pantalla 3 (Agradecimiento y redes sociales)**: mensaje exacto (*«Muchas gracias por interesarte por la escena musical de Castellón. ¡Visca la música emergent a Castelló! Para más información, síguenos en nuestras redes sociales:»*), botones-enlace clicables (`target="_blank" rel="noopener noreferrer"`) a **Spotify**, **Instagram** y **TikTok** de Sons Locals, y botón para volver a empezar desde la Fase 1.
  - **Navegación fluida**: botones `Siguiente →` / `← Atrás`, puntos de progreso clicables (`1 · 2 · 3`) y teclas (`ArrowRight`, `ArrowLeft`, `Enter` / `Space` fuera de botones/enlaces/acordeones) sin interferir con el juego.
- Versión autónoma portable previa en `jugable/JUGAR.html` (nota: corresponde a una versión anterior a los últimos cambios visuales, a la nueva Fase 2 *AURA* y a la secuencia final de 3 pantallas; puede regenerarse si se va a redistribuir el ZIP).

## Decisiones técnicas
- *Historias de verano* (**ANDY BBY**) es **Fase 3** y *La garra del diablo* (**Linòpia**) es **Fase 4** (corrigiendo la errata de la pág. 5 del PDF donde se repetía «Fase 3» en prosa, siguiendo la tabla oficial de la pág. 4).
- Los dibujos de cera de *Aura* se generan en tiempo de ejecución mediante `CanvasTexture` con espacio sRGB y filtrado anisotrópico para mantener nitidez, bajo peso y cero peticiones externas.
- `js/hud.js` usa `NIVELES.length` de forma dinámica para todos los contadores de fase y gestiona la secuencia final únicamente cuando `estado.fase === FASES.VICTORIA_FINAL`.
- El encuadre del logo oficial `Logo_814678e7.png` se mantiene intacto mediante CSS (`.sons-logo-marco`).
- La escena 3D de celebración (`js/celebracion3d.js`) se inicializa de forma perezosa solo al entrar en la Pantalla 2 final, se pausa al cambiar de paso o salir de `VICTORIA_FINAL`, vuelve a renderizar de inmediato tras cada redimensionado para evitar destellos en blanco, detecta renderizado por software (SwiftShader) para no saturar la CPU, y mantiene los 4 discos separados verticalmente en el mismo plano `Z` para garantizar simetría sin solapamientos.

## Comprobaciones realizadas
- **Visual y funcional (escritorio `1280×800` y móvil `390×844` en Chromium headless)**:
  - Verificada la **barra de 4 accesos directos a Spotify en Pantalla 2**: las 4 URLs exactas de álbum de Sanspok, marc, ANDY BBY y Linòpia con `target="_blank" rel="noopener noreferrer"`, nombres completos legibles sin puntos suspensivos, tarjeta `1280×800` sin recorte (`scrollH: 597, clientH: 597`), cuadrícula 2×2 limpia en móvil `390×844` sin desbordamiento horizontal y sin tapar a Josep Il·lusió ni los 4 discos.
  - Verificados los 4 ajustes recientes: **hoja de mandarina verde** en un lateral del sombrero de Josep Il·lusió (visible tanto en el recorrido de Fase 1 como en la escena 3D final y en `assets/favicon.svg`, sin alterar el gorro ni el personaje), texto exacto **`Objetivo: Caza todas las canciones de Sanspok`** en el tutorial, ausencia total del bocadillo `#guia-en-juego` bajo el pentagrama al iniciar fase, y ejecución/parada limpia de la nueva **música de victoria con aplausos** (`audio.aplausos()` creando 275 nodos y liberándolos a `0` al detener).
  - Verificada la **escena 3D de celebración** en Pantalla 2 final: Josep Il·lusió original renderizado en 3D saltando y bailando (con la hoja en el sombrero), confeti y **4 discos simétricos (2 a la izquierda y 2 a la derecha)** con buen margen entre pares y sobre el sombrero.
  - `0` errores de consola, `npm run build` (`vite build`) y `npm run lint` (`tsc --noEmit`) correctos.
- **Comprobaciones que no se han podido realizar en este entorno**:
  - Audición física real por altavoces/auriculares de la música procedural de *AURA*, las notas en escala mayor, `audio.toqueRadio()`, `audio.derrota()` y la nueva mezcla equilibrada de música de victoria + aplausos de `audio.aplausos()`.
  - Apertura externa real de las pestañas de Spotify fuera del entorno headless.

## Errores conocidos
- Ninguno detectado hasta el momento.

## Siguiente paso
- Llegar a la Pantalla 2 final tanto en ordenador como en móvil y pulsar en los 4 botones de Spotify (**Sanspok**, **marc**, **ANDY BBY** y **Linòpia**) para confirmar que cada uno abre su álbum completo en una pestaña nueva sin cerrar ni reiniciar la partida.
