# Insumos Para Rediseno UI Post-MVP

## Decision

La mejor ruta es actualizar Figma primero y despues entregar el paquete final de frames y assets exportados. Figma debe ser la fuente de verdad canonica antes de arrancar cualquier implementacion.

Si el archivo de Figma ya esta final, envialo junto con el paquete de exportaciones. Si todavia no esta final, actualiza Figma primero y recien despues comparte los assets.

## Lo Que Necesito De Figma

- Frames finales para cada estado de la app que se quiera implementar.
- Estrategia exacta de viewport:
  - mantener el tamaño actual `300 x 400`
  - cambiar el tamaño del widget
  - soportar breakpoints responsive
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
- Copy exacto para cada label visible.
- Reglas estado por estado para starting, selector, focus, break, transition, completion y exit.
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

## Que Confirmar Antes De Implementar

- Cuales son los frames finales aprobados.
- Que elementos visuales deben permanecer sin cambios respecto del MVP actual.
- Si el diseno usa light mode, dark mode o ambos.
- Si el tamano actual `300 x 400` debe quedarse fijo.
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

## Estado Minimo Para Arrancar

El redisenio puede comenzar cuando se cumpla todo lo siguiente:

- El archivo de Figma esta final o explicitamente marcado como fuente de verdad.
- Los assets requeridos estan exportados.
- Tipografia y colores quedaron congelados.
- El copy quedo congelado.
- El viewport esperado esta confirmado.
- La licencia de los assets esta clara.
