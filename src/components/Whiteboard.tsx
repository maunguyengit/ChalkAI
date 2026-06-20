import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useStore } from "../state/store";
import {
  createRenderContext,
  clear as clearCanvas,
  drawGrid,
  drawElement,
  elementInPolygon,
  pointInElement,
  LOGICAL_H,
  LOGICAL_W,
} from "../lib/canvas/render";
import { clientToCanvas } from "../lib/canvas/coords";
import type { BoardElement, StrokeElement, TextElement } from "../types";
import { uid } from "../state/store";

export function Whiteboard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rcRef = useRef<ReturnType<typeof createRenderContext> | null>(null);

  const elements = useStore((s) => s.elements);
  const selectedTool = useStore((s) => s.selectedTool);
  const penColor = useStore((s) => s.penColor);
  const penWidth = useStore((s) => s.penWidth);
  const addElement = useStore((s) => s.addElement);
  const addElements = useStore((s) => s.addElements);
  const replaceElements = useStore((s) => s.replaceElements);

  const [inProgress, setInProgress] = useState<BoardElement | null>(null);
  const [selectionBox, setSelectionBox] = useState<Array<[number, number]>>(
    [],
  );
  const [editingText, setEditingText] = useState<{
    x: number;
    y: number;
    value: string;
  } | null>(null);
  const textInputRef = useRef<HTMLTextAreaElement>(null);

  /* initialize render context once the canvas mounts */
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = LOGICAL_W;
    canvas.height = LOGICAL_H;
    rcRef.current = createRenderContext(canvas);
  }, []);

  /* redraw on any change */
  useEffect(() => {
    const canvas = canvasRef.current;
    const rc = rcRef.current;
    if (!canvas || !rc) return;
    const ctx = rc.ctx;
    clearCanvas(ctx, canvas.width, canvas.height);
    drawGrid(ctx, canvas.width, canvas.height);
    for (const el of elements) {
      drawElement(rc, el);
    }
    if (inProgress) {
      drawElement(rc, inProgress);
    }
    if (selectionBox.length > 1) {
      drawLassoOverlay(ctx, selectionBox);
    }
  }, [elements, inProgress, selectionBox]);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (editingText) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.setPointerCapture(e.pointerId);
      const pt = clientToCanvas(e, canvas);

      if (selectedTool === "pen") {
        const stroke: StrokeElement = {
          id: uid(),
          kind: "stroke",
          source: "user",
          points: [pt],
          color: penColor,
          width: penWidth,
        };
        setInProgress(stroke);
      } else if (selectedTool === "text") {
        setEditingText({ x: pt[0], y: pt[1], value: "" });
      } else if (selectedTool === "eraser") {
        const newEls = elements.filter((el) => !pointInElement(el, pt, 14));
        if (newEls.length !== elements.length) {
          replaceElements(newEls);
        }
        setInProgress({
          id: "eraser-cursor",
          kind: "stroke",
          source: "user",
          points: [pt, pt],
          color: penColor,
          width: 1,
        });
      } else if (selectedTool === "lasso") {
        setSelectionBox([pt]);
      }
    },
    [
      selectedTool,
      penColor,
      penWidth,
      elements,
      replaceElements,
      editingText,
    ],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (editingText) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const pt = clientToCanvas(e, canvas);

      if (selectedTool === "pen" && inProgress && inProgress.kind === "stroke") {
        const last = inProgress.points[inProgress.points.length - 1];
        // drop points that are too close to reduce noise
        if (Math.hypot(pt[0] - last[0], pt[1] - last[1]) < 1.5) return;
        setInProgress({
          ...inProgress,
          points: [...inProgress.points, pt],
        });
      } else if (selectedTool === "eraser" && inProgress) {
        const removed = elements.filter((el) => !pointInElement(el, pt, 14));
        if (removed.length !== elements.length) {
          replaceElements(removed);
        }
      } else if (selectedTool === "lasso" && selectionBox.length > 0) {
        setSelectionBox((prev) => [...prev, pt]);
      }
    },
    [selectedTool, inProgress, elements, replaceElements, selectionBox, editingText],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (canvas && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }

      if (selectedTool === "pen" && inProgress && inProgress.kind === "stroke") {
        if (inProgress.points.length > 1) {
          addElement(inProgress);
        }
        setInProgress(null);
      } else if (selectedTool === "eraser" && inProgress) {
        setInProgress(null);
      } else if (selectedTool === "lasso" && selectionBox.length > 3) {
        const closed = [...selectionBox, selectionBox[0]];
        const survivors = elements.filter((el) => !elementInPolygon(el, closed));
        if (survivors.length !== elements.length) {
          replaceElements(survivors);
        }
        setSelectionBox([]);
      } else if (selectedTool === "lasso") {
        setSelectionBox([]);
      }
    },
    [selectedTool, inProgress, selectionBox, elements, addElement, replaceElements],
  );

  /* commit text element on blur / enter (without shift) */
  const commitText = useCallback(() => {
    if (!editingText) return;
    const value = editingText.value.trim();
    if (value) {
      const el: TextElement = {
        id: uid(),
        kind: "text",
        source: "user",
        x: editingText.x,
        y: editingText.y,
        text: value,
        size: 22,
        color: penColor,
      };
      addElement(el);
    }
    setEditingText(null);
  }, [editingText, penColor, addElement]);

  /* keyboard shortcuts: tool switching + undo + escape */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (editingText) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "z") {
        e.preventDefault();
        useStore.getState().undo();
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "p") useStore.getState().setTool("pen");
      else if (k === "e") useStore.getState().setTool("eraser");
      else if (k === "l") useStore.getState().setTool("lasso");
      else if (k === "t") useStore.getState().setTool("text");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editingText]);

  /* publish a snapshot getter to a global ref so ChatPanel can capture */
  useEffect(() => {
    (window as unknown as { __chalkaiSnapshot?: () => string | null }).__chalkaiSnapshot =
      () => canvasRef.current?.toDataURL("image/png") ?? null;
    (window as unknown as { __chalkaiClearAi?: () => void }).__chalkaiClearAi = () =>
      useStore.getState().clearBoard("ai");
    (window as unknown as { __chalkaiAddElements?: (els: BoardElement[]) => void }).__chalkaiAddElements =
      (els) => addElements(els);
  }, [addElements]);

  return (
    <div className="whiteboard" ref={containerRef}>
      <div className="whiteboard__stage">
        <canvas
          ref={canvasRef}
          className="whiteboard__canvas"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          style={{ cursor: cursorFor(selectedTool) }}
        />
        {editingText && (
          <textarea
            ref={textInputRef}
            className="whiteboard__text-input"
            autoFocus
            value={editingText.value}
            onChange={(e) =>
              setEditingText((s) => (s ? { ...s, value: e.target.value } : s))
            }
            onBlur={commitText}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                commitText();
              }
              if (e.key === "Escape") {
                e.preventDefault();
                setEditingText(null);
              }
            }}
            style={{
              left: `${(editingText.x / LOGICAL_W) * 100}%`,
              top: `${(editingText.y / LOGICAL_H) * 100}%`,
              color: penColor,
            }}
          />
        )}
      </div>
    </div>
  );
}

function cursorFor(tool: string): string {
  switch (tool) {
    case "pen":
      return "crosshair";
    case "eraser":
      return "cell";
    case "lasso":
      return "crosshair";
    case "text":
      return "text";
    default:
      return "default";
  }
}

function drawLassoOverlay(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>,
) {
  if (points.length < 2) return;
  ctx.save();
  ctx.strokeStyle = getComputedStyle(document.documentElement)
    .getPropertyValue("--color-lasso")
    .trim();
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
  ctx.stroke();
  ctx.restore();
}
