# Insumos Para Rediseno UI Post-MVP

## Decision

Los PDFs exportados desde Figma ya estan disponibles localmente y pasan a ser la fuente de verdad canonica para el redisenio post-MVP.

Ubicacion canonica:

- `resources/figma/`

Documento de flujo:

- `docs/figma-redesign-flow.md`

Fase de implementacion:

- `docs/plans/pomodoro-p8-figma-guided-redesign-plan.md`

## Inputs Recibidos

| Frame | PDF local |
| --- | --- |
| 1 | `resources/figma/1- Start.pdf` |
| 2 | `resources/figma/2- Inicio.pdf` |
| 3 | `resources/figma/3- 15 minutes.pdf` |
| 4 | `resources/figma/4 and 7- 5 minutes reset.pdf` |
| 5 | `resources/figma/5- Transition 1.pdf` |
| 6 | `resources/figma/6- 30 minutes.pdf` |
| 7 | `resources/figma/4 and 7- 5 minutes reset.pdf` |
| 8 | `resources/figma/8- Transition 2.pdf` |
| 9 | `resources/figma/9- 45 minutes.pdf` |
| 10 | `resources/figma/10- Session completed.pdf` |
| 11 | `resources/figma/11- Exit when finalize session.pdf` |

## Lo Que Aun Hay Que Confirmar De Figma

- Si los PDFs son aprobacion final o snapshot de trabajo.
- Si existen exports vectoriales o raster separados para elementos reutilizables.
- Si los iconos/botones deben reconstruirse con CSS/lucide o exportarse desde Figma.
- Si la tipografia exacta del PDF tiene licencia local y debe empaquetarse.
- Si hay assets exportados separados para los controles de `Stop`, back arrow, next y close.

## Decisiones Confirmadas El 2026-06-04

- Frame 11 es la pantalla de salida/goodbye de `Finalize session`.
- Decision original: la app se cerraba desde la `x` del marco nativo despues de llegar al frame 11. Superseded por P8-W7: la app se cierra desde la `x` propia de la barra `✨ Focus Track`.
- `Finalize session` completa y cuenta la sesion actual.
- El texto de descanso `Relax: 5 minutes` es correcto.
- El timer de descanso debe mostrar la duracion efectiva del audio, de `00:00` a `05:51`.

## Lo Que P8 Debe Extraer O Reconstruir

- Inventario completo de componentes:
  - botones
  - estados de botones
  - iconos
  - indicadores de progreso
  - estados vacio, loading y transicion
- Tokens de tipografia:
  - familia de fuente
  - pesos
  - tamanos
  - line heights
  - letter spacing si aplica
- Tokens de color:
  - paleta base
  - colores semanticos
  - expectativas de contraste
- Tokens de layout:
  - escala de spacing
  - valores de corner radius
  - sombras/elevation
  - borders/dividers
- Especificaciones de motion:
  - duraciones
  - curvas de easing
  - cuando empieza y termina cada animacion
- Copy exacto para cada label visible, tomando los PDFs como base.
- Reglas estado por estado para starting, selector, focus, break, transition, completion y exit, tomando `docs/figma-redesign-flow.md` como contrato.
- Restricciones de accesibilidad y comportamiento de teclado/foco.

## Assets Necesarios

- Logo o wordmark, si el redisenio lo incluye.
- Iconos personalizados que no esten cubiertos por el codigo actual.
- Ilustraciones, fondos, badges o arte decorativo.
- Botones nuevos, marcos o overlays.
- Assets vectoriales exportados como `SVG` siempre que sea posible.
- Assets raster exportados como `PNG` o `WebP` cuando no pueda usarse vector.
- Exportaciones de alta resolucion en `1x` y `2x` donde aplique.
- Convencion de nombres para los exports.
- Notas de licencia o ownership para cualquier asset que no sea completamente original.

## Que Confirmar Antes De Implementar P8-W1

- Que elementos visuales deben permanecer sin cambios respecto del MVP actual.
- Si el diseno usa light mode, dark mode o ambos.
- Si los controles de la titlebar deben conservarse o redisenarse.
- Si los controles de audio deben seguir compactos o reestructurarse.
- Si el copy actual debe preservarse o reescribirse.
- Si el redisenio debe salir con assets solo locales.

## Paquete De Handoff

En lo ideal, enviar todo junto:

- Link final de Figma.
- Archivo o zip con los assets exportados.
- Lista de tokens o style guide.
- Deck de copy para cada label y CTA.
- Notas de motion e interaccion.
- Cualquier restriccion de marca o licencia.

## Estado Minimo Para Arrancar Implementacion

P8 puede comenzar cuando se cumpla todo lo siguiente:

- Los PDFs actuales quedan aceptados como fuente de verdad o se reemplazan por una version final.
- Las decisiones confirmadas de `docs/figma-redesign-flow.md` quedan implementadas en P8-W1.
- Los assets que no puedan reconstruirse con CSS/componentes locales quedan exportados.
- Tipografia y colores quedan congelados.
- El copy queda congelado.
- La licencia de los assets queda clara.
