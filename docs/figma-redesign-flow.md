# Figma Redesign Flow - Widget Pomodoro

Date: 2026-06-04
Status: Source Documented - Implementation Pending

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

## 2. Sequential Flow

Frame 2 is the only time selection screen. The selected start point defines the rest of the sequence:

| Selection | Required sequence |
| --- | --- |
| `15` | Frame 3 -> frame 4 -> frame 5 -> frame 6 -> frame 7 -> frame 8 -> frame 9 -> frame 10 |
| `30` | Frame 6 -> frame 7 -> frame 8 -> frame 9 -> frame 10 |
| `45` | Frame 9 -> frame 10 |

Frame 1 precedes frame 2 during app startup. Frame 11 is reached only by `Finalize session`.

## 3. Control Semantics

- `Finalize session`: completes the current in-progress session regardless of elapsed time, fades out audio, and exits through frame 11.
- `Stop`: completes the current in-progress session and returns to frame 2 so the user can select a new time.
- Back arrow: discards the current in-progress session and returns to frame 2 without counting minutes and without persisting the discarded elapsed time.
- Next button: advances to the next focus duration in the sequence and avoids leaving the user parked in the 5 minute rest frame.
- Frame 2 time buttons remain fully selectable. Selecting `15`, `30`, or `45` starts the sequence at that selected focus duration.

## 4. Motion Strategy

The implementation should use a restrained route transition between frames:

- Duration target: `220ms` to `320ms` for visual frame transitions.
- Style: opacity crossfade with a small vertical or horizontal offset, no scale bounce and no layout shift.
- Easing: standard ease-out for entry and ease-in for exit.
- Timer/audio continuity: audio fade-in/fade-out remains the existing approximately 2 second audio behavior and should not be tied to the shorter visual route transition.
- Reduced motion: honor `prefers-reduced-motion` by switching frame transitions to an immediate opacity change or disabling movement.
- Desktop constraint: transitions must stay within the fixed `300 x 400` Tauri window and must not expose overflow.

## 5. Conflicts And Decisions

### Resolved For Planning

- The same PDF is used for frame 4 and frame 7. Implementation must preserve route context internally even when the visual frame is reused.
- `Finalize session` and `Stop` both complete the current session, but they have different navigation outcomes: frame 11 for exit, frame 2 for another selection.
- The back arrow is not equivalent to `Stop`. It discards the current in-progress session and should not create a completed or interrupted log entry.
- Frame 10 is the final completion frame for the focus rail after `45`, not the completion target for every individual `15` or `30` focus.

### Product Decisions To Confirm Before P8-W1 Merge

- Frame 11 file name and content indicate an exit/goodbye screen. If `Finalize session` should instead return to frame 2, the flow table must be changed before implementation.
- `Finalize session` is currently interpreted as a completed session for persistence/counting because the requested wording says "completar". If it should exit without incrementing `Focus today`, P8-W1 must encode a separate outcome.
- The rest audio currently has a verified effective duration of approximately `00:05:50.87`, while the Figma frame displays `05:00`. P8-W1 must decide whether the timer display follows nominal Figma copy or effective audio duration.

## 6. Implementation Boundary

This document is not an implementation artifact. It defines the accepted source frames, navigation contract, control semantics, and motion rules for the next implementation phase.
