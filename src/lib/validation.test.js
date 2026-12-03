import { describe, it, expect } from 'vitest';
import { checkAvailability } from './availability';
import { validateCandidate } from './validation';

const ROOM = { id: 'r1', name: 'Room A', blocked: false };
const DEFAULT_NOW = 540;
const DEFAULT_BOOKINGS = [{ id: 'b1', title: 'Existing', start: 600, end: 660, color: '#000' }];

function isAvailable({
  start,
  end,
  now = DEFAULT_NOW,
  room = ROOM,
  bookings = DEFAULT_BOOKINGS,
}) {
  return checkAvailability(room, bookings, { start, end }, now).status === 'available';
}

describe('checkAvailability — room booking rules (AC1-AC5)', () => {
  it('T01: touching after existing slot -> available', () => {
    expect(isAvailable({ start: 660, end: 720 })).toBe(true);
  });

  it('T02: start before now -> unavailable', () => {
    expect(isAvailable({ now: 580, start: 540, end: 570 })).toBe(false);
  });

  it('T03: zero duration -> unavailable', () => {
    expect(isAvailable({ start: 720, end: 720 })).toBe(false);
  });

  it('T04: reversed interval -> unavailable', () => {
    expect(isAvailable({ start: 750, end: 720 })).toBe(false);
  });

  it('T05: end past day end -> unavailable', () => {
    expect(isAvailable({ start: 1380, end: 1441 })).toBe(false);
  });

  it('T06: exactly 120 min -> available', () => {
    expect(isAvailable({ start: 720, end: 840 })).toBe(true);
  });

  it('T07: 121 min -> unavailable', () => {
    expect(isAvailable({ start: 720, end: 841 })).toBe(false);
  });

  it('T08: touching before existing slot -> available', () => {
    expect(isAvailable({ start: 570, end: 600 })).toBe(true);
  });

  it('T09: partial overlap -> unavailable', () => {
    expect(isAvailable({ start: 630, end: 690 })).toBe(false);
  });

  it('T10: contains existing -> unavailable', () => {
    expect(isAvailable({ start: 570, end: 690 })).toBe(false);
  });

  it('T11: inside existing -> unavailable', () => {
    expect(isAvailable({ start: 615, end: 645 })).toBe(false);
  });

  it('T12: identical interval -> unavailable', () => {
    expect(isAvailable({ start: 600, end: 660 })).toBe(false);
  });

  it('T13: blocked room -> unavailable', () => {
    expect(isAvailable({ start: 660, end: 720, room: { ...ROOM, blocked: true } })).toBe(false);
  });

  it('T14: empty bookings -> available', () => {
    expect(isAvailable({ start: 630, end: 690, bookings: [] })).toBe(true);
  });

  it('T15 (AC5): existing bookings and room are not mutated', () => {
    const bookings = [
      { id: 'b1', title: 'A', start: 600, end: 660, color: '#000' },
      { id: 'b2', title: 'B', start: 720, end: 780, color: '#000' },
    ];
    const snapshot = structuredClone(bookings);
    const room = { ...ROOM };

    isAvailable({ start: 660, end: 720, bookings, room });

    expect(bookings).toEqual(snapshot);
    expect(room).toEqual(ROOM);
  });

  it('T16 (AC1 strict): start equal to current time -> unavailable', () => {
    expect(isAvailable({ now: 0, start: 0, end: 60, bookings: [] })).toBe(false);
  });

  it('T17: start one minute after current time -> available', () => {
    expect(isAvailable({ now: 0, start: 1, end: 61, bookings: [] })).toBe(true);
  });

  it('T18: multiple non-overlapping existing slots -> available', () => {
    const bookings = [
      { id: 'b1', title: 'A', start: 600, end: 660, color: '#000' },
      { id: 'b2', title: 'B', start: 720, end: 780, color: '#000' },
      { id: 'b3', title: 'C', start: 900, end: 960, color: '#000' },
    ];
    expect(isAvailable({ start: 660, end: 720, bookings })).toBe(true);
  });
});

describe('validateCandidate — input checks (AC1, AC6)', () => {
  it('flags a start equal to the current time as not strictly after now', () => {
    const result = validateCandidate({ start: 540, end: 600 }, 540);
    expect(result.candidateValid).toBe(false);
    expect(result.fieldErrors.start).toBeDefined();
  });

  it('accepts a start one minute after the current time', () => {
    expect(validateCandidate({ start: 541, end: 600 }, 540).candidateValid).toBe(true);
  });
});

