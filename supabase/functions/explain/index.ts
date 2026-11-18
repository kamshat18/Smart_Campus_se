// Edge function: explain
// Produces an AI-style explanation of a room-availability result.
// Mock by default (no external LLM key required). Falls back safely on
// timeout, error, or missing/unavailable key (AC4).
//
// Input (JSON): { result, context }
//   result: { status: 'available' | 'unavailable', message?, reasons? }
//   context: { roomName, start, end, now }
// Output (JSON): { explanation, source, ok }
//   source: 'mock' | 'live' | 'fallback'

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const MAX_EXPLANATION_LEN = 600;
const FALLBACK = "An AI explanation could not be generated. Please rely on the availability status shown above.";

type AvailabilityResult =
  | { status: "available"; message: string }
  | { status: "unavailable"; reasons: string[] };

interface Context {
  roomName: string;
  start: number;
  end: number;
  now: number;
}

interface ExplainRequest {
  result: AvailabilityResult;
  context: Context;
}

function isAvailabilityResult(v: unknown): v is AvailabilityResult {
  if (typeof v !== "object" || v === null) return false;
  const r = v as Record<string, unknown>;
  if (r.status !== "available" && r.status !== "unavailable") return false;
  if (r.status === "available") return typeof r.message === "string";
  return (
    Array.isArray(r.reasons) && r.reasons.every((x) => typeof x === "string")
  );
}

function isContext(v: unknown): v is Context {
  if (typeof v !== "object" || v === null) return false;
  const c = v as Record<string, unknown>;
  return (
    typeof c.roomName === "string" &&
    typeof c.start === "number" && Number.isFinite(c.start) &&
    typeof c.end === "number" && Number.isFinite(c.end) &&
    typeof c.now === "number" && Number.isFinite(c.now)
  );
}

function sanitize(text: string): string {
  // AC3 output validation: clamp length, strip control chars.
  const cleaned = text.replace(/[\u0000-\u001F\u007F]/g, "").trim();
  return cleaned.length > MAX_EXPLANATION_LEN
    ? cleaned.slice(0, MAX_EXPLANATION_LEN)
    : cleaned;
}

const MAX_LABEL_LEN = 100;

function sanitizeLabel(label: string): string {
  // Strip control chars and clamp length so a malicious room name cannot
  // inject instructions into the LLM prompt or blow up the output.
  return label.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, MAX_LABEL_LEN);
}

// Deterministic mock generator: explanation agrees with the result and uses
// ONLY facts from the provided context (no invented booking details, AC2).
function mockExplanation(req: ExplainRequest): string {
  const { result, context } = req;
  const roomName = sanitizeLabel(context.roomName);
  const slot = `${context.start}:00–${context.end}:00 (room "${roomName}")`;
  if (result.status === "available") {
    return `The slot ${slot} is available. No existing bookings conflict with the requested time, the room is not blocked, and the duration is within the allowed limit.`;
  }
  const reasons = result.reasons.join("; ");
  return `The slot ${slot} is unavailable. Reason(s): ${reasons}. No booking has been created — this is an explanation only.`;
}

async function callLiveLLM(req: ExplainRequest): Promise<string> {
  // If an LLM_API_KEY secret is configured, proxy to the provider here.
  // Kept as a stub so the mock remains the default path.
  const _key = Deno.env.get("LLM_API_KEY");
  if (!_key) throw new Error("LLM_API_KEY not configured");
  // A real implementation would fetch() the provider with a timeout.
  // Unreachable in mock-by-default mode.
  throw new Error("Live LLM provider not implemented");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      // AC3: malformed input -> safe fallback
      return new Response(
        JSON.stringify({ explanation: FALLBACK, source: "fallback", ok: false }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { result, context } = (body ?? {}) as Partial<ExplainRequest>;
    // AC3: empty / malformed / missing fields -> safe fallback
    if (!isAvailabilityResult(result) || !isContext(context)) {
      return new Response(
        JSON.stringify({ explanation: FALLBACK, source: "fallback", ok: false }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const request: ExplainRequest = { result, context };

    let explanation: string;
    let source: "mock" | "live" | "fallback";
    try {
      const raw = await callLiveLLM(request);
      explanation = sanitize(raw);
      source = "live";
    } catch (err) {
      // AC4: timeout, error, or unavailable key -> safe fallback to the
      // deterministic mock (which always agrees with the result).
      explanation = sanitize(mockExplanation(request));
      source = "mock";
      void err;
    }

    // AC3: output validation — reject overly long / empty output
    if (!explanation) {
      return new Response(
        JSON.stringify({ explanation: FALLBACK, source: "fallback", ok: false }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ explanation, source, ok: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    // AC4: any uncaught error -> safe fallback
    return new Response(
      JSON.stringify({ explanation: FALLBACK, source: "fallback", ok: false }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
