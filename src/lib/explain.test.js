import { describe, it, expect } from 'vitest';
import { mockExplain } from './explain';

const ROOM = { id: 'r1', name: 'Room A', blocked: false };
const DEFAULT_NOW = 540;

describe('explain — output validation and fallback (AC2-AC4)', () => {
  it('AC2: available result yields an explanation that agrees with availability', () => {
    const result = { status: 'available', message: 'Room available from 660 to 720 min (60 min).' };
    const out = mockExplain(result, { roomName: ROOM.name, start: 660, end: 720, now: DEFAULT_NOW });
    expect(out.ok).toBe(true);
    expect(out.source).toBe('mock');
    expect(out.explanation.toLowerCase()).toContain('available');
    expect(out.explanation.toLowerCase()).not.toContain('unavailable');
  });

  it('AC2: unavailable result yields an explanation that agrees with unavailability', () => {
    const result = { status: 'unavailable', reasons: ['Overlaps existing booking "CS101" (540–600 min).'] };
    const out = mockExplain(result, { roomName: ROOM.name, start: 570, end: 660, now: DEFAULT_NOW });
    expect(out.ok).toBe(true);
    expect(out.explanation.toLowerCase()).toContain('unavailable');
  });

  it('AC2: explanation does not invent booking details beyond the provided context', () => {
    const result = { status: 'unavailable', reasons: ['Room is flagged as Blocked — no bookings accepted.'] };
    const out = mockExplain(result, { roomName: ROOM.name, start: 660, end: 720, now: DEFAULT_NOW });
    // Only the room name, start, end and provided reason may appear.
    expect(out.explanation).toContain('Room A');
    expect(out.explanation).toContain('660');
    expect(out.explanation).toContain('720');
    expect(out.explanation).toContain('Blocked');
    // No fabricated booking titles
    expect(out.explanation).not.toMatch(/CS101|Faculty|Lab Session/);
  });

  it('AC3: explanation length is bounded for an overly long reason list', () => {
    const longReasons = Array.from({ length: 50 }, (_, i) => `Reason number ${i} with extra padding words`);
    const result = { status: 'unavailable', reasons: longReasons };
    const out = mockExplain(result, { roomName: ROOM.name, start: 660, end: 720, now: DEFAULT_NOW });
    expect(out.explanation.length).toBeLessThanOrEqual(600);
  });

  it('AC4: fallback response is safe and never throws for empty reasons', () => {
    const result = { status: 'unavailable', reasons: [] };
    const out = mockExplain(result, { roomName: ROOM.name, start: 660, end: 720, now: DEFAULT_NOW });
    expect(out.ok).toBe(true);
    expect(out.explanation.length).toBeGreaterThan(0);
  });

  it('AC5: explanation is clearly sourced as mock and does not claim a booking was created', () => {
    const result = { status: 'available', message: 'Room available from 660 to 720 min.' };
    const out = mockExplain(result, { roomName: ROOM.name, start: 660, end: 720, now: DEFAULT_NOW });
    expect(out.source).toBe('mock');
    expect(out.explanation.toLowerCase()).not.toContain('booking has been created');
  });

  it('AC1: available result never claims unavailability and vice versa (no contradiction)', () => {
    const avail = mockExplain(
      { status: 'available', message: 'ok' },
      { roomName: ROOM.name, start: 660, end: 720, now: DEFAULT_NOW }
    );
    const unavail = mockExplain(
      { status: 'unavailable', reasons: ['blocked'] },
      { roomName: ROOM.name, start: 660, end: 720, now: DEFAULT_NOW }
    );
    expect(avail.explanation.toLowerCase()).not.toContain('unavailable');
    expect(unavail.explanation.toLowerCase()).toContain('unavailable');
  });
});
