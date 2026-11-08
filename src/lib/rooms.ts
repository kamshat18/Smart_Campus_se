import type { CampusRoom } from './types';

export const INITIAL_ROOMS: CampusRoom[] = [
  {
    id: 'r1',
    name: 'Room A — Engineering Wing',
    capacity: 30,
    equipment: ['Projector', 'Whiteboard'],
    blocked: false,
    bookings: [
      { id: 'b1', title: 'CS101 Lecture', start: 540, end: 600, color: '#0ea5e9' },
      { id: 'b2', title: 'Faculty Meeting', start: 720, end: 780, color: '#6366f1' },
      { id: 'b3', title: 'Lab Session', start: 900, end: 960, color: '#14b8a6' },
    ],
  },
  {
    id: 'r2',
    name: 'Room B — Library Study',
    capacity: 8,
    equipment: ['Whiteboard', 'Video conferencing'],
    blocked: false,
    bookings: [{ id: 'b4', title: 'Study Group', start: 600, end: 660, color: '#f59e0b' }],
  },
  {
    id: 'r3',
    name: 'Room C — Science Hall',
    capacity: 16,
    equipment: ['Projector', 'Lab benches'],
    blocked: false,
    bookings: [{ id: 'b5', title: 'Chem Seminar', start: 780, end: 840, color: '#ec4899' }],
  },
  {
    id: 'r4',
    name: 'Room D — Auditorium Annex',
    capacity: 60,
    equipment: ['Projector', 'Video conferencing', 'Sound system'],
    blocked: true,
    bookings: [],
  },
];
