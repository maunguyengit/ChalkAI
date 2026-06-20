import { useStore } from "../state/store";
import { ModelSwitcher } from "./ModelSwitcher";
import { SettingsIcon } from "./icons";

export function TopBar() {
  const openSettings = useStore((s) => s.openSettings);
  const messages = useStore((s) => s.messages);
  const isStreaming = useStore((s) => s.isStreaming);

  return (
    <header className="top-bar" role="banner">
      <div className="top-bar__brand">
        <div className="top-bar__logo" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="28" height="28">
            <rect
              x="2"
              y="2"
              width="28"
              height="28"
              fill="var(--color-paper-2)"
              stroke="var(--color-paper)"
              strokeWidth="2.5"
            />
            <path
              d="M 8 22 L 14 10 L 18 18 L 24 8"
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h1 className="top-bar__title">
          Chalk<span className="top-bar__title-accent">AI</span>
        </h1>
        <span className="top-bar__tagline" aria-hidden="true">
          draw · learn
        </span>
      </div>

      <div className="top-bar__center">
        <ModelSwitcher />
      </div>

      <div className="top-bar__right">
        <span
          className={`status-pill ${isStreaming ? "is-busy" : messages.length > 0 ? "is-ready" : "is-idle"}`}
          role="status"
          aria-live="polite"
        >
          <span className="status-pill__dot" aria-hidden="true" />
          {isStreaming ? "Thinking" : messages.length > 0 ? "Ready" : "Idle"}
        </span>
        <button
          type="button"
          className="hallmark-button hallmark-button--ghost hallmark-button--icon"
          onClick={openSettings}
          aria-label="Open settings"
        >
          <SettingsIcon size={20} />
        </button>
      </div>
    </header>
  );
}
