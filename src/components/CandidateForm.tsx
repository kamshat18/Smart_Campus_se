import { CheckCircle2, XCircle, Search, Sparkles } from 'lucide-react';
import type { AvailabilityResult } from '@/lib/types';
import type { ExplainResponse } from '@/lib/explain';
import { minutesToLabel } from '@/lib/time';
import { Card } from '@/components/Card';
import { ExplainPanel } from '@/components/ExplainPanel';

interface CandidateFormProps {
  now: number;
  onCheck: () => void;
  result: AvailabilityResult | null;
  fieldErrors: { start?: string; end?: string };
  startInput: string;
  endInput: string;
  onStartChange: (v: string) => void;
  onEndChange: (v: string) => void;
  onExplain: () => void;
  explainLoading: boolean;
  explanation: ExplainResponse | null;
}

export function CandidateForm({
  now,
  onCheck,
  result,
  fieldErrors,
  startInput,
  endInput,
  onStartChange,
  onEndChange,
  onExplain,
  explainLoading,
  explanation,
}: CandidateFormProps) {
  const startVal = parseInt(startInput, 10);
  const endVal = parseInt(endInput, 10);
  const hasValidNumbers = !Number.isNaN(startVal) && !Number.isNaN(endVal);

  return (
    <Card>
      <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
        <Search className="h-4 w-4 text-sky-600" /> Check Availability
      </h3>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">
            Candidate Start (min)
          </label>
          <input
            type="number"
            min={0}
            max={1439}
            value={startInput}
            onChange={(e) => onStartChange(e.target.value)}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 ${
              fieldErrors.start
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-sky-500 focus:ring-sky-200'
            }`}
          />
          {fieldErrors.start && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.start}</p>
          )}
          {!fieldErrors.start && hasValidNumbers && (
            <p className="mt-1 text-xs text-slate-400">{minutesToLabel(startVal)}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">
            Candidate End (min)
          </label>
          <input
            type="number"
            min={1}
            max={1440}
            value={endInput}
            onChange={(e) => onEndChange(e.target.value)}
            className={`w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 ${
              fieldErrors.end
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-sky-500 focus:ring-sky-200'
            }`}
          />
          {fieldErrors.end && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.end}</p>
          )}
          {!fieldErrors.end && hasValidNumbers && (
            <p className="mt-1 text-xs text-slate-400">
              {minutesToLabel(endVal)} · {endVal - startVal} min
            </p>
          )}
        </div>
      </div>

      <button
        onClick={() => {
          onCheck();
        }}
        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
      >
        <Search className="h-4 w-4" /> Check Availability
      </button>

      {result && (
        <>
          <ResultBadge result={result} />
          <button
            onClick={onExplain}
            disabled={explainLoading}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {explainLoading ? 'Explaining…' : 'Explain availability'}
          </button>
        </>
      )}

      {(explainLoading || explanation) && result && (
        <ExplainPanel loading={explainLoading} data={explanation} />
      )}

      <p className="mt-3 text-[11px] text-slate-400">
        Current simulated time: <span className="font-medium text-slate-500">{now} min</span> ({minutesToLabel(now)}). Start must be strictly after this value.
      </p>
    </Card>
  );
}

function ResultBadge({ result }: { result: AvailabilityResult }) {
  if (result.status === 'available') {
    return (
      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span className="text-sm font-bold uppercase tracking-wide text-emerald-700">
            Available
          </span>
        </div>
        <p className="mt-1 text-xs text-emerald-700">{result.message}</p>
      </div>
    );
  }
  return (
    <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3">
      <div className="flex items-center gap-2">
        <XCircle className="h-5 w-5 text-rose-600" />
        <span className="text-sm font-bold uppercase tracking-wide text-rose-700">
          Unavailable
        </span>
      </div>
      <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-xs text-rose-700">
        {result.reasons.map((r, i) => (
          <li key={i}>
            <span className="font-mono text-[10px] text-rose-500">
              [{result.reasonCodes[i]}]
            </span>{' '}
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}
