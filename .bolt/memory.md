# Project memory

## Product intent & audience

- Room booking availability checker — likely an educational/practice project (references "Practice #07" and numbered task steps).
- Users select a time slot and the app reports AVAILABLE/UNAVAILABLE based on current time, room blocked state, existing bookings, and validation rules.
- Includes mutation-testing workflow (M1–M3) to prove test coverage by intentionally breaking `booking.js` and re-running Vitest.

## Brand personality & voice

- Developer/tester-oriented; output includes terminal instructions and manual UI-check scenarios.
- Russian-language instructional content present (task steps, mutation checks, UI scenarios) — keep acknowledging it but respond in English per global instructions.

## Visual design & UX direction

- UI shows a green **AVAILABLE** banner on success and a red validation hint when start time is earlier than `now`.
- Room state toggle button: label switches between `Room Active` and `Room Blocked`; availability check reflects the blocked state as **UNAVAILABLE**.
- Responsive behavior: must remain usable at narrow/mobile widths (manual screenshot required).

## Decisions, constraints & rationale

- Booking rules (mirrored from existing `src/lib/validation.ts`): `0 ≤ start < end ≤ 1440`, `start ≥ now`, `end - start ≤ 120`, `!blocked`, and no overlap where `start < b.end && b.start < end` (touching endpoints allowed).
- `canBook` is a pure function that never mutates the `bookings` array (T15/AC5 enforces this).
- Test file and source file both placed in `src/lib/` (not project root) so the relative import `from './booking.js'` resolves; chosen because all project source lives under `src/`.
- Vitest config + `npm run test` script added; run via `npx vitest run`.
- 17 tests total: T01–T14 (Practice #07), T15 (data preservation), T16 (day-start slot, now=0), T17 (multiple non-overlapping slots).
- Assertions use exact `toBe(true)`/`toBe(false)`.
- Stack: Vite + React, Tailwind CSS, Lucide React icons, `@/` path alias for `src/`. Vitest installed for testing; no extra UI/icon/theme packages added.

## Open questions & assumptions

- Assumed `.js` files are acceptable despite the project defaulting to `.ts`/`.tsx`; `canBook` was written in plain JS per the user's explicit import path (`./booking.js`).
- Whether `canBook` should eventually replace or share logic with `validation.ts` is undecided; currently they duplicate the same rules.
- If the user wants `booking.js`/`booking.test.js` at the project root instead of `src/lib/`, they haven't confirmed.