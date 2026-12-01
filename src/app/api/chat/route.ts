import { buildSystemPrompt } from "@/lib/assistant/knowledge";
import { demoReply } from "@/lib/assistant/demo-brain";

/**
 * POST /api/chat — the Soirée Concierge.
 *
 * With GEMINI_API_KEY set (in .env.local) replies stream from Google Gemini.
 * Without a key — or if Gemini is unreachable, rate-limited or misconfigured —
 * the built-in demo brain answers instead, so the widget always works.
 * The response is a plain-text stream; `x-concierge-mode` says which brain spoke.
 */

type Msg = { role: "user" | "assistant"; content: string };

const LIMITS = { messages: 24, content: 1500, total: 12_000 };
const RATE = { windowMs: 60_000, max: 20 };
const DEFAULT_MODELS = ["gemini-flash-latest", "gemini-2.5-flash"];
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5_000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < RATE.windowMs)) hits.delete(k);
  }
  return recent.length > RATE.max;
}

function parseMessages(body: unknown): Msg[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) return null;
  const raw = (body as { messages: unknown[] }).messages.slice(-LIMITS.messages);
  const out: Msg[] = [];
  let total = 0;
  for (const m of raw) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim().slice(0, LIMITS.content);
    if (!text) continue;
    total += text.length;
    out.push({ role, content: text });
  }
  while (out.length && out[0].role !== "user") out.shift(); // Gemini wants a user turn first
  if (!out.length || out[out.length - 1].role !== "user" || total > LIMITS.total) return null;
  return out;
}

const encoder = new TextEncoder();

function textResponse(stream: ReadableStream<Uint8Array>, mode: "gemini" | "demo") {
  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "x-concierge-mode": mode,
    },
  });
}

/* ------------------------------------------------------------------ demo */

function demoStream(text: string, signal: AbortSignal) {
  const tokens = text.split(/(\s+)/);
  let i = 0;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (signal.aborted || i >= tokens.length) return controller.close();
      // a few words at a time, at a natural typing cadence
      const chunk = tokens.slice(i, i + 4).join("");
      i += 4;
      controller.enqueue(encoder.encode(chunk));
      await new Promise((r) => setTimeout(r, 28 + Math.random() * 30));
    },
  });
}

/* ---------------------------------------------------------------- gemini */

async function* geminiText(res: Response): AsyncGenerator<string> {
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += value;
      let nl: number;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") continue;
        let json: { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[]; error?: { message?: string } };
        try {
          json = JSON.parse(data);
        } catch {
          continue;
        }
        if (json.error) throw new Error(json.error.message ?? "Gemini stream error");
        for (const p of json.candidates?.[0]?.content?.parts ?? []) if (typeof p.text === "string" && !p.thought && p.text) yield p.text;
      }
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}

async function geminiStream(key: string, messages: Msg[], signal: AbortSignal): Promise<ReadableStream<Uint8Array> | null> {
  const preferred = process.env.GEMINI_MODEL?.trim();
  const models = [...new Set([preferred, ...DEFAULT_MODELS].filter(Boolean) as string[])];
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
    contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
  });

  for (const model of models) {
    let res: Response;
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body,
        signal: AbortSignal.any([signal, AbortSignal.timeout(25_000)]),
        cache: "no-store",
      });
    } catch (err) {
      console.warn(`[concierge] Gemini request failed (${model}):`, (err as Error).message);
      return null;
    }
    if (res.status === 404) {
      console.warn(`[concierge] Model "${model}" not found — trying the next one.`);
      continue;
    }
    if (!res.ok || !res.body) {
      console.warn(`[concierge] Gemini responded ${res.status} for ${model}:`, (await res.text().catch(() => "")).slice(0, 300));
      return null;
    }

    // Wait for the first words before committing, so a blocked or empty reply can still fall back.
    const it = geminiText(res);
    let first: IteratorResult<string>;
    try {
      first = await it.next();
    } catch (err) {
      console.warn(`[concierge] Gemini stream error (${model}):`, (err as Error).message);
      return null;
    }
    if (first.done) return null;

    return new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(first.value));
      },
      async pull(controller) {
        try {
          const { value, done } = await it.next();
          if (done) return controller.close();
          controller.enqueue(encoder.encode(value));
        } catch {
          controller.enqueue(encoder.encode("\n\n_The connection dropped. Please try again, or message us on WhatsApp._"));
          controller.close();
        }
      },
      async cancel() {
        await it.return(undefined);
      },
    });
  }
  return null;
}

/* ------------------------------------------------------------------ POST */

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const messages = parseMessages(body);
  if (!messages) return Response.json({ error: "Invalid conversation." }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  if (rateLimited(ip)) {
    return new Response("You're sending messages a little quickly. Give me a moment and try again.", {
      status: 429,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Retry-After": "30" },
    });
  }

  const key = process.env.GEMINI_API_KEY?.trim();
  if (key) {
    const stream = await geminiStream(key, messages, req.signal);
    if (stream) return textResponse(stream, "gemini");
  }
  return textResponse(demoStream(demoReply(messages), req.signal), "demo");
}
