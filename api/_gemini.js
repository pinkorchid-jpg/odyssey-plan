// Shared helper for the Gemini serverless functions.
// Files prefixed with "_" inside /api are NOT exposed as HTTP endpoints by Vercel.

const DEFAULT_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-flash-latest'];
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
// Models are tried in order. Google retires models over time (e.g. gemini-2.5-flash is
// "no longer available to new users"), so we fall back to the next one when a model is
// unavailable. Set GEMINI_MODEL in the environment to force a preferred model first.
function getModelCandidates() {
  const preferred = (process.env.GEMINI_MODEL || '').trim();
  return [...new Set([preferred, ...DEFAULT_MODELS].filter(Boolean))];
}

function isModelUnavailable(status, message) {
  return (
    status === 404 ||
    /no longer available|not found|is not supported|deprecated|unsupported model/i.test(message || '')
  );
}

// Server-side only: log everything useful for Vercel Logs. The API key is never logged.
function logGeminiFailure(model, response, data) {
  console.error('[Gemini API error]', JSON.stringify({
    model,
    httpStatus: response.status,
    errorStatus: data?.error?.status,
    errorCode: data?.error?.code,
    message: data?.error?.message,
    details: data?.error?.details,
    promptFeedback: data?.promptFeedback
  }));
}

async function requestModel(model, apiKey, payload) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

// Calls Gemini and returns the parsed JSON object. The API key is read from the
// server environment only and is sent in a header (never in the URL / frontend).
export async function callGeminiJSON({ systemText, promptText, schema }) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    console.error('[Gemini] GEMINI_API_KEY is not set in the server environment');
    throw new HttpError(500, 'Missing GEMINI_API_KEY on server');
  }

  const payload = {
    contents: [{ role: 'user', parts: [{ text: promptText }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: schema
    }
  };
  if (systemText) payload.systemInstruction = { parts: [{ text: systemText }] };

  const models = getModelCandidates();
  let lastError = null;

  for (const model of models) {
    const { response, data } = await requestModel(model, apiKey, payload);

    if (!response.ok) {
      logGeminiFailure(model, response, data);
      const message = data?.error?.message || `Gemini request failed (${response.status})`;
      lastError = new HttpError(response.status === 429 ? 429 : 502, message);
      if (isModelUnavailable(response.status, message)) continue; // try next model
      throw lastError;
    }

    const candidate = data?.candidates?.[0];
    const rawText = candidate?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!rawText) {
      console.error('[Gemini empty response]', JSON.stringify({
        model,
        finishReason: candidate?.finishReason,
        promptFeedback: data?.promptFeedback
      }));
      throw new HttpError(502, 'Gemini returned an empty response');
    }

    try {
      return JSON.parse(rawText);
    } catch {
      console.error('[Gemini invalid JSON]', JSON.stringify({
        model,
        finishReason: candidate?.finishReason,
        preview: rawText.slice(0, 300)
      }));
      throw new HttpError(502, 'Gemini returned invalid JSON');
    }
  }

  console.error('[Gemini] all candidate models failed:', models.join(', '));
  throw lastError || new HttpError(502, 'No Gemini model available');
}

export function sendError(res, err, label) {
  const status = err instanceof HttpError ? err.status : 500;
  console.error(`[${label}]`, err);
  return res.status(status).json({
    error: err instanceof HttpError ? err.message : `${label} failed`
  });
}
