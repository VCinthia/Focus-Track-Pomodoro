# ADR 0005 - Figma Guided Sequential Focus Flow

Date: 2026-06-04
Status: Accepted For Planning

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

## Open Product Clarifications

- Whether `Finalize session` increments `Focus today` when the elapsed time is shorter than the nominal duration.
- Whether rest timer display should follow the Figma nominal `05:00` or the existing verified audio duration.

These clarifications must be resolved in P8-W1 before implementation is considered complete.
