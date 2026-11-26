import type { Booking, Room, AvailabilityResult, ReasonCode } from './types';
import type { CandidateInput } from './validation';
import { isWithinDayBounds, isWithinMaxDuration, startsAfterNow } from './bookingRules';

/**
 * Check availability of a room for a candidate slot against all acceptance
 * criteria (AC1-AC5). Existing bookings are never mutated (AC5).
 */
export function checkAvailability(
  room: Room,
  bookings: Booking[],
  input: CandidateInput,
  now: number
): AvailabilityResult {
  const reasonCodes: ReasonCode[] = [];
  const reasons: string[] = [];

  // AC1: time bounds and start-after-now
  if (!isWithinDayBounds(input.start, input.end)) {
    reasonCodes.push('OUT_OF_BOUNDS');
    reasons.push('Time bounds invalid: need 0 ≤ start < end ≤ 1440.');
  }
  if (!startsAfterNow(input.start, now)) {
    reasonCodes.push('PAST_START');
    reasons.push(`Start (${input.start}) must be strictly after current time (${now}).`);
  }

  // AC2: duration
  const duration = input.end - input.start;
  if (!isWithinMaxDuration(input.start, input.end)) {
    reasonCodes.push('DURATION_TOO_LONG');
    reasons.push(`Duration ${duration} min exceeds the 120-minute limit.`);
  }

  // AC4: blocked room
  if (room.blocked) {
    reasonCodes.push('ROOM_BLOCKED');
    reasons.push('Room is flagged as Blocked — no bookings accepted.');
  }

  // AC3: overlap with existing bookings (touching endpoints do NOT overlap)
  for (const b of bookings) {
    const overlaps = input.start < b.end && b.start < input.end;
    if (overlaps) {
      reasonCodes.push('OVERLAP');
      reasons.push(
        `Overlaps existing booking "${b.title}" (${b.start}–${b.end} min).`
      );
    }
  }

  if (reasonCodes.length > 0) {
    return {
      available: false,
      status: 'unavailable',
      reasonCodes,
      message: reasons[0],
      reasons,
    };
  }
  return {
    available: true,
    status: 'available',
    reasonCodes: [],
    message: `Room available from ${input.start} to ${input.end} min (${duration} min).`,
    reasons: [],
  };
}
