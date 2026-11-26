# Smart Campus Room Availability Checker — Requirements

## Purpose

Shared contract for a code-based and a low-code implementation of a room
availability checker. A student checks whether a campus room is free for a
chosen start time and duration so they can plan an activity.

## User Story

As a student, I want to check whether a campus room is free for a chosen start
time and duration, so that I can plan my activity.

## Acceptance Criteria

| ID  | Criterion |
|-----|-----------|
| AC1 | Start time must be in the future. |
| AC2 | Duration must be greater than zero and at most 120 minutes. |
| AC3 | Overlapping bookings are unavailable. |
| AC4 | A blocked room is unavailable. |
| AC5 | Display a clear decision without changing existing bookings. |
| AC6 | Invalid input receives understandable feedback. |

## Inputs

| Name | Type | Description |
|------|------|-------------|
| `start` | local date-time | Requested booking start. |
| `durationMinutes` | number | Length of the requested slot in minutes. |
| `isBlocked` | boolean | Whether the room is currently blocked. |
| `bookings` | list (fictional, read-only) | Existing bookings to check against. |

## Outputs

| Name | Type | Description |
|------|------|-------------|
| `available` | boolean | `true` if the room can be booked, otherwise `false`. |
| `reasonCode` | string | Stable reason code from the table below. |
| `message` | string | Human-readable explanation of the decision. |

## Reason Codes

| Code | Meaning |
|------|---------|
| `AVAILABLE` | No rule rejected the request. |
| `OVERLAP` | The requested interval overlaps an existing booking. |
| `ROOM_BLOCKED` | The room is flagged as blocked. |
| `INVALID_START` | The start value is missing or not a valid date-time. |
| `PAST_START` | The start time is not in the future. |
| `INVALID_DURATION` | Duration is not a number, is not an integer, is zero, or exceeds 120 minutes. |

## Validation Order

Evaluate rules in this sequence and return the first failure:

1. **Start** — valid date-time and in the future (`INVALID_START`, then `PAST_START`).
2. **Duration** — integer, greater than zero, at most 120 (`INVALID_DURATION`).
3. **Blocked flag** — room is blocked (`ROOM_BLOCKED`).
4. **Overlap** — requested interval overlaps an existing booking (`OVERLAP`).

If no rule fails, return `AVAILABLE`.

## Interval Semantics

Intervals are half-open `[start, end)`. A request that starts exactly when an
existing booking ends (or ends exactly when one starts) does **not** overlap.

## Fictional Data

- **Room:** Room A101
- **Existing bookings (read-only):**
  - 2026-12-10 10:00 – 11:00
  - 2026-12-10 14:00 – 15:30

No real personal data, login, payment, or production database is used.

## Test Cases

Unless stated otherwise, the room is **not blocked**.

| ID  | Start | Duration (min) | Blocked | Expected `reasonCode` |
|-----|-------|----------------|---------|------------------------|
| T1  | 2026-12-10 12:00 | 60 | no | `AVAILABLE` |
| T2  | 2026-12-10 10:30 | 60 | no | `OVERLAP` |
| T3  | 2026-12-10 12:00 | 60 | yes | `ROOM_BLOCKED` |
| T4  | 2026-12-10 12:00 | 0 | no | `INVALID_DURATION` |
| T5  | 2026-12-10 12:00 | 121 | no | `INVALID_DURATION` |
| T6  | 2020-01-01 12:00 | 60 | no | `PAST_START` |
| T7  | 2026-12-10 11:00 | 60 | no | `AVAILABLE` |

### Immutability Check

| ID  | Assertion |
|-----|-----------|
| T8  | The booking data is identical before and after all checks. |

## Non-Goals

- No authentication or user accounts.
- No payment processing.
- No persistence to a production database.
- No modification of existing bookings by the availability check.
