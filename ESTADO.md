# Estado del proyecto

## Qué funciona
- Pentagrama 3D infinito en las 3 fases (*Odisea Funkypunk*, *Historias de verano* y *La garra del diablo*), con rieles, banda del pentagrama y líneas de compás reciclándose continuamente delante de Josep.
- Generación continua e indefinida de discos enteros, notas musicales, cables rotos y vinilos rotos delante del jugador y limpieza automática por detrás sin fugas de memoria.
- Victoria automática en cada nivel al alcanzar la meta de discos (`8/8`, `7/7` y `4/4`) y transición al siguiente nivel hasta completar la colección total (19 discos).
- Velocidad progresiva que aumenta de forma gradual y constante tanto con la distancia recorrida como con cada disco recogido.
- Todos los controles (↑ / ↓ y táctil), reglas de vidas/puntos, sonidos del GDD y guía de Equipo Sons Locals funcionando.

## Decisiones técnicas
- Se eliminó la meta fija al final del recorrido (`distanciaMeta` y pantalla `incompleto`): si el jugador deja pasar un disco o pierde uno con un vinilo roto, el pentagrama sigue generando discos nuevos hasta alcanzar el objetivo o perder las 3 vidas.
- En `js/entidades.js` se comparten todas las geometrías y materiales de las entidades dentro de cada nivel para que la creación y limpieza infinita de mallas mantenga un rendimiento estable a 60 fps.

## Errores conocidos
- Ninguno detectado hasta el momento.

## Siguiente paso
- Probar una partida continua comprobando la aparición constante de discos, el incremento progresivo de velocidad al avanzar/recoger discos y la transición al completar los 8 discos de la Fase 1.