describe('regression: AC1 past time and reversed interval', () => {
  it('rejects a start in the past (AC1: start must not be before now)', () => {
    expect(isAvailable({ now: 600, start: 540, end: 570 })).toBe(false);
  });

  it('rejects a reversed interval where end is before start (AC1: start < end)', () => {
    expect(isAvailable({ start: 750, end: 720, bookings: [] })).toBe(false);
  });

  it('flags a reversed interval in the form inputs (AC6)', () => {
    const result = validateCandidate({ start: 750, end: 720 }, 540);
    expect(result.candidateValid).toBe(false);
    expect(result.fieldErrors.end).toBeDefined();
  });
});

describe('regression: AC2 duration limit', () => {
  it('rejects a zero-minute interval', () => {
    expect(isAvailable({ start: 720, end: 720, bookings: [] })).toBe(false);
  });

  it('accepts exactly 120 minutes (AC2: maximum is 120)', () => {
    expect(isAvailable({ start: 720, end: 840, bookings: [] })).toBe(true);
  });

  it('rejects 121 minutes (AC2: 121 exceeds the limit)', () => {
    const result = checkAvailability(ROOM, [], { start: 720, end: 841 }, DEFAULT_NOW);
    expect(result.status).toBe('unavailable');
    expect(result.message).toContain('Duration must be 120 minutes or less');
  });

  it('flags 121 minutes in the form inputs (AC6)', () => {
    const result = validateCandidate({ start: 720, end: 841 }, 540);
    expect(result.candidateValid).toBe(false);
    expect(result.fieldErrors.end).toContain('Duration must be 120 minutes or less');
  });
});

describe('regression: AC3 blocked room', () => {
  it('rejects any slot when the room is blocked, even with no bookings (AC3)', () => {
    expect(isAvailable({ start: 660, end: 720, bookings: [], room: { ...ROOM, blocked: true } })).toBe(false);
  });
});

describe('regression: AC4 overlap and touching endpoints', () => {
  it('rejects a slot that overlaps an existing booking (AC4)', () => {
    expect(isAvailable({ start: 630, end: 690 })).toBe(false);
  });

  it('accepts a slot that ends exactly when an existing booking starts (AC4: touching is allowed)', () => {
    expect(isAvailable({ start: 570, end: 600 })).toBe(true);
  });

  it('accepts a slot that starts exactly when an existing booking ends (AC4: touching is allowed)', () => {
    expect(isAvailable({ start: 660, end: 720 })).toBe(true);
  });
});

describe('regression: AC5 unchanged fixtures', () => {
  it('leaves the shared default fixture unchanged after repeated checks', () => {
    const snapshot = structuredClone(DEFAULT_BOOKINGS);
    isAvailable({ start: 630, end: 690 });
    isAvailable({ start: 660, end: 720 });
    expect(DEFAULT_BOOKINGS).toEqual(snapshot);
  });

  it('returns the same result when the same slot is checked twice', () => {
    expect(isAvailable({ start: 630, end: 690 })).toBe(isAvailable({ start: 630, end: 690 }));
  });
});

describe('reason codes — output contract (AC1-AC6)', () => {
  function codes({ start, end, now = DEFAULT_NOW, room = ROOM, bookings = DEFAULT_BOOKINGS }) {
    return checkAvailability(room, bookings, { start, end }, now).reasonCodes;
  }

  it('available result has no reason codes and available=true', () => {
    const r = checkAvailability(ROOM, [], { start: 660, end: 720 }, 540);
    expect(r.available).toBe(true);
    expect(r.reasonCodes).toEqual([]);
  });

  it('AC1 past start -> PAST_START', () => {
    expect(codes({ now: 600, start: 540, end: 570 })).toContain('PAST_START');
  });

  it('AC1 out of bounds -> OUT_OF_BOUNDS', () => {
    expect(codes({ start: 1380, end: 1441 })).toContain('OUT_OF_BOUNDS');
  });

  it('AC2 duration > 120 -> DURATION_TOO_LONG', () => {
    expect(codes({ start: 720, end: 841, bookings: [] })).toContain('DURATION_TOO_LONG');
  });

  it('AC3 overlap -> OVERLAP', () => {
    expect(codes({ start: 630, end: 690 })).toContain('OVERLAP');
  });

  it('AC4 blocked -> ROOM_BLOCKED', () => {
    expect(codes({ start: 660, end: 720, room: { ...ROOM, blocked: true }, bookings: [] })).toContain('ROOM_BLOCKED');
  });
});
