import { useMemo, useState } from 'react';
import { Check, DoorOpen, Users } from 'lucide-react';
import type { CampusRoom } from '@/lib/types';
import { filterRooms, getEquipmentOptions } from '@/lib/roomFilters';
import { Card } from '@/components/Card';

interface RoomPickerProps {
  rooms: CampusRoom[];
  selectedRoomId: string;
  onSelect: (id: string) => void;
}

export function RoomPicker({ rooms, selectedRoomId, onSelect }: RoomPickerProps) {
  const [attendeesText, setAttendeesText] = useState('1');
  const [requiredEquipment, setRequiredEquipment] = useState<string[]>([]);

  const attendees = Math.max(1, parseInt(attendeesText, 10) || 1);
  const equipmentOptions = useMemo(() => getEquipmentOptions(rooms), [rooms]);
  const matches = useMemo(
    () => filterRooms(rooms, attendees, requiredEquipment),
    [rooms, attendees, requiredEquipment]
  );

  function toggleEquipment(item: string) {
    setRequiredEquipment((prev) =>
      prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item]
    );
  }

  return (
    <Card>
      <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
        <DoorOpen className="h-4 w-4 text-sky-600" /> Find a Room
      </h3>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">Attendees</label>
          <div className="relative">
            <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="number"
              min={1}
              value={attendeesText}
              onChange={(e) => setAttendeesText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
            />
          </div>
        </div>

        <fieldset>
          <legend className="mb-1 text-xs font-medium text-slate-500">Required equipment</legend>
          <div className="flex flex-wrap gap-2">
            {equipmentOptions.map((item) => {
              const checked = requiredEquipment.includes(item);
              return (
                <label
                  key={item}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                    checked
                      ? 'border-sky-500 bg-sky-50 text-sky-700'
                      : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleEquipment(item)}
                    className="sr-only"
                  />
                  {checked && <Check className="h-3 w-3" />}
                  {item}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      {matches.length === 0 ? (
        <p className="mt-4 rounded-lg bg-slate-50 px-3 py-6 text-center text-xs text-slate-400">
          No rooms match these filters. Try fewer attendees or fewer equipment requirements.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {matches.map((r) => {
            const selected = r.id === selectedRoomId;
            return (
              <li key={r.id}>
                <button
                  onClick={() => onSelect(r.id)}
                  aria-pressed={selected}
                  className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
                    selected
                      ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-200'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-slate-800">{r.name}</span>
                    {r.blocked && (
                      <span className="flex-shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                        Blocked
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Capacity {r.capacity} · {r.equipment.join(', ')}
                  </p>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
