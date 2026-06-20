/* ─── board rendering ──────────────────────────────────────────── */

import rough from "roughjs";
import type { BoardElement, ElementId } from "../../types";

export const LOGICAL_W = 1200;
export const LOGICAL_H = 800;

export const GRID_STEP = 40;
export const GRID_TOKEN = "--color-grid";
export const LASSO_TOKEN = "--color-lasso";

/** Read a CSS custom property from :root at draw time. */
function tokenColor(name: string): string {
  if (typeof window === "undefined") return "#000";
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
}

const ARROW_HEAD = 10;

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  rc: ReturnType<typeof rough.canvas>;
  width: number;
  height: number;
}

export function createRenderContext(canvas: HTMLCanvasElement): RenderContext {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  const rc = rough.canvas(canvas);
  return { ctx, rc, width: canvas.width, height: canvas.height };
}

export function clear(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
}

export function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.save();
  ctx.strokeStyle = tokenColor(GRID_TOKEN);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = GRID_STEP; x < w; x += GRID_STEP) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
  }
  for (let y = GRID_STEP; y < h; y += GRID_STEP) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawElement(
  rc: RenderContext,
  el: BoardElement,
  selected = false,
) {
  switch (el.kind) {
    case "stroke":
      drawStroke(rc, el.points, el.color, el.width, el.source);
      break;
    case "text":
      drawText(rc, el.x, el.y, el.text, el.size, el.color, el.source);
      break;
    case "rect":
      drawRect(rc, el.x, el.y, el.w, el.h, el.color, el.fill, el.source);
      break;
    case "arrow":
      drawArrow(rc, el.from, el.to, el.color, el.source);
      break;
    case "circle":
      drawCircle(rc, el.cx, el.cy, el.r, el.color, el.fill, el.source);
      break;
  }
  if (selected) {
    drawSelectionBox(rc, el);
  }
}

function drawStroke(
  rc: RenderContext,
  points: Array<[number, number]>,
  color: string,
  width: number,
  source: "user" | "ai",
) {
  if (points.length < 2) return;
  const d = pointsToPath(points);
  const rough = elRoughness(source);
  rc.rc.path(d, {
    stroke: color,
    strokeWidth: width,
    roughness: rough,
    bowing: 1.2,
    seed: source === "ai" ? 1 : 2,
  });
}

function drawText(
  rc: RenderContext,
  x: number,
  y: number,
  text: string,
  size: number,
  color: string,
  source: "user" | "ai",
) {
  const ctx = rc.ctx;
  ctx.save();
  ctx.font = `${source === "ai" ? "italic " : ""}${size}px "Bricolage Grotesque", system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textBaseline = "alphabetic";
  // rough.js doesn't render text; we draw via 2d context
  ctx.fillText(text, x, y + size);
  ctx.restore();
}

function drawRect(
  rc: RenderContext,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  fill: string | null | undefined,
  source: "user" | "ai",
) {
  const rough = elRoughness(source);
  rc.rc.rectangle(x, y, w, h, {
    stroke: color,
    fill: fill ?? undefined,
    fillStyle: fill ? "solid" : "hachure",
    roughness: rough,
    strokeWidth: 2,
    seed: source === "ai" ? 1 : 2,
  });
}

function drawArrow(
  rc: RenderContext,
  from: [number, number],
  to: [number, number],
  color: string,
  source: "user" | "ai",
) {
  const rough = elRoughness(source);
  rc.rc.line(from[0], from[1], to[0], to[1], {
    stroke: color,
    strokeWidth: 2.5,
    roughness: rough,
    seed: source === "ai" ? 1 : 2,
  });
  // arrowhead
  const ctx = rc.ctx;
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(to[0], to[1]);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-ARROW_HEAD, -ARROW_HEAD / 2);
  ctx.lineTo(-ARROW_HEAD, ARROW_HEAD / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCircle(
  rc: RenderContext,
  cx: number,
  cy: number,
  r: number,
  color: string,
  fill: string | null | undefined,
  source: "user" | "ai",
) {
  const rough = elRoughness(source);
  rc.rc.circle(cx, cy, r, {
    stroke: color,
    fill: fill ?? undefined,
    fillStyle: fill ? "solid" : "hachure",
    roughness: rough,
    strokeWidth: 2,
    seed: source === "ai" ? 1 : 2,
  });
}

function drawSelectionBox(rc: RenderContext, el: BoardElement) {
  const b = elementBounds(el);
  if (!b) return;
  const ctx = rc.ctx;
  ctx.save();
  ctx.strokeStyle = tokenColor(LASSO_TOKEN);
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
  ctx.restore();
}

function elementBounds(el: BoardElement) {
  switch (el.kind) {
    case "stroke": {
      if (el.points.length === 0) return null;
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      for (const [x, y] of el.points) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
      return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
    }
    case "text":
      return { x: el.x, y: el.y, w: el.text.length * el.size * 0.55, h: el.size * 1.2 };
    case "rect":
      return { x: el.x, y: el.y, w: el.w, h: el.h };
    case "circle":
      return { x: el.cx - el.r, y: el.cy - el.r, w: el.r * 2, h: el.r * 2 };
    case "arrow": {
      const minX = Math.min(el.from[0], el.to[0]);
      const minY = Math.min(el.from[1], el.to[1]);
      const maxX = Math.max(el.from[0], el.to[0]);
      const maxY = Math.max(el.from[1], el.to[1]);
      return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
    }
  }
}

function pointsToPath(points: Array<[number, number]>): string {
  if (points.length === 0) return "";
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    d += ` L ${points[i][0]} ${points[i][1]}`;
  }
  return d;
}

function elRoughness(source: "user" | "ai"): number {
  // AI drawings are slightly more polished (roughness 1.0); user keeps a sketchy hand (1.8)
  return source === "ai" ? 1.0 : 1.8;
}

/* ─── hit testing (for eraser + lasso) ─────────────────────────── */

export function pointInElement(
  el: BoardElement,
  p: [number, number],
  tolerance = 8,
): boolean {
  const b = elementBounds(el);
  if (!b) return false;
  const pad = tolerance;
  return (
    p[0] >= b.x - pad &&
    p[0] <= b.x + b.w + pad &&
    p[1] >= b.y - pad &&
    p[1] <= b.y + b.h + pad
  );
}

export function pointInPolygon(
  point: [number, number],
  polygon: Array<[number, number]>,
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect =
      yi > point[1] !== yj > point[1] &&
      point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function elementInPolygon(
  el: BoardElement,
  polygon: Array<[number, number]>,
): boolean {
  const b = elementBounds(el);
  if (!b) return false;
  return pointInPolygon([b.x, b.y], polygon) &&
    pointInPolygon([b.x + b.w, b.y + b.h], polygon);
}

export function centerOf(el: BoardElement): [number, number] {
  const b = elementBounds(el);
  if (!b) return [0, 0];
  return [b.x + b.w / 2, b.y + b.h / 2];
}

export type { ElementId };
