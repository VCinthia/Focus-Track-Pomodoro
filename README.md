# Focus Track

![Focus Track preview](resources/readme/focus-track-main.png)

Focus Track es un widget de escritorio para acompanar sesiones de foco breves con una experiencia visual compacta, tranquila y local. La app permite elegir entre sesiones de 15, 30 o 45 minutos, reproduce musica de foco desde archivos locales y guia el flujo hacia descanso, nueva seleccion o cierre de sesion.

El proyecto nace del diseno [Widget Pomodoro](https://www.figma.com/design/Gy93Q8lrTdPwZOLl07v3Hr/Widget-Pomodoro?node-id=0-1&t=n4MQaD9wDiqZdS9b-1) y evoluciona como una app de escritorio llamada **Focus Track**.

## Pantallas

![Focus Track screens](resources/readme/focus-track-screens.png)

## Que Hace

- Ofrece una ventana fija y pequena para usar como companera de foco.
- Permite iniciar sesiones de 15, 30 o 45 minutos.
- Reproduce musica local durante foco y descanso.
- Muestra estados de bienvenida, seleccion, foco, descanso, sesion completada y despedida.
- Vuelve al selector luego de los descansos para que la persona elija libremente la proxima sesion.
- Mantiene una estetica calmada alineada al diseno de Figma.

## Como Se Usa

1. Abrir **Focus Track**.
2. Esperar la pantalla de bienvenida.
3. Elegir una duracion: `15`, `30` o `45`.
4. Usar los controles circulares para pausar, retomar, detener o avanzar.
5. Al terminar una sesion corta, tomar el descanso y volver al selector.
6. Usar `Finalize session` o el boton de cierre cuando quieras terminar.

## Tecnologias

- Tauri
- React
- TypeScript
- Vite
- Rust
- Vitest

## Ejecutar En Desarrollo

```powershell
npm install
npm run dev
```

Para abrir la app de escritorio en modo desarrollo:

```powershell
npm run tauri dev
```

## Crear Una Build

```powershell
npm test
npm run build
npm run tauri build
```

Los artefactos de escritorio se generan en:

- `src-tauri/target/release/focus-track.exe`
- `src-tauri/target/release/bundle/msi/`
- `src-tauri/target/release/bundle/nsis/`

## Diseno

El diseno fuente esta disponible en Figma:

[Widget Pomodoro](https://www.figma.com/design/Gy93Q8lrTdPwZOLl07v3Hr/Widget-Pomodoro?node-id=0-1&t=n4MQaD9wDiqZdS9b-1)

## Nota

La documentacion interna de planificacion del proyecto se mantiene local y no forma parte del contenido publico del repositorio.
