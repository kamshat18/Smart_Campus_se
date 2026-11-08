import type { Room } from './types';

export function getEquipmentOptions(rooms: Room[]): string[] {
  return Array.from(new Set(rooms.flatMap((r) => r.equipment))).sort();
}

export function filterRooms<T extends Room>(
  rooms: T[],
  attendees: number,
  requiredEquipment: string[]
): T[] {
  return rooms.filter(
    (r) =>
      r.capacity >= attendees &&
      requiredEquipment.every((item) => r.equipment.includes(item))
  );
}
