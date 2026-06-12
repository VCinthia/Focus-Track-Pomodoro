# Focus Track

![Focus Track preview](resources/readme/focus-track-main.png)

Focus Track is a small desktop Pomodoro companion for focused work sessions. It keeps the experience compact, visual, and local: choose a focus duration, listen to built-in session audio, move through breaks, and return to the selector when you are ready for the next round.

The interface is based on the [Widget Pomodoro](https://www.figma.com/design/Gy93Q8lrTdPwZOLl07v3Hr/Widget-Pomodoro?node-id=0-1&t=n4MQaD9wDiqZdS9b-1) design and is packaged as the desktop app **Focus Track**.

## Screens

![Focus Track screens](resources/readme/focus-track-screens.png)

## Features

- Fixed-size desktop widget designed for a 300 x 400 window.
- Focus sessions for `15`, `30`, and `45` minutes.
- Local focus, break, and transition audio.
- Welcome, selector, transition, focus, pause, completion, break, and goodbye states.
- Full selector returns after short-session breaks, so the next focus duration is always a free choice.
- App-owned title bar with minimize, close, and finalize controls.

## How to Use

1. Open **Focus Track**.
2. Wait for the welcome screen to finish.
3. Choose `15`, `30`, or `45` minutes.
4. Use the circular controls to pause, resume, stop, go back, or advance when available.
5. After a short focus session, take the break and return to the full selector.
6. Use `Finalize session` or the close button when you want to end the session flow.

## Desktop Executable

The release executable is generated at:

```text
src-tauri/target/release/focus-track.exe
```

Additional installer artifacts are generated under:

```text
src-tauri/target/release/bundle/msi/
src-tauri/target/release/bundle/nsis/
```

## Technologies

- Tauri
- React
- TypeScript
- Vite
- Rust
- Vitest

<details>
<summary>Run in Development</summary>

Install dependencies and start the web app:

```powershell
npm install
npm run dev
```

Open the desktop app in development mode:

```powershell
npm run tauri dev
```

</details>

<details>
<summary>Create a Build</summary>

Run the verification and release build:

```powershell
npm test
npm run build
npm run tauri build
```

After the Tauri build completes, the desktop executable is:

```text
src-tauri/target/release/focus-track.exe
```

</details>

## Design Source

The source design is available in Figma:

[Widget Pomodoro](https://www.figma.com/design/Gy93Q8lrTdPwZOLl07v3Hr/Widget-Pomodoro?node-id=0-1&t=n4MQaD9wDiqZdS9b-1)
