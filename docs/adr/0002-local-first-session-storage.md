# ADR 0002: Persistencia Local De Sesiones

Date: 2026-06-01
Status: Proposed Restored
Builds on: ADR 0001

## Context

La app es local-first y no requiere cuentas ni servicios remotos. El producto necesita un contador diario visible, pero un contador aislado pierde trazabilidad y no distingue sesiones completadas, interrumpidas o descansos salteados.

El storage debe cumplir `docs/security-baseline.md`: capabilities minimas, permissions explicitas, scopes restringidos, sin filesystem amplio y sin secretos.

## Decision

La implementacion futura guardara un registro local de sesiones en almacenamiento de app local. La opcion preferida sera `@tauri-apps/plugin-store` o mecanismo oficial equivalente disponible al implementar, siempre que se justifique y se configure con scopes minimos.

Cada registro conceptual conserva:

- `id`
- inicio y fin
- duracion nominal seleccionada
- duracion planificada real derivada del audio local
- duracion real
- tipo: `focus` o `break`
- resultado: `completed`, `paused`, `skipped` o `interrupted`
- pista usada

El contador `You've completed N sessions today` se deriva de sesiones de foco completadas en la fecha local. Un descanso salteado no cuenta como foco completado.

## Alternatives Considered

1. Contador diario aislado - rechazado porque pierde trazabilidad.
2. SQLite - rechazado para MVP porque el volumen no justifica complejidad.
3. LocalStorage del WebView - rechazado como decision primaria porque Tauri permite persistencia app-owned mas explicita.
4. Cloud sync - rechazado por estar fuera del alcance local-first.
5. Acceso global al filesystem - rechazado por seguridad.

## Consequences

### Positive

- Contador confiable.
- Privacidad y funcionamiento offline.
- Base razonable para historial futuro.

### Negative

- Requiere migracion simple si cambia formato.
- El cierre con sesion activa debe persistir interrupcion.
- El plugin/store elegido debe auditarse contra security baseline.

## Verification Impact

Pruebas futuras:

- foco completado cuenta para el dia actual;
- foco interrumpido no cuenta;
- descanso salteado no incrementa foco;
- cierre con sesion activa persiste `interrupted`;
- contador se recalcula desde registros;
- storage no usa home, downloads, desktop, documents ni filesystem completo.
