# Figma Redesign Flow - Widget Pomodoro

Date: 2026-06-08
Status: Implemented, PDF-Corrected, Flow-Polished, Interlude-Synced And App-Owned Titlebar

## 1. Source Frames

The canonical Figma exports are the local PDF files in `resources/figma/`.
Each file is a one-page `300 x 400` frame export.

| Frame | Local PDF | Role |
| --- | --- | --- |
| 1 | `resources/figma/1- Start.pdf` | App start/loading screen. |
| 2 | `resources/figma/2- Inicio.pdf` | Time selector. |
| 3 | `resources/figma/3- 15 minutes.pdf` | Active 15 minute focus session. |
| 4 | `resources/figma/4 and 7- 5 minutes reset.pdf` | 5 minute rest after 15 minute focus. |
| 5 | `resources/figma/5- Transition 1.pdf` | Transition from first rest toward 30 minute focus. |
| 6 | `resources/figma/6- 30 minutes.pdf` | Active 30 minute focus session. |
| 7 | `resources/figma/4 and 7- 5 minutes reset.pdf` | 5 minute rest after 30 minute focus. Reuses frame 4 PDF. |
| 8 | `resources/figma/8- Transition 2.pdf` | Transition from second rest toward 45 minute focus. |
| 9 | `resources/figma/9- 45 minutes.pdf` | Active 45 minute focus session. |
| 10 | `resources/figma/10- Session completed.pdf` | Final completion screen after the 45 minute focus session. |
| 11 | `resources/figma/11- Exit when finalize session.pdf` | Exit/goodbye screen after `Finalize session`. |

Additional graphic-piece sources available for asset extraction:

- `resources/figma/piezas graficas.docx`
- `resources/figma/piezas graficas.pdf`

P8-W5 analysis:

- The DOCX exposes discrete PNG pieces under `word/media/`, including hero images, circular controls, time buttons and message strips.
- The PDF is useful for visual review, but less convenient for deterministic extraction because its images are grouped by page.
- Future Figma handoff should prefer individual exported PNG/SVG assets with stable semantic names.

## 2. Sequential Flow

Frame 2 is the only time selection screen. P8-W5 supersedes the earlier forced post-rest rail with a free selector after every rest:

| Selection | Required sequence |
| --- | --- |
| `15` | Frame 3 -> frame 4 -> frame 2 |
| `30` | Frame 6 -> frame 7 -> frame 2 |
| `45` | Frame 9 -> frame 10 -> approximately 3 seconds -> frame 2 |

Frame 1 precedes frame 2 during app startup and remains visible for approximately 2 seconds. Frame 11 is reached only by `Finalize session`.

```mermaid
flowchart TD
    Start["Frame 1: Start"] --> Selector["Frame 2: Inicio"]
    Selector -->|15| Focus15["Frame 3: 15 minutes"]
    Selector -->|30| Focus30["Frame 6: 30 minutes"]
    Selector -->|45| Focus45["Frame 9: 45 minutes"]
    Focus15 --> RestAfter15["Frame 4: 5 minutes rest"]
    RestAfter15 --> Selector
    Focus30 --> RestAfter30["Frame 7: 5 minutes rest"]
    RestAfter30 --> Selector
    Focus45 --> Completed["Frame 10: Session completed"]
    Completed -->|after approximately 3 seconds| Selector
    Focus15 -->|Finalize session| Goodbye["Frame 11: Goodbye"]
    Focus30 -->|Finalize session| Goodbye
    Focus45 -->|Finalize session| Goodbye
    RestAfter15 -->|Finalize session| Goodbye
    RestAfter30 -->|Finalize session| Goodbye
```

## 3. Control Semantics

