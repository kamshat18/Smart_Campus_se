export interface Booking {
  id: string;
  title: string;
  start: number; // integer minutes past midnight, 0 <= start < end <= 1440
  end: number;
  color: string;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  equipment: string[];
  blocked: boolean;
}

export interface CampusRoom extends Room {
  bookings: Booking[];
}

export type AvailabilityResult =
  | { status: 'available'; message: string }
  | { status: 'unavailable'; reasons: string[] };
