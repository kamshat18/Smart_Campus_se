import type { AvailabilityResult } from './types';

export interface ExplainContext {
  roomName: string;
  start: number;
  end: number;
  now: number;
}

export interface ExplainResponse {
  explanation: string;
  source: 'mock' | 'live' | 'fallback';
  ok: boolean;
}

const FALLBACK_TEXT =
  'An AI explanation could not be generated. Please rely on the availability status shown above.';

const MAX_LEN = 600;
const MAX_LABEL_LEN = 100;

function clamp(text: string): string {
  return text.length > MAX_LEN ? text.slice(0, MAX_LEN) : text;
}

function sanitizeLabel(label: string): string {
  // eslint-disable-next-line no-control-regex -- intentional: strip control chars
  return label.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, MAX_LABEL_LEN);
}

// Output validation (AC3): strip control chars, clamp length, reject empty.
function validateOutput(raw: unknown): ExplainResponse | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const explanation = typeof r.explanation === 'string' ? r.explanation : '';
  // eslint-disable-next-line no-control-regex -- intentional: strip control chars for AC3 output validation
  const cleaned = explanation.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned) return null;
  const source =
    r.source === 'mock' || r.source === 'live' || r.source === 'fallback'
      ? (r.source as ExplainResponse['source'])
      : 'fallback';
  return {
    explanation: clamp(cleaned),
    source,
    ok: r.ok === true,
  };
}

// Deterministic mock used when the edge function is unreachable (AC4).
export function mockExplain(
  result: AvailabilityResult,
  context: ExplainContext
): ExplainResponse {
  const slot = `${context.start}:00–${context.end}:00 (room "${sanitizeLabel(context.roomName)}")`;
  const text =
    result.status === 'available'
      ? `The slot ${slot} is available. No existing bookings conflict with the requested time, the room is not blocked, and the duration is within the allowed limit.`
      : `The slot ${slot} is unavailable. Reason(s): ${result.reasons.join('; ')}. No booking has been created — this is an explanation only.`;
  return { explanation: clamp(text), source: 'mock', ok: true };
}

export const FALLBACK: ExplainResponse = {
  explanation: FALLBACK_TEXT,
  source: 'fallback',
  ok: false,
};

/**
 * Fetch an AI-generated explanation from the server-side adapter.
 * Mock by default; falls back safely on network error, non-2xx, malformed
 * body, or timeout (AC4). Never throws.
 */
export async function fetchExplanation(
  result: AvailabilityResult,
  context: ExplainContext
): Promise<ExplainResponse> {
  const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/explain`;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return { ...mockExplain(result, context) };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${anonKey}`,
      },
      body: JSON.stringify({ result, context }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) return { ...mockExplain(result, context) };
    const json: unknown = await res.json();
    const validated = validateOutput(json);
    return validated ?? { ...mockExplain(result, context) };
  } catch {
    // AC4: network error / timeout / bad JSON -> deterministic mock fallback
    return { ...mockExplain(result, context) };
  }
}
