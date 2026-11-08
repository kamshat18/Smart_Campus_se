import { Trash2, CalendarDays } from 'lucide-react';
import type { Booking } from '@/lib/types';
import { clockRange, minutesToLabel } from '@/lib/time';
import { Card } from '@/components/Card';

interface BookingsListProps {
  bookings: Booking[];
  onRemove: (id: string) => void;
}

export function BookingsList({ bookings, onRemove }: BookingsListProps) {
  return (
    <Card>
      <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
        <CalendarDays className="h-4 w-4 text-sky-600" /> Existing Bookings
        <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
          {bookings.length}
        </span>
      </h3>

      {bookings.length === 0 ? (
        <p className="rounded-lg bg-slate-50 px-3 py-6 text-center text-xs text-slate-400">
          No bookings yet. Add a mock booking above.
        </p>
      ) : (
        <ul className="space-y-2">
          {bookings
            .slice()
            .sort((a, b) => a.start - b.start)
            .map((b) => (
              <li
                key={b.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-3 w-3 flex-shrink-0 rounded-sm"
                    style={{ backgroundColor: b.color }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-700">
                      {b.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {clockRange(b.start, b.end)} ·{' '}
                      {minutesToLabel(b.start)}–{minutesToLabel(b.end)} · {b.end - b.start} min
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onRemove(b.id)}
                  className="ml-2 flex-shrink-0 rounded-md p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Remove booking"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
        </ul>
      )}
    </Card>
  );
}
