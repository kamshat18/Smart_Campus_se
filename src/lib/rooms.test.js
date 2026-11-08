import { describe, it, expect } from 'vitest';
import { INITIAL_ROOMS } from './rooms';
import { filterRooms, getEquipmentOptions } from './roomFilters';
import { checkAvailability } from './availability';

const small = { id: 's', name: 'Small', capacity: 8, equipment: ['Whiteboard'], blocked: false, bookings: [] };
const large = {
  id: 'l',
  name: 'Large',
  capacity: 40,
  equipment: ['Projector', 'Whiteboard'],
  blocked: false,
  bookings: [],
};
const fixtures = [small, large];

describe('room catalog', () => {
  it('provides at least four fictional rooms with the required fields', () => {
    expect(INITIAL_ROOMS.length).toBeGreaterThanOrEqual(4);
    for (const r of INITIAL_ROOMS) {
      expect(typeof r.id).toBe('string');
      expect(typeof r.name).toBe('string');
      expect(typeof r.capacity).toBe('number');
      expect(Array.isArray(r.equipment)).toBe(true);
      expect(typeof r.blocked).toBe('boolean');
      expect(Array.isArray(r.bookings)).toBe(true);
    }
  });

  it('lists each equipment item once, sorted', () => {
    expect(getEquipmentOptions(fixtures)).toEqual(['Projector', 'Whiteboard']);
  });
});

describe('F1: capacity must be at least the number of attendees', () => {
  it('keeps rooms whose capacity equals the attendee count', () => {
    expect(filterRooms(fixtures, 8, []).map((r) => r.id)).toEqual(['s', 'l']);
  });

  it('drops rooms smaller than the attendee count', () => {
    expect(filterRooms(fixtures, 9, []).map((r) => r.id)).toEqual(['l']);
  });
});

describe('F2: room must have ALL selected equipment', () => {
  it('keeps a room that has every selected item', () => {
    expect(filterRooms(fixtures, 1, ['Projector', 'Whiteboard']).map((r) => r.id)).toEqual(['l']);
  });

  it('drops a room that is missing one selected item', () => {
    expect(filterRooms(fixtures, 1, ['Projector']).map((r) => r.id)).toEqual(['l']);
  });

  it('applies no equipment restriction when none is selected', () => {
    expect(filterRooms(fixtures, 1, []).map((r) => r.id)).toEqual(['s', 'l']);
  });
});

describe('F3: blocked room is never available', () => {
  it('reports a blocked catalog room as unavailable for an empty slot', () => {
    const blocked = INITIAL_ROOMS.find((r) => r.blocked);
    const result = checkAvailability(blocked, blocked.bookings, { start: 660, end: 720 }, 540);
    expect(result.status).toBe('unavailable');
  });
});

describe('F4: no matching rooms', () => {
  it('returns an empty list when no room satisfies the filters', () => {
    expect(filterRooms(fixtures, 100, [])).toEqual([]);
    expect(filterRooms(fixtures, 1, ['Sound system'])).toEqual([]);
  });
});

describe('F5 and per-room availability', () => {
  const busy = { ...small, bookings: [{ id: 'x', title: 'X', start: 600, end: 660, color: '#000' }] };
  const free = { ...large, bookings: [] };

  it('uses only the selected room bookings', () => {
    const slot = { start: 600, end: 660 };
    expect(checkAvailability(busy, busy.bookings, slot, 540).status).toBe('unavailable');
    expect(checkAvailability(free, free.bookings, slot, 540).status).toBe('available');
  });

  it('gives a different result after switching to another room for the same slot', () => {
    const slot = { start: 600, end: 660 };
    const before = checkAvailability(busy, busy.bookings, slot, 540).status;
    const after = checkAvailability(free, free.bookings, slot, 540).status;
    expect(before).not.toBe(after);
  });
});
