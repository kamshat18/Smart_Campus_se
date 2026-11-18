import { useMemo, useState } from 'react';
import { Building2, DoorOpen } from 'lucide-react';
import type { AvailabilityResult, CampusRoom } from '@/lib/types';
import { checkAvailability } from '@/lib/availability';
import { validateCandidate } from '@/lib/validation';
import { fetchExplanation, FALLBACK, type ExplainResponse } from '@/lib/explain';
import { INITIAL_ROOMS } from '@/lib/rooms';
import { minutesToLabel } from '@/lib/time';
import { Timeline } from '@/components/Timeline';
import { ControlPanel, AddBookingForm } from '@/components/ControlPanel';
import { CandidateForm } from '@/components/CandidateForm';
import { ExplainPanel } from '@/components/ExplainPanel';
import { BookingsList } from '@/components/BookingsList';
import { RoomPicker } from '@/components/RoomPicker';

const BOOKING_COLORS = ['#0ea5e9', '#6366f1', '#14b8a6', '#f59e0b', '#ec4899', '#8b5cf6'];

function App() {
  const [now, setNow] = useState(480);
  const [rooms, setRooms] = useState<CampusRoom[]>(INITIAL_ROOMS);
  const [selectedRoomId, setSelectedRoomId] = useState(INITIAL_ROOMS[0].id);

  const [startInput, setStartInput] = useState('660');
  const [endInput, setEndInput] = useState('720');
  // Whether the user has pressed "Check Availability" at least once.
  // The result itself is derived live so toggling blocked/time re-evaluates.
  const [hasChecked, setHasChecked] = useState(false);
  const [explainLoading, setExplainLoading] = useState(false);
  const [explanation, setExplanation] = useState<ExplainResponse | null>(null);

  const room = rooms.find((r) => r.id === selectedRoomId) ?? rooms[0];
  // AC3 source of truth: the selected room's blocked flag.
  const roomBlocked = room.blocked;
  const bookings = room.bookings;

  const startVal = parseInt(startInput, 10);
  const endVal = parseInt(endInput, 10);
  const parsedOk = !Number.isNaN(startVal) && !Number.isNaN(endVal);

  // AC6: real-time validation feedback (live, before checking)
  const validation = useMemo(
    () =>
      parsedOk
        ? validateCandidate({ start: startVal, end: endVal }, now)
        : { fieldErrors: {} as { start?: string; end?: string }, candidateValid: false },
    [parsedOk, startVal, endVal, now]
  );

  // The availability result is DERIVED from the live room state, bookings,
  // candidate inputs and current time — so toggling blocked / changing now
  // instantly re-runs the check with no stale snapshot. (AC3, AC5)
  const liveResult: AvailabilityResult | null = useMemo(() => {
    if (!parsedOk) return null;
    return checkAvailability(room, bookings, { start: startVal, end: endVal }, now);
  }, [parsedOk, room, bookings, startVal, endVal, now]);

  // The badge is shown once the user has checked (and inputs stay parseable).
  const displayedResult = hasChecked && parsedOk ? liveResult : null;

  function handleCheck() {
    setHasChecked(true);
    setExplainLoading(true);
    setExplanation(null);
    const result = parsedOk ? checkAvailability(room, bookings, { start: startVal, end: endVal }, now) : null;
    if (!result) {
      setExplainLoading(false);
      return;
    }
    fetchExplanation(result, { roomName: room.name, start: startVal, end: endVal, now })
      .then((res) => {
        setExplanation(res);
        setExplainLoading(false);
      })
      .catch(() => {
        setExplanation({
          explanation: 'An AI explanation could not be generated. Please rely on the availability status shown above.',
          source: 'fallback',
          ok: false,
        });
        setExplainLoading(false);
      });
  }

  function updateSelectedRoom(update: (r: CampusRoom) => CampusRoom) {
    setRooms((prev) => prev.map((r) => (r.id === selectedRoomId ? update(r) : r)));
  }

  function addBooking(title: string, start: number, end: number) {
    const id = `b${Date.now()}`;
    const color = BOOKING_COLORS[bookings.length % BOOKING_COLORS.length];
    updateSelectedRoom((r) => ({ ...r, bookings: [...r.bookings, { id, title, start, end, color }] }));
  }

  function removeBooking(id: string) {
    updateSelectedRoom((r) => ({ ...r, bookings: r.bookings.filter((b) => b.id !== id) }));
  }

  function resetDemo() {
    setNow(480);
    setRooms(INITIAL_ROOMS);
    setSelectedRoomId(INITIAL_ROOMS[0].id);
    setStartInput('660');
    setEndInput('720');
    setHasChecked(false);
  }

  // Candidate slot shown on the timeline (only when shape is parseable)
  const candidateStart = parsedOk ? startVal : null;
  const candidateEnd = parsedOk && endVal > startVal ? endVal : null;

  // Timeline candidate color mirrors the live result (green/red). When the
  // input shape is invalid, show red. Null while inputs are incomplete.
  const timelineCandidateStatus: boolean | null = useMemo(() => {
    if (!parsedOk || endVal <= startVal) return null;
    if (liveResult) return liveResult.status === 'available';
    return validation.candidateValid ? null : false;
  }, [parsedOk, startVal, endVal, liveResult, validation.candidateValid]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-800">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-slate-900 sm:text-lg">
              Smart Campus Room Availability Checker
            </h1>
            <p className="text-xs text-slate-500">
              Real-time room slot validation · No backend · In-memory mock data
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <RoomPicker rooms={rooms} selectedRoomId={selectedRoomId} onSelect={setSelectedRoomId} />
        </div>

        {/* Room banner — label reflects the live boolean */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2.5">
            <DoorOpen className="h-5 w-5 text-sky-600" />
            <div>
              <p className="text-sm font-semibold text-slate-800">{room.name}</p>
              <p className="text-[11px] text-slate-500">
                Current time: {now} min ({minutesToLabel(now)})
              </p>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              roomBlocked
                ? 'bg-rose-100 text-rose-700'
                : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {roomBlocked ? 'Blocked' : 'Active'}
          </span>
        </div>

        {/* Timeline */}
        <div className="mb-6">
          <Timeline
            bookings={bookings}
            now={now}
            candidateStart={candidateStart}
            candidateEnd={candidateEnd}
            candidateAvailable={timelineCandidateStatus}
            roomBlocked={roomBlocked}
          />
        </div>

        {/* Grid: controls + form */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <ControlPanel
              now={now}
              onNowChange={setNow}
              roomBlocked={roomBlocked}
              onToggleBlocked={() => updateSelectedRoom((r) => ({ ...r, blocked: !r.blocked }))}
              onReset={resetDemo}
            />
            <AddBookingForm onAdd={addBooking} now={now} />
          </div>

          <div className="space-y-6">
            <CandidateForm
              now={now}
              onCheck={handleCheck}
              result={displayedResult}
              fieldErrors={validation.fieldErrors}
              startInput={startInput}
              endInput={endInput}
              onStartChange={setStartInput}
              onEndChange={setEndInput}
            />
            {hasChecked && displayedResult && (
              <ExplainPanel loading={explainLoading} data={explanation} />
            )}
            <BookingsList bookings={bookings} onRemove={removeBooking} />
          </div>
        </div>

        {/* Criteria reference */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-500 sm:p-5">
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Validation Rules</h3>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            <li>• Times are integer minutes (0 ≤ start &lt; end ≤ 1440).</li>
            <li>• Start must be strictly after the current simulated time.</li>
            <li>• Duration cannot exceed 120 minutes.</li>
            <li>• Blocked rooms are rejected instantly.</li>
            <li>• Touching endpoints (end = next start) are not overlaps.</li>
            <li>• Existing bookings are never modified by a check.</li>
          </ul>
        </section>
      </main>
    </div>
  );
}

export default App;
