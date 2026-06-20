import { useState } from "react";
import { useStore } from "../state/store";
import { providerPresets } from "../lib/ai/providers";
import { CloseIcon } from "./icons";
import type { ProviderId } from "../types";

export function SettingsModal() {
  const {
    config,
    setApiKey,
    setOpencodeBaseUrl,
    closeSettings,
  } = useStore();

  const [opencodeUrl, setOpencodeUrlLocal] = useState(config.opencodeBaseUrl);
  const [keys, setKeys] = useState<Record<ProviderId, string>>({
    anthropic: config.apiKeys.anthropic,
    deepseek: config.apiKeys.deepseek,
    opencode: config.apiKeys.opencode,
  });
  const [reveal, setReveal] = useState<Record<ProviderId, boolean>>({
    anthropic: false,
    deepseek: false,
    opencode: false,
  });

  const handleSave = () => {
    setApiKey("anthropic", keys.anthropic.trim());
    setApiKey("deepseek", keys.deepseek.trim());
    setApiKey("opencode", keys.opencode.trim());
    setOpencodeBaseUrl(opencodeUrl.trim() || "https://api.opencode.ai/v1");
    closeSettings();
  };

  const handleClear = () => {
    setKeys({ anthropic: "", deepseek: "", opencode: "" });
    setApiKey("anthropic", "");
    setApiKey("deepseek", "");
    setApiKey("opencode", "");
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSettings();
      }}
      role="presentation"
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        <header className="modal__head">
          <h2 id="settings-title" className="modal__title">
            Settings
          </h2>
          <button
            type="button"
            className="hallmark-button hallmark-button--ghost hallmark-button--icon"
            onClick={closeSettings}
            aria-label="Close"
          >
            <CloseIcon size={18} />
          </button>
        </header>

        <div className="modal__body">
          <p className="modal__notice">
            API keys are stored locally in your browser. They are sent directly
            to the provider's API and are never sent to any other server.
          </p>

          <section className="settings-section">
            <h3 className="settings-section__title">Providers</h3>

            {Object.values(providerPresets).map((p) => (
                <div key={p.id} className="field">
                  <div className="field__head">
                    <label className="hallmark-label" htmlFor={`key-${p.id}`}>
                      {p.label} API key
                    </label>
                    <a
                      className="field__link"
                      href={p.docs}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      get key ↗
                    </a>
                  </div>
                  <div className="field__input-wrap">
                    <input
                      id={`key-${p.id}`}
                      type={reveal[p.id] ? "text" : "password"}
                      className="hallmark-input"
                      value={keys[p.id]}
                      onChange={(e) =>
                        setKeys((k) => ({ ...k, [p.id]: e.target.value }))
                      }
                      placeholder="paste key here"
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <button
                      type="button"
                      className="field__reveal"
                      onClick={() =>
                        setReveal((r) => ({ ...r, [p.id]: !r[p.id] }))
                      }
                      aria-label={reveal[p.id] ? "Hide" : "Show"}
                    >
                      {reveal[p.id] ? "hide" : "show"}
                    </button>
                  </div>
                  <p className="field__hint">
                    Endpoint: <code>{p.baseUrl}</code>
                  </p>
                </div>
              ))}
          </section>

          <section className="settings-section">
            <h3 className="settings-section__title">OpenCode Go</h3>
            <div className="field">
              <label className="hallmark-label" htmlFor="opencode-url">
                Base URL
              </label>
              <input
                id="opencode-url"
                type="url"
                className="hallmark-input"
                value={opencodeUrl}
                onChange={(e) => setOpencodeUrlLocal(e.target.value)}
                placeholder="https://api.opencode.ai/v1"
                spellCheck={false}
              />
              <p className="field__hint">
                OpenAI-compatible endpoint. Change if your gateway uses a
                different URL.
              </p>
            </div>
          </section>
        </div>

        <footer className="modal__foot">
          <button
            type="button"
            className="hallmark-button"
            onClick={handleClear}
          >
            Clear all
          </button>
          <div className="modal__foot-right">
            <button
              type="button"
              className="hallmark-button"
              onClick={closeSettings}
            >
              Cancel
            </button>
            <button
              type="button"
              className="hallmark-button hallmark-button--primary"
              onClick={handleSave}
            >
              Save
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
