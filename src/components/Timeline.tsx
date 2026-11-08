import { useMemo } from 'react';
import type { Booking } from '@/lib/types';
import { DAY_MINUTES, clockRange, minutesToClock } from '@/lib/time';
import { Card } from '@/components/Card';

interface TimelineProps {
  bookings: Booking[];
  now: number;
  candidateStart: number | null;
  candidateEnd: number | null;
  candidateAvailable: boolean | null;
  roomBlocked: boolean;
}

const HOUR_TICKS = Array.from({ length: 25 }, (_, i) => i * 60);

const CANDIDATE_STYLES = {
  unavailable: { legend: 'bg-rose-400', block: 'border-rose-500 bg-rose-300/50' },
  available: { legend: 'bg-emerald-400', block: 'border-emerald-500 bg-emerald-300/50' },
  unknown: { legend: 'bg-amber-300', block: 'border-amber-500 bg-amber-300/40' },
};

function candidateStyle(available: boolean | null) {
  if (available === false) return CANDIDATE_STYLES.unavailable;
  if (available === true) return CANDIDATE_STYLES.available;
  return CANDIDATE_STYLES.unknown;
}

export function Timeline({
  bookings,
  now,
  candidateStart,
  candidateEnd,
  candidateAvailable,
  roomBlocked,
}: TimelineProps) {
  const nowPct = useMemo(
    () => Math.min(100, Math.max(0, (now / DAY_MINUTES) * 100)),
    [now]
  );

  const candidateEl = useMemo(() => {
    if (candidateStart == null || candidateEnd == null) return null;
    if (candidateEnd <= candidateStart) return null;
    const left = (candidateStart / DAY_MINUTES) * 100;
    const width = ((candidateEnd - candidateStart) / DAY_MINUTES) * 100;
    return { left, width };
  }, [candidateStart, candidateEnd]);

  return (
    <Card roomy>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">Daily Timeline</h3>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
          <Legend color="bg-sky-500" label="Bookings" />
          {candidateEl && <Legend color={candidateStyle(candidateAvailable).legend} label="Candidate" />}
          <Legend color="bg-slate-900" label="Now" />
          {roomBlocked && <Legend color="bg-rose-600" label="Blocked" />}
        </div>
      </div>

      {/* Track */}
      <div className="relative h-16 w-full overflow-hidden rounded-lg bg-slate-100 ring-1 ring-inset ring-slate-200">
        {roomBlocked && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-rose-50/60 text-[11px] font-semibold uppercase tracking-wider text-rose-600">
            Room Blocked
          </div>
        )}

        {/* Existing bookings */}
        {bookings.map((b) => (
          <div
            key={b.id}
            className="absolute top-0 bottom-0 z-[5] flex items-center justify-center overflow-hidden border-x border-white/40 text-[10px] font-medium text-white"
            style={{
              left: `${(b.start / DAY_MINUTES) * 100}%`,
              width: `${((b.end - b.start) / DAY_MINUTES) * 100}%`,
              backgroundColor: b.color,
            }}
            title={`${b.title} ${clockRange(b.start, b.end)}`}
          >
            <span className="truncate px-1">{b.title}</span>
          </div>
        ))}

        {/* Candidate slot */}
        {candidateEl && (
          <div
            className={`absolute top-0 bottom-0 z-[6] border-2 border-dashed ${candidateStyle(candidateAvailable).block}`}
            style={{
              left: `${candidateEl.left}%`,
              width: `${candidateEl.width}%`,
            }}
          />
        )}

        {/* Now marker */}
        <div
          className="absolute top-0 bottom-0 z-[8] w-[2px] bg-slate-900"
          style={{ left: `${nowPct}%` }}
          title={`Now: ${now} min`}
        />
      </div>

      {/* Hour scale */}
      <div className="relative mt-1 h-4 w-full text-[9px] text-slate-400">
        {HOUR_TICKS.filter((_, i) => i % 2 === 0).map((t) => (
          <div
            key={t}
            className="absolute -translate-x-1/2"
            style={{ left: `${(t / DAY_MINUTES) * 100}%` }}
          >
            {minutesToClock(t)}
          </div>
        ))}
      </div>
    </Card>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block h-2.5 w-2.5 rounded-sm ${color}`} />
      {label}
    </span>
  );
}
