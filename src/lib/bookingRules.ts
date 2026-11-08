import { DAY_MINUTES } from './time';

export const MAX_DURATION_MINUTES = 120;

export function isWithinDayBounds(start: number, end: number): boolean {
  return start >= 0 && end <= DAY_MINUTES && start < end;
}

export function startsAfterNow(start: number, now: number): boolean {
  return now < start;
}

export function isWithinMaxDuration(start: number, end: number): boolean {
  return end - start <= MAX_DURATION_MINUTES;
}
