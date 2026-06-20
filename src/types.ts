/* ─── shared types ─────────────────────────────────────────────── */

export type Tool = "pen" | "eraser" | "lasso" | "text";

export type ProviderId = "anthropic" | "deepseek" | "opencode";

export interface ModelOption {
  id: string;
  label: string;
  vision: boolean;
}

export interface ProviderConfig {
  id: ProviderId;
  label: string;
  baseUrl: string;
  models: ModelOption[];
  needsKey: boolean;
  docs: string;
}

/* ─── board elements (logical coords, 1200x800) ────────────────── */

export type ElementId = string;

export interface BaseElement {
  id: ElementId;
  source: "user" | "ai";
}

export interface StrokeElement extends BaseElement {
  kind: "stroke";
  points: Array<[number, number]>;
  color: string;
  width: number;
}

export interface TextElement extends BaseElement {
  kind: "text";
  x: number;
  y: number;
  text: string;
  size: number;
  color: string;
}

export interface RectElement extends BaseElement {
  kind: "rect";
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  fill?: string | null;
}

export interface ArrowElement extends BaseElement {
  kind: "arrow";
  from: [number, number];
  to: [number, number];
  color: string;
}

export interface CircleElement extends BaseElement {
  kind: "circle";
  cx: number;
  cy: number;
  r: number;
  color: string;
  fill?: string | null;
}

export type BoardElement =
  | StrokeElement
  | TextElement
  | RectElement
  | ArrowElement
  | CircleElement;

/* ─── AI draw tool schema ──────────────────────────────────────── */

export type DrawAction =
  | { action: "stroke"; points: Array<[number, number]>; color?: string; width?: number }
  | { action: "text"; x: number; y: number; text: string; size?: number; color?: string }
  | { action: "rect"; x: number; y: number; w: number; h: number; color?: string; fill?: string | null }
  | { action: "arrow"; from: [number, number]; to: [number, number]; color?: string }
  | { action: "circle"; cx: number; cy: number; r: number; color?: string; fill?: string | null };

export interface AIResponse {
  text: string;
  draw: DrawAction[];
}

/* ─── chat ─────────────────────────────────────────────────────── */

export type MessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  imageDataUrl?: string;
  drawActions?: DrawAction[];
  timestamp: number;
  error?: boolean;
}

/* ─── app config (persisted) ───────────────────────────────────── */

export interface AppConfig {
  provider: ProviderId;
  model: string;
  apiKeys: Record<ProviderId, string>;
  opencodeBaseUrl: string;
  penColor: string;
  penWidth: number;
}
