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

export type ReasonCode =
  | 'OUT_OF_BOUNDS'
  | 'PAST_START'
  | 'DURATION_TOO_LONG'
  | 'ROOM_BLOCKED'
  | 'OVERLAP';

export type AvailabilityResult = {
  available: boolean;
  status: 'available' | 'unavailable';
  reasonCodes: ReasonCode[];
  message: string;
  reasons: string[];
};
