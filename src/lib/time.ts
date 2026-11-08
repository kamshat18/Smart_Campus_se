export function minutesToLabel(min: number): string {
  const m = Math.round(min);
  const h = Math.floor(m / 60) % 24;
  const mm = m % 60;
  const period = h < 12 ? 'AM' : 'PM';
  const displayH = h % 12 === 0 ? 12 : h % 12;
  return `${displayH}:${mm.toString().padStart(2, '0')} ${period}`;
}

export function minutesToClock(min: number): string {
  const m = Math.round(min);
  const h = Math.floor(m / 60) % 24;
  const mm = m % 60;
  return `${h.toString().padStart(2, '0')}:${mm.toString().padStart(2, '0')}`;
}

export function clockRange(start: number, end: number): string {
  return `${minutesToClock(start)}–${minutesToClock(end)}`;
}

export function durationLabel(start: number, end: number): string {
  return `${end - start} min`;
}

export const DAY_MINUTES = 1440;
