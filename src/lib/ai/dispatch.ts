/* ─── provider API call dispatcher ─────────────────────────────── */

import type { ChatMessage, ProviderId } from "../../types";
import { providerPresets } from "./providers";
import { SYSTEM_PROMPT } from "./systemPrompt";

export interface ChatRequest {
  provider: ProviderId;
  model: string;
  apiKey: string;
  baseUrlOverride?: string;
  messages: ChatMessage[];
  signal?: AbortSignal;
  onDelta: (text: string) => void;
}

export class ProviderError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

export async function sendChat(req: ChatRequest): Promise<string> {
  const preset = providerPresets[req.provider];
  if (!req.apiKey) {
    throw new ProviderError(
      `No API key set for ${preset.label}. Open Settings to add one.`,
    );
  }
  switch (req.provider) {
    case "anthropic":
      return sendAnthropic(req);
    case "deepseek":
      return sendOpenAICompat(req, preset.baseUrl, "deepseek");
    case "opencode":
      return sendOpenAICompat(req, req.baseUrlOverride || preset.baseUrl, "opencode");
  }
}

/* ─── Anthropic (Claude Code) ──────────────────────────────────── */

async function sendAnthropic(req: ChatRequest): Promise<string> {
  const messages = toAnthropicMessages(req.messages);
  const body = {
    model: req.model,
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages,
    stream: true,
  };
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": req.apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify(body),
    signal: req.signal,
  });
  if (!res.ok || !res.body) {
    const errText = await safeText(res);
    throw new ProviderError(
      `Anthropic ${res.status}: ${errText || res.statusText}`,
      res.status,
    );
  }
  return readSse(res.body, (event) => {
    if (event.type === "content_block_delta" && event.delta?.type === "text_delta") {
      req.onDelta(event.delta.text);
    }
  });
}

function toAnthropicMessages(messages: ChatMessage[]) {
  return messages
    .filter((m) => m.role !== "system")
    .map((m) => {
      if (m.role === "user") {
        if (m.imageDataUrl) {
          return {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/png",
                  data: stripDataUrlPrefix(m.imageDataUrl),
                },
              },
              { type: "text", text: m.text || "(see board)" },
            ],
          };
        }
        return { role: "user", content: m.text };
      }
      return { role: "assistant", content: m.text };
    });
}

/* ─── OpenAI-compatible (DeepSeek, OpenCode) ───────────────────── */

async function sendOpenAICompat(
  req: ChatRequest,
  baseUrl: string,
  providerLabel: string,
): Promise<string> {
  const url = `${baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const body = {
    model: req.model,
    max_tokens: 2048,
    stream: true,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...toOpenAIMessages(req.messages),
    ],
  };
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${req.apiKey}`,
    },
    body: JSON.stringify(body),
    signal: req.signal,
  });
  if (!res.ok || !res.body) {
    const errText = await safeText(res);
    throw new ProviderError(
      `${providerLabel} ${res.status}: ${errText || res.statusText}`,
      res.status,
    );
  }
  return readSse(res.body, (event) => {
    const choice = event.choices?.[0];
    const delta = choice?.delta?.content;
    if (typeof delta === "string") {
      req.onDelta(delta);
    }
  });
}

function toOpenAIMessages(messages: ChatMessage[]) {
  return messages
    .filter((m) => m.role !== "system")
    .map((m) => {
      if (m.role === "user") {
        if (m.imageDataUrl) {
          return {
            role: "user",
            content: [
              { type: "text", text: m.text || "(see board)" },
              {
                type: "image_url",
                image_url: { url: m.imageDataUrl },
              },
            ],
          };
        }
        return { role: "user", content: m.text };
      }
      return { role: "assistant", content: m.text };
    });
}

/* ─── SSE reader ───────────────────────────────────────────────── */

interface SseEvent {
  type?: string;
  delta?: { type?: string; text?: string };
  choices?: Array<{ delta?: { content?: string } }>;
  [k: string]: unknown;
}

async function readSse(
  body: ReadableStream<Uint8Array>,
  onEvent: (e: SseEvent) => void,
): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let full = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf("\n\n")) !== -1) {
      const frame = buf.slice(0, idx);
      buf = buf.slice(idx + 2);
      const line = frame.split("\n").find((l) => l.startsWith("data:"));
      if (!line) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        const evt = JSON.parse(data) as SseEvent;
        onEvent(evt);
        const d =
          (evt.delta?.text as string | undefined) ??
          (evt.choices?.[0]?.delta?.content as string | undefined);
        if (typeof d === "string") full += d;
      } catch {
        /* ignore malformed events */
      }
    }
  }
  return full;
}

/* ─── helpers ──────────────────────────────────────────────────── */

function stripDataUrlPrefix(s: string): string {
  const i = s.indexOf(",");
  return i === -1 ? s : s.slice(i + 1);
}

async function safeText(res: Response): Promise<string> {
  try {
    return (await res.text()).slice(0, 500);
  } catch {
    return "";
  }
}
