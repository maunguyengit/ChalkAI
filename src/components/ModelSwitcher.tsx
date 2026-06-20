import { useEffect, useRef } from "react";
import { useStore } from "../state/store";
import { providerPresets } from "../lib/ai/providers";
import { ChevronDownIcon, SparkleIcon } from "./icons";

export function ModelSwitcher() {
  const { config, setProvider, setModel, modelMenuOpen, toggleModelMenu, closeModelMenu } =
    useStore();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!modelMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        closeModelMenu();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModelMenu();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [modelMenuOpen, closeModelMenu]);

  const activeProvider = providerPresets[config.provider];
  const activeModel = activeProvider.models.find((m) => m.id === config.model);

  return (
    <div className="model-switcher" ref={ref}>
      <button
        type="button"
        className="model-switcher__trigger"
        onClick={toggleModelMenu}
        aria-haspopup="menu"
        aria-expanded={modelMenuOpen}
        aria-label="Choose model"
      >
        <SparkleIcon size={14} />
        <span className="model-switcher__provider">{activeProvider.label}</span>
        <span className="model-switcher__divider" aria-hidden="true">
          /
        </span>
        <span className="model-switcher__model">
          {activeModel?.label ?? config.model}
        </span>
        {activeModel?.vision && (
          <span className="model-switcher__badge" title="Supports image input">
            vision
          </span>
        )}
        <ChevronDownIcon size={14} />
      </button>

      {modelMenuOpen && (
        <div className="model-switcher__menu" role="menu">
          {Object.values(providerPresets).map((p) => (
              <div key={p.id} className="model-switcher__group">
                <div className="model-switcher__group-label">{p.label}</div>
                {p.models.map((m) => {
                  const isActive = p.id === config.provider && m.id === config.model;
                  return (
                    <button
                      key={`${p.id}:${m.id}`}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isActive}
                      className={`model-switcher__item ${isActive ? "is-active" : ""}`}
                      onClick={() => {
                        if (p.id !== config.provider) setProvider(p.id);
                        setModel(m.id);
                      }}
                    >
                      <span className="model-switcher__item-name">{m.label}</span>
                      {m.vision && (
                        <span className="model-switcher__item-badge">vision</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
