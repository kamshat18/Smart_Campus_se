import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { checkAvailability } from '../src/lib/availability.ts';
import { validateCandidate } from '../src/lib/validation.ts';
import { filterRooms } from '../src/lib/roomFilters.ts';
import { INITIAL_ROOMS } from '../src/lib/rooms.ts';

const NOW = 540;

function room(overrides = {}) {
  return { id: 'x', name: 'X', capacity: 10, equipment: [], blocked: false, bookings: [], ...overrides };
}

function booking(start, end) {
  return { id: `${start}-${end}`, title: 'Busy', start, end, color: '#000' };
}

function check(r, start, end, now = NOW) {
  return checkAvailability(r, r.bookings, { start, end }, now);
}

function isAvailable(r, start, end, now = NOW) {
  return check(r, start, end, now).status === 'available';
}

describe('AC1: start must be strictly after now and interval must be ordered', () => {
  it('rejects a start in the past', () => {
    assert.equal(isAvailable(room(), 480, 510), false);
  });

  it('rejects a start equal to the current time (strict rule)', () => {
    assert.equal(isAvailable(room(), NOW, 570), false);
  });

  it('rejects a reversed interval where end is before start', () => {
    assert.equal(isAvailable(room(), 720, 660), false);
  });
});

describe('AC2: duration limit is 120 minutes inclusive', () => {
  it('accepts exactly 120 minutes', () => {
    assert.equal(isAvailable(room(), 600, 720), true);
  });

  it('rejects 121 minutes', () => {
    assert.equal(isAvailable(room(), 600, 721), false);
  });
});

describe('AC3: blocked room is never available', () => {
  it('rejects every slot in a blocked room with no bookings', () => {
    assert.equal(isAvailable(room({ blocked: true }), 600, 660), false);
  });
});

describe('AC4: overlaps are rejected, touching endpoints are allowed', () => {
  const busy = room({ bookings: [booking(600, 660)] });

  it('rejects a partial overlap with an existing booking', () => {
    assert.equal(isAvailable(busy, 630, 690), false);
  });

  it('accepts a slot ending exactly when a booking starts', () => {
    assert.equal(isAvailable(busy, 570, 600), true);
  });

  it('accepts a slot starting exactly when a booking ends', () => {
    assert.equal(isAvailable(busy, 660, 720), true);
  });
});

describe('AC5: checks never mutate the room or its bookings', () => {
  it('leaves the bookings array and room object unchanged', () => {
    const r = room({ bookings: [booking(600, 660), booking(720, 780)] });
    const before = structuredClone(r);
    check(r, 660, 720);
    assert.deepEqual(r, before);
  });
});

describe('AC6: input validation reports reversed intervals and 121-minute slots', () => {
  it('flags a 121-minute candidate', () => {
    assert.equal(validateCandidate({ start: 600, end: 721 }, NOW).candidateValid, false);
  });
});

describe('F1: capacity must be at least the attendee count', () => {
  const rooms = [room({ id: 'small', capacity: 8 }), room({ id: 'exact', capacity: 10 })];

  it('keeps a room whose capacity exactly matches the attendees', () => {
    assert.deepEqual(filterRooms(rooms, 10, []).map((r) => r.id), ['exact']);
  });

  it('drops a room with insufficient capacity', () => {
    assert.deepEqual(filterRooms(rooms, 9, []).map((r) => r.id), ['exact']);
    assert.deepEqual(filterRooms(rooms, 11, []), []);
  });
});

describe('F2: room must have ALL selected equipment', () => {
  const rooms = [
    room({ id: 'both', equipment: ['Projector', 'Whiteboard'] }),
    room({ id: 'one', equipment: ['Projector'] }),
  ];

  it('keeps only rooms that have every selected item', () => {
    assert.deepEqual(filterRooms(rooms, 1, ['Projector', 'Whiteboard']).map((r) => r.id), ['both']);
  });

  it('applies no equipment restriction when nothing is selected', () => {
    assert.equal(filterRooms(rooms, 1, []).length, 2);
  });
});

describe('F3: blocked catalog room is never available', () => {
  it('reports the blocked catalog room as unavailable for an empty slot', () => {
    const blocked = INITIAL_ROOMS.find((r) => r.blocked);
    assert.equal(isAvailable(blocked, 660, 720), false);
  });
});

describe('F4: no matching rooms gives an empty result', () => {
  it('returns no rooms when filters exclude every room', () => {
    assert.deepEqual(filterRooms(INITIAL_ROOMS, 500, []), []);
  });
});

describe('F5: availability uses only the selected room bookings', () => {
  it('gives a different result after switching rooms for the same slot', () => {
    const r1 = INITIAL_ROOMS.find((r) => r.id === 'r1');
    const r3 = INITIAL_ROOMS.find((r) => r.id === 'r3');
    assert.equal(isAvailable(r3, 780, 840), false);
    assert.equal(isAvailable(r1, 780, 840), true);
  });
});

describe('integration: filter, select room, check availability', () => {
  it('filters rooms by attendees and equipment, then checks the chosen room', () => {
    const matches = filterRooms(INITIAL_ROOMS, 10, ['Projector']);
    assert.deepEqual(matches.map((r) => r.id), ['r1', 'r3', 'r4']);

    const selected = matches.find((r) => r.id === 'r1');
    assert.equal(isAvailable(selected, 660, 720, 540), true);

    const blockedMatch = matches.find((r) => r.blocked);
    assert.equal(isAvailable(blockedMatch, 660, 720, 540), false);
  });
});
