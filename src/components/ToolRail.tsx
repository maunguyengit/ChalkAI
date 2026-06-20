import { useStore } from "../state/store";
import { PenIcon, EraserIcon, LassoIcon, TextIcon, UndoIcon, TrashIcon } from "./icons";
import type { Tool } from "../types";

const tools: Array<{ id: Tool; label: string; icon: typeof PenIcon; shortcut: string }> = [
  { id: "pen", label: "Pen", icon: PenIcon, shortcut: "P" },
  { id: "eraser", label: "Eraser", icon: EraserIcon, shortcut: "E" },
  { id: "lasso", label: "Lasso", icon: LassoIcon, shortcut: "L" },
  { id: "text", label: "Text", icon: TextIcon, shortcut: "T" },
];

const swatches = ["#1f1d1a", "#d65a3e", "#4a7d6e", "#f3c14a", "#8c5a3e", "#3a4f7a"];

export function ToolRail() {
  const {
    selectedTool,
    setTool,
    penColor,
    setPenColor,
    penWidth,
    setPenWidth,
    undo,
    clearBoard,
  } = useStore();

  return (
    <aside className="tool-rail" aria-label="Tools">
      <div className="tool-rail__group">
        {tools.map(({ id, label, icon: Icon, shortcut }) => (
          <button
            key={id}
            type="button"
            className={`tool-btn ${selectedTool === id ? "is-active" : ""}`}
            onClick={() => setTool(id)}
            aria-label={label}
            aria-pressed={selectedTool === id}
            title={`${label}  (${shortcut})`}
          >
            <Icon size={20} />
          </button>
        ))}
      </div>

      <div className="tool-rail__divider" aria-hidden="true" />

      <div className="tool-rail__group">
        <div className="tool-rail__swatches" role="radiogroup" aria-label="Pen color">
          {swatches.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={penColor === c}
              aria-label={`Color ${c}`}
              className={`swatch ${penColor === c ? "is-active" : ""}`}
              style={{ background: c }}
              onClick={() => setPenColor(c)}
            />
          ))}
        </div>
        <div className="tool-rail__width">
          <input
            type="range"
            min={1}
            max={12}
            step={1}
            value={penWidth}
            onChange={(e) => setPenWidth(Number(e.target.value))}
            aria-label="Pen width"
          />
          <span className="tool-rail__width-value">{penWidth}px</span>
        </div>
      </div>

      <div className="tool-rail__divider" aria-hidden="true" />

      <div className="tool-rail__group">
        <button
          type="button"
          className="tool-btn"
          onClick={undo}
          aria-label="Undo"
          title="Undo (⌘Z)"
        >
          <UndoIcon size={20} />
        </button>
        <button
          type="button"
          className="tool-btn tool-btn--danger"
          onClick={() => {
            if (confirm("Clear the entire board?")) clearBoard();
          }}
          aria-label="Clear all"
          title="Clear all"
        >
          <TrashIcon size={20} />
        </button>
      </div>
    </aside>
  );
}
