# ADR 0005 - Figma Guided Sequential Focus Flow

Date: 2026-06-08
Status: Accepted, Implemented And Amended By P8-W7

## Context

The MVP is functionally complete, but the post-MVP UI now has local Figma PDF exports in `resources/figma/`.
The new design changes the user journey from independent focus sessions into a guided sequence that can start at `15`, `30`, or `45` and then advances toward the final `45` minute focus completion.

## Decision

Use the Figma frame sequence documented in `docs/figma-redesign-flow.md` as the post-MVP source of truth.

The app will model a focus rail:

- Selecting `15` enters the full rail: `15 -> rest -> transition -> 30 -> rest -> transition -> 45 -> completed`.
- Selecting `30` enters the rail at `30`: `30 -> rest -> transition -> 45 -> completed`.
- Selecting `45` enters the rail at `45`: `45 -> completed`.

The app will distinguish these controls:

- `Finalize session`: complete current session and exit through the goodbye frame.
- `Stop`: complete current session and return to the selector.
- Back arrow: discard current session and return to the selector without counting elapsed time.
- Next: advance to the next focus duration and avoid remaining in rest.

## Consequences

- The existing session reducer must be extended or reshaped to track sequence position and route context, especially because frame 4 and frame 7 share the same PDF.
- Completion semantics must be tested separately for `Finalize session`, `Stop`, back/discard, normal timer completion, and next/skip-rest.
- The current MVP behavior where a completed `15` or `30` focus primarily leads to a rest/selector loop is superseded for the post-MVP implementation.
- The existing `300 x 400` fixed Tauri window remains valid because the PDF exports match that size.
- No remote runtime content is introduced. The PDFs are local design references; runtime assets must remain local and app-owned.

## Confirmed Product Details

- `Finalize session` completes the current session, increments the completed focus count when applicable, and navigates to the goodbye frame.
- The goodbye frame is frame 11. The final process close happens through the app-owned `x` in the `✨ Focus Track` titlebar.
- The rest heading remains nominal as `Relax: 5 minutes`.
- The rest timer follows the existing verified audio duration and displays elapsed time from `00:00` to `05:51`.

These details were implemented across P8-W1, P8-W2 and P8-W3.

## P8-W5 Amendment

User feedback after PDF-fidelity correction changed the post-rest behavior:

- Selecting `15` now runs `15 -> rest -> selector`.
- Selecting `30` now runs `30 -> rest -> selector`.
- Selecting `45` now runs `45 -> completed -> selector` after an approximately 3 second completed frame.
- `Next` from rest skips the rest and returns to the complete selector instead of forcing the next focus duration.

The original rail remains useful historical context, but `docs/figma-redesign-flow.md` and P8-W5 are the current runtime source of truth.

## P8-W7 Amendment

The native Tauri frame is hidden and replaced by an app-owned `✨ Focus Track` titlebar. The titlebar keeps `Finalize session`, adds graphic-piece `-` and `x` controls, uses `-` for minimize, uses `x` for the existing safe close path and uses the title area as the drag region.
