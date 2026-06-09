# ADR 0004: Ventana Tauri Fija Tipo Widget

Date: 2026-06-01
Status: Accepted, Implemented, Amended By P8-W7
Builds on: ADR 0001

## Context

El producto es un widget compacto. El diseno toma como referencia `300 x 400 px`. La ventana debe permitir minimizar, cancelar sesion y cerrar/concluir, sin funcionar como una app redimensionable tradicional.

El scaffold actual observado tiene ventana `800 x 600`; esto es aceptable como estado temporal de P1, pero no cumple el MVP final.

La ventana Tauri debe cumplir `docs/security-baseline.md`: capability para `main`, permissions explicitas, scopes restringidos y sin remote capability.

## Decision

La implementacion final configurara la ventana Tauri como widget fijo:

- label: `main`
- ancho: `300`
- alto: `400`
- no redimensionable
- minimizable
- cerrable
- sin decoraciones nativas Tauri desde P8-W7
- sin contenido remoto

Controles:

- minimizar: boton propio `-`, no pausa sesion ni audio;
- finalizar/cancelar sesion: vuelve a `Inicio` y registra interrupcion si aplica;
- cerrar: boton propio `x`, registra interrupcion si hay sesion activa y cierra o muestra `Exit` breve.
- arrastrar ventana: zona de titulo `✨ Focus Track` con `startDragging`.

Los controles de ventana deben usar solo permisos estrictamente necesarios. P8-W7 agrega permisos granulares `core:window:allow-minimize` y `core:window:allow-start-dragging`. No habilitan shell/open, dialog, filesystem amplio, updater, red ni comandos nativos custom salvo decision posterior.

## Alternatives Considered

1. Ventana redimensionable - rechazada porque rompe el concepto de widget.
2. Ventana grande tipo dashboard - rechazada por alcance.
3. Cerrar como cancelar sesion - rechazado porque cierre y cancelacion son acciones distintas.

## Consequences

### Positive

- Experiencia compacta y clara.
- Menos superficie visual.
- Separacion entre pausar, cancelar y cerrar.

### Negative

- UI debe ajustarse con cuidado a `300 x 400`.
- Requiere smoke checks en desktop.
- Capabilities deben mantenerse sincronizadas con controles usados.

## Verification Impact

Verificar:

- ventana `300 x 400`;
- no redimensionable;
- minimizar no pausa;
- cerrar con sesion activa registra interrupcion;
- barra propia sin decoraciones nativas y sin overflow en `300 x 400`;
- capabilities/permissions/scopes sin acceso remoto o filesystem amplio.