- `Finalize session`: completes the current in-progress session regardless of elapsed time, fades out audio, and exits through frame 11.
- `Stop`: completes the current in-progress session and returns to frame 2 so the user can select a new time.
- Back arrow: discards the current in-progress session and returns to frame 2 without counting minutes and without persisting the discarded elapsed time.
- Next button: skips the current rest and returns to the complete selector, avoiding a forced single-option transition.
- Frame 2 time buttons remain fully selectable. Selecting `15`, `30`, or `45` starts the sequence at that selected focus duration.
- The rest heading text remains `Relax: 5 minutes`. The timer still uses the effective rest audio duration and should count from `00:00` to `05:51`.

## 4. Motion Strategy

The implementation should use a restrained route transition between frames:

- Duration target: `220ms` to `320ms` for visual frame transitions.
- Style: opacity crossfade with a small vertical or horizontal offset, no scale bounce and no layout shift.
- Easing: standard ease-out for entry and ease-in for exit.
- Timer/audio continuity: audio fade-in/fade-out remains the existing approximately 2 second audio behavior and should not be tied to the shorter visual route transition.
- Reduced motion: honor `prefers-reduced-motion` by switching frame transitions to an immediate opacity change or disabling movement.
- Desktop constraint: transitions must stay within the fixed `300 x 400` Tauri window and must not expose overflow.
- P8-W6 timing: app start holds frame 1 for approximately 2 seconds; focus transition screens hold for the verified 7 second interlude before the selected focus begins; frame 10 holds for approximately 3 seconds before returning to frame 2.

## 5. Conflicts And Decisions

### Resolved For Planning

- The same PDF is used for frame 4 and frame 7. Implementation must preserve route context internally even when the visual frame is reused.
- `Finalize session` and `Stop` both complete the current session, but they have different navigation outcomes: frame 11 for exit, frame 2 for another selection.
- The back arrow is not equivalent to `Stop`. It discards the current in-progress session and should not create a completed or interrupted log entry.
- Frame 10 is the completion frame after `45`; P8-W5 then redirects back to frame 2 after approximately 3 seconds.

### Confirmed Product Decisions

- Frame 11 is the confirmed exit/goodbye screen for `Finalize session`.
- After reaching frame 11, the app closes through the app-owned `x` in the `✨ Focus Track` titlebar.
- `Finalize session` completes the current session and counts it for persistence and `Focus today`.
- Rest copy remains nominal (`Relax: 5 minutes`), but the timer follows the effective audio duration and displays `00:00` through `05:51`.
- After rest completion or skip, the app returns to the complete selector with `15`, `30` and `45` all available.

## 6. Implementation Boundary

This document is not an implementation artifact. It defines the accepted source frames, navigation contract, control semantics, and motion rules for implementation.

Implementation status as of P8-W3:

- The runtime UI maps the documented frames to React/CSS frame counterparts in `src/features/session/SessionFlow.tsx` and `src/App.css`.
- The PDFs remain canonical local references in `resources/figma/`; they are not embedded as runtime UI assets.
- Frame transitions use local CSS motion in the documented `220ms` to `320ms` range and respect `prefers-reduced-motion`.
- Chrome CDP smoke on 2026-06-05 covered selector, focus 15, rest after 15, focus 30, rest after 30, focus 45 and goodbye at `300 x 400` without overflow.
- Tauri dev smoke, release build and release smoke passed on 2026-06-05 from the documented Build Tools environment.
- P8-W4 corrected the visual layer to use runtime artwork crops derived from the PDFs and removed non-Figma internal controls such as the app-rendered `x` and visible text action buttons.
- P8-W5 uses `piezas graficas.docx` as the preferred source for discrete icon and hero pieces, returns to the selector after rest, delays the start and completed frames, and changes goodbye copy to `GoodBye 🎐`.
- P8-W7 uses the updated `piezas graficas.docx` titlebar pieces for the app-owned `-` and `x` controls, shortens the title to `✨ Focus Track`, and hides the native Tauri frame.
- P8-W6 replaces the transition interlude with a local 7 second MP3 and makes focus transition timing derive from that verified duration.
