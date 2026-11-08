import { useEffect, useState } from 'react';
import { Card } from '@/components/Card';
import { Clock, Flag, Plus, RotateCcw } from 'lucide-react';
import { minutesToLabel } from '@/lib/time';
import { isWithinDayBounds, isWithinMaxDuration } from '@/lib/bookingRules';

interface ControlPanelProps {
  now: number;
  onNowChange: (v: number) => void;
  roomBlocked: boolean;
  onToggleBlocked: () => void;
  onReset: () => void;
}

export function ControlPanel({
  now,
  onNowChange,
  roomBlocked,
  onToggleBlocked,
  onReset,
}: ControlPanelProps) {
  const [text, setText] = useState(String(now));

  useEffect(() => {
    setText(String(now));
  }, [now]);

  function commit(v: string) {
    const n = parseInt(v, 10);
    if (!Number.isNaN(n)) onNowChange(Math.min(1440, Math.max(0, n)));
  }

  return (
    <Card>
      <h3 className="mb-3 text-sm font-semibold text-slate-700">Simulation Controls</h3>

      <label className="mb-1 block text-xs font-medium text-slate-500">
        Simulated Current Time (now, minutes past midnight)
      </label>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="number"
            min={0}
            max={1440}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              commit(e.target.value);
            }}
            onBlur={(e) => commit(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
          />
        </div>
        <span className="whitespace-nowrap rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
          {minutesToLabel(now)}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={1440}
        step={1}
        value={now}
        onChange={(e) => onNowChange(parseInt(e.target.value, 10))}
        className="mt-3 w-full accent-sky-600"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={onToggleBlocked}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
            roomBlocked
              ? 'bg-rose-600 text-white hover:bg-rose-700'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
          }`}
        >
          <Flag className="h-4 w-4" />
          {roomBlocked ? 'Room Blocked' : 'Room Active'}
        </button>
        <button
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Demo
        </button>
      </div>
    </Card>
  );
}

interface AddBookingFormProps {
  onAdd: (title: string, start: number, end: number) => void;
  now: number;
}

export function AddBookingForm({ onAdd, now }: AddBookingFormProps) {
  const [title, setTitle] = useState('');
  const [start, setStart] = useState('600');
  const [end, setEnd] = useState('660');
  const [err, setErr] = useState<string | null>(null);

  function submit() {
    const s = parseInt(start, 10);
    const e = parseInt(end, 10);
    const t = title.trim() || 'Untitled';
    if (Number.isNaN(s) || Number.isNaN(e) || !isWithinDayBounds(s, e)) {
      setErr('Need 0 ≤ start < end ≤ 1440.');
      return;
    }
    if (!isWithinMaxDuration(s, e)) {
      setErr('Mock booking duration exceeds 120 min.');
      return;
    }
    if (s < now) {
      setErr(`Start ${s} is before current time ${now}.`);
      return;
    }
    setErr(null);
    onAdd(t, s, e);
    setTitle('');
  }

  return (
    <Card>
      <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
        <Plus className="h-4 w-4 text-sky-600" /> Add Mock Booking
      </h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-1">
          <label className="mb-1 block text-xs font-medium text-slate-500">Label</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. CS101 Lecture"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Start (min)</label>
          <input
            type="number"
            min={0}
            max={1439}
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">End (min)</label>
          <input
            type="number"
            min={1}
            max={1440}
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
          />
        </div>
      </div>
      {err && (
        <p className="mt-2 rounded-md bg-rose-50 px-2 py-1 text-xs text-rose-600">{err}</p>
      )}
      <button
        onClick={submit}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
      >
        <Plus className="h-4 w-4" /> Add Booking
      </button>
    </Card>
  );
}
