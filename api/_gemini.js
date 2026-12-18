// Shared helper for the Gemini serverless functions.
// Files prefixed with "_" inside /api are NOT exposed as HTTP endpoints by Vercel.

const DEFAULT_MODEL = 'gemini-2.5-flash';
const MAX_FIELD_LENGTH = 2000;

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Vercel parses JSON bodies automatically, but be defensive about string bodies.
export function readJsonBody(req) {
  const body = req.body;
  if (body && typeof body === 'object') return body;
  if (typeof body === 'string' && body.trim()) {
    try {
      return JSON.parse(body);
    } catch {
      throw new HttpError(400, 'Invalid JSON body');
    }
  }
  throw new HttpError(400, 'Missing JSON body');
}

// Keep only the known plan fields, coerce types and cap length.
export function sanitizePlan(plan) {
  const p = plan && typeof plan === 'object' ? plan : {};
  const text = (v) => String(v ?? '').slice(0, MAX_FIELD_LENGTH);
  const score = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(10, Math.max(0, Math.round(n))) : 5;
  };
  return {
    title: text(p.title),
    summary: text(p.summary),
    routine: text(p.routine),
    year1: text(p.year1),
    year3: text(p.year3),
    year5: text(p.year5),
    questions: text(p.questions),
    love: score(p.love),
    confidence: score(p.confidence),
    resources: score(p.resources)
  };
}

// Calls Gemini and returns the parsed JSON object. The API key is read from the
// server environment only and is sent in a header (never in the URL / frontend).
export async function callGeminiJSON({ systemText, promptText, schema }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new HttpError(500, 'Missing GEMINI_API_KEY on server');

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: promptText }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: schema
    }
  };
  if (systemText) payload.systemInstruction = { parts: [{ text: systemText }] };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const status = response.status === 429 ? 429 : 502;
    throw new HttpError(status, data?.error?.message || `Gemini request failed (${response.status})`);
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new HttpError(502, 'Gemini returned an empty response');
  try {
    return JSON.parse(rawText);
  } catch {
    throw new HttpError(502, 'Gemini returned invalid JSON');
  }
}

export function sendError(res, err, label) {
  const status = err instanceof HttpError ? err.status : 500;
  console.error(`[${label}]`, err);
  return res.status(status).json({
    error: err instanceof HttpError ? err.message : `${label} failed`
  });
}
