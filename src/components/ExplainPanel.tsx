import { Sparkles, AlertCircle } from 'lucide-react';
import type { ExplainResponse } from '@/lib/explain';
import { Card } from '@/components/Card';

interface ExplainPanelProps {
  loading: boolean;
  data: ExplainResponse | null;
}

const SOURCE_LABEL: Record<ExplainResponse['source'], string> = {
  mock: 'AI-generated explanation (mock)',
  live: 'AI-generated explanation (live)',
  fallback: 'Explanation unavailable',
};

export function ExplainPanel({ loading, data }: ExplainPanelProps) {
  if (loading) {
    return (
      <Card>
        <div className="flex items-center gap-2 text-slate-500">
          <Sparkles className="h-4 w-4 animate-pulse text-sky-500" />
          <span className="text-xs">Generating AI explanation…</span>
        </div>
      </Card>
    );
  }

  if (!data) return null;

  const isFallback = data.source === 'fallback' || !data.ok;

  return (
    <Card>
      <div className="flex items-center gap-1.5">
        {isFallback ? (
          <AlertCircle className="h-4 w-4 text-amber-500" />
        ) : (
          <Sparkles className="h-4 w-4 text-sky-500" />
        )}
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {SOURCE_LABEL[data.source]}
        </span>
      </div>
      <p
        className={`mt-1.5 text-xs leading-relaxed ${
          isFallback ? 'text-slate-500' : 'text-slate-700'
        }`}
      >
        {data.explanation}
      </p>
      <p className="mt-2 text-[10px] text-slate-400">
        This is an AI-generated explanation, not a confirmed booking. Refer to the availability status above.
      </p>
    </Card>
  );
}
