import type { AIResponse, BoardElement, DrawAction, ElementId } from "../../types";
import { AI_DRAW_PALETTE } from "./providers";

/**
 * Parse a raw model reply into a clean text + draw list.
 * Tolerates code fences, trailing whitespace, and malformed JSON.
 */
export function parseAIResponse(raw: string): AIResponse {
  if (!raw || typeof raw !== "string") {
    return { text: "", draw: [] };
  }

  // Try fenced JSON first
  const fence = raw.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
  let jsonText: string | null = fence?.[1] ?? null;

  // Else find a {"draw": ...} block
  if (!jsonText) {
    const idx = raw.lastIndexOf('{"draw":');
    if (idx !== -1) {
      jsonText = extractBalancedJsonObject(raw, idx);
    }
  }

  if (!jsonText) {
    return { text: raw.trim(), draw: [] };
  }

  try {
    const parsed = JSON.parse(jsonText) as { draw?: DrawAction[] };
    const text = stripTrailingJson(raw, jsonText);
    return {
      text: text.trim(),
      draw: Array.isArray(parsed.draw) ? parsed.draw : [],
    };
  } catch {
    return { text: raw.trim(), draw: [] };
  }
}

function extractBalancedJsonObject(s: string, start: number): string | null {
  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (c === "\\") {
      escape = true;
      continue;
    }
    if (c === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (c === "{") depth++;
    if (c === "}") {
      depth--;
      if (depth === 0) return s.slice(start, i + 1);
    }
  }
  return null;
}

function stripTrailingJson(raw: string, jsonText: string): string {
  const idx = raw.lastIndexOf(jsonText);
  if (idx === -1) return raw;
  return raw.slice(0, idx);
}

/** Normalize a model draw action to a BoardElement[] with valid ids. */
const fallbackColor = AI_DRAW_PALETTE.ink;

export function drawActionsToElements(
  actions: DrawAction[],
  source: "ai" = "ai",
): BoardElement[] {
  const out: BoardElement[] = [];
  for (const a of actions) {
    const id = `ai-${Math.random().toString(36).slice(2, 10)}` as ElementId;
    switch (a.action) {
      case "stroke":
        if (a.points && a.points.length >= 2) {
          out.push({
            id,
            kind: "stroke",
            source,
            points: a.points,
            color: a.color || fallbackColor,
            width: a.width ?? 3,
          });
        }
        break;
      case "text":
        if (typeof a.text === "string" && a.text.length > 0) {
          out.push({
            id,
            kind: "text",
            source,
            x: a.x,
            y: a.y,
            text: a.text,
            size: a.size ?? 20,
            color: a.color || fallbackColor,
          });
        }
        break;
      case "rect":
        out.push({
          id,
          kind: "rect",
          source,
          x: a.x,
          y: a.y,
          w: a.w,
          h: a.h,
          color: a.color || fallbackColor,
          fill: a.fill ?? null,
        });
        break;
      case "arrow":
        out.push({
          id,
          kind: "arrow",
          source,
          from: a.from,
          to: a.to,
          color: a.color || AI_DRAW_PALETTE.accent,
        });
        break;
      case "circle":
        out.push({
          id,
          kind: "circle",
          source,
          cx: a.cx,
          cy: a.cy,
          r: a.r,
          color: a.color || fallbackColor,
          fill: a.fill ?? null,
        });
        break;
    }
  }
  return out;
}
