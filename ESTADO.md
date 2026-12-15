# Estado del proyecto

## Qué funciona
- Pentagrama 3D infinito en las 3 fases (*Odisea Funkypunk*, *Historias de verano* y *La garra del diablo*), con rieles, banda del pentagrama y líneas de compás reciclándose continuamente delante de Josep.
- Generación continua e indefinida de discos enteros, notas musicales, cables rotos y vinilos rotos delante del jugador y limpieza automática por detrás sin fugas de memoria.
- Velocidad y dificultad escaladas poco a poco tanto dentro de cada fase como entre los tres niveles (Fase 1: `5.8→10.6`, Fase 2: `6.8→12.2`, Fase 3: `7.9→13.8`), con densidad moderada de obstáculos y un corredor seguro garantizado.
- Victoria automática en cada nivel al alcanzar la meta de discos (`8/8`, `7/7` y `4/4`) y transición al siguiente nivel hasta completar la colección total (19 discos).
- Detección continua en X de colisiones para evitar túneles a alta velocidad y animación de Josep sincronizada con la velocidad real entre niveles.
- Todos los controles (↑ / ↓ y táctil), reglas de vidas/puntos, sonidos del GDD y guía de Equipo Sons Locals funcionando.

## Decisiones técnicas
- Se eliminó la meta fija al final del recorrido (`distanciaMeta` y pantalla `incompleto`): si el jugador deja pasar un disco o pierde uno con un vinilo roto, el pentagrama sigue generando discos nuevos hasta alcanzar el objetivo o perder las 3 vidas.
- En `js/entidades.js` se mantienen todas las geometrías y materiales compartidos por nivel y se reserva un corredor seguro alcanzable (±1 línea por paso) para que el aumento de obstáculos sea exigente pero siempre esquivable.

## Errores conocidos
- Ninguno detectado hasta el momento.

## Siguiente paso
- Probar los 3 niveles para verificar el salto de ritmo y densidad de obstáculos entre Sanspok, Andy Bby y Linòpia.
