# Feature: Explain Availability (Optional)

## User Story

As a student, I want a short explanation of room availability so I understand the decision.

## Scope

This feature is **optional and advisory only**. The deterministic availability checker remains the single source of truth for whether a room is available. The LLM adapter generates a human-readable explanation of an *already-computed* result — it must never decide availability, override the rule engine, or modify bookings.

## Input Fields

The adapter receives a structured payload derived from the deterministic result plus minimal context. No raw user input is passed directly to the LLM.

| Field | Type | Required | Description |
|---|---|---|---|
| `roomLabel` | string | yes | Display name of the room being checked |
| `startTime` | number | yes | Candidate start time in minutes past midnight (0–1439) |
| `endTime` | number | yes | Candidate end time in minutes past midnight (1–1440) |
| `isAvailable` | boolean | yes | The deterministic checker's verdict |
| `reasonCode` | string | yes | Machine-readable reason from the checker: `available`, `blocked`, `overlap`, `past_time`, `invalid_time`, `over_duration` |

## Output Contract

```json
{
  "explanation": "string (max 2 sentences)"
}
```

- The explanation must be **at most 2 sentences**.
- It must agree with `isAvailable` — never contradict the deterministic result.
- It must use only facts from the input fields — no invented booking titles, times, or room details.
- It must not claim a booking was created or modified.

## Acceptance Criteria

### AC1: Existing rules remain unchanged

The availability checker, overlap logic, booking rules, and validation are not modified by this feature. All existing tests continue to pass. The LLM adapter is a consumer of the checker's output, not a participant in the decision.

### AC2: Explanation agrees with the deterministic result

The explanation text must be consistent with `isAvailable` and `reasonCode`. If the result is `available`, the explanation must not mention unavailability. If the result is `unavailable`, the explanation must not claim the room is available. No booking details beyond what is in the input fields may appear.

### AC3: Empty, malformed, or overly long input is rejected

The adapter validates its input before generating text. Empty strings, missing fields, non-numeric times, or output exceeding the 2-sentence / 600-character limit must be rejected. On rejection, a safe fallback message is returned instead.

### AC4: API timeout, error, or unavailable key produces a safe fallback

If the LLM provider is unreachable, times out, returns an error, or no API key is configured, the adapter returns a deterministic fallback explanation. The feature degrades gracefully — the user always sees *some* explanation, and the availability status above it is unaffected.

### AC5: A user can distinguish the explanation from the confirmed status

The UI renders the explanation in a separate, clearly labeled panel ("AI-generated explanation") below the availability badge. The explanation panel includes a footnote stating it is not a confirmed booking. The availability badge remains the authoritative status indicator.

## Failure Behavior

| Failure | Response |
|---|---|
| Missing or malformed input fields | Return fallback; do not call the LLM |
| LLM API timeout (>5s) | Abort request; return deterministic fallback |
| LLM API error (non-2xx) | Return deterministic fallback |
| No API key configured | Use mock generator by default; no error surfaced |
| Output exceeds 2 sentences or 600 chars | Truncate or replace with fallback |
| Output contradicts `isAvailable` | Replace with deterministic fallback |
| Uncaught exception in adapter | Return fallback; never expose the raw error to the UI |

In every failure case, the UI shows the availability badge (from the deterministic checker) and a fallback explanation. The feature never blocks the core availability check.

## Text Flow Diagram

```
Student input
     |
     v
Validation (input shape, time bounds, duration)
     |
     v
Rule engine (deterministic availability checker)
     |  produces: { isAvailable, reasonCode, message/reasons }
     v
LLM adapter (mock by default, live if key configured)
     |  receives: { roomLabel, startTime, endTime, isAvailable, reasonCode }
     |  generates: explanation text
     v
Output validation (length <= 2 sentences, agrees with result, no invented details)
     |  produces: { explanation } or fallback
     v
UI (labeled "AI-generated explanation", separate from availability badge)
```

## Constraints

- The deterministic checker is the **only source of truth** for availability.
- The LLM **must never** decide availability or modify bookings.
- The LLM adapter is optional — the app functions fully without it.
- No raw user free-text input is sent to the LLM; only structured fields derived from validated input and the checker's result.
