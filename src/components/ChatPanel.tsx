import { useEffect, useRef, useState } from "react";
import { useStore, uid } from "../state/store";
import { sendChat, ProviderError } from "../lib/ai/dispatch";
import { parseAIResponse, drawActionsToElements } from "../lib/ai/parseResponse";
import { hasKeyFor } from "../lib/storage";
import { providerPresets } from "../lib/ai/providers";
import type { ChatMessage } from "../types";
import { ImageIcon, SendIcon, SparkleIcon, CloseIcon } from "./icons";

export function ChatPanel() {
  const {
    config,
    messages,
    isStreaming,
    addMessage,
    setStreaming,
    openSettings,
    clearBoard,
  } = useStore();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  /* auto-scroll on new messages */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, isStreaming]);

  const noKey = !hasKeyFor(config.provider, config);

  const send = async () => {
    const text = input.trim();
    if (!text || isStreaming) return;
    if (noKey) {
      openSettings();
      return;
    }

    const snapshot =
      (window as unknown as { __chalkaiSnapshot?: () => string | null }).__chalkaiSnapshot?.() ??
      null;

    const userMsg: ChatMessage = {
      id: uid(),
      role: "user",
      text,
      imageDataUrl: snapshot ?? undefined,
      timestamp: Date.now(),
    };
    addMessage(userMsg);
    setInput("");

    const placeholder: ChatMessage = {
      id: uid(),
      role: "assistant",
      text: "",
      timestamp: Date.now(),
    };
    addMessage(placeholder);

    setStreaming(true);
    let full = "";
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      await sendChat({
        provider: config.provider,
        model: config.model,
        apiKey: config.apiKeys[config.provider],
        baseUrlOverride: config.opencodeBaseUrl,
        messages: [
          ...messages,
          userMsg,
        ],
        signal: ctrl.signal,
        onDelta: (delta) => {
          full += delta;
          useStore.getState().updateMessage(placeholder.id, { text: full });
        },
      });
      const parsed = parseAIResponse(full);
      const els = drawActionsToElements(parsed.draw);
      useStore.getState().updateMessage(placeholder.id, {
        text: parsed.text,
        drawActions: parsed.draw,
      });
      if (els.length > 0) {
        useStore.getState().addElements(els);
      }
    } catch (err) {
      const msg =
        err instanceof ProviderError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Request failed.";
      useStore.getState().updateMessage(placeholder.id, {
        text: msg,
        error: true,
      });
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  const stop = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  const clearAi = () => clearBoard("ai");

  return (
    <section className="chat" aria-label="Chat with tutor">
      <div className="chat__head">
        <div className="chat__head-left">
          <SparkleIcon size={14} />
          <h2 className="chat__title">Tutor</h2>
        </div>
        <div className="chat__head-right">
          <span className="chat__model">
            {providerPresets[config.provider].label} · {config.model}
          </span>
          <button
            type="button"
            className="hallmark-button hallmark-button--ghost"
            onClick={clearAi}
            title="Remove everything the AI drew on the board"
          >
            Clear AI
          </button>
        </div>
      </div>

      <div className="chat__scroll" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="chat__empty">
            <h3 className="chat__empty-title">What are you working on?</h3>
            <p className="chat__empty-body">
              Draw a problem on the board, then ask. The tutor sees what you
              draw and can sketch steps back.
            </p>
            {noKey ? (
              <button
                type="button"
                className="hallmark-button hallmark-button--primary"
                onClick={openSettings}
              >
                Add an API key to start
              </button>
            ) : (
              <div className="chat__suggestions">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className="chat__suggestion"
                    onClick={() => setInput(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <ul className="chat__list">
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
          </ul>
        )}
      </div>

      <form
        className="chat__composer"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <div className="chat__composer-meta">
          <ImageIcon size={12} />
          <span>board snapshot attached on send</span>
        </div>
        <div className="chat__composer-row">
          <textarea
            className="chat__input"
            placeholder={
              noKey
                ? "Add an API key in Settings…"
                : "Ask about what's on the board…"
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            rows={2}
            disabled={isStreaming}
          />
          {isStreaming ? (
            <button
              type="button"
              className="hallmark-button hallmark-button--primary"
              onClick={stop}
              aria-label="Stop generating"
            >
              <CloseIcon size={14} />
              Stop
            </button>
          ) : (
            <button
              type="submit"
              className="hallmark-button hallmark-button--accent"
              disabled={!input.trim()}
              aria-label="Send"
            >
              <SendIcon size={16} />
              Send
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

const SUGGESTIONS = [
  "Help me factor this polynomial",
  "Walk me through the next step",
  "What did I do wrong here?",
  "Can you label the parts of this diagram?",
];

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const isError = message.error;
  return (
    <li
      className={`bubble ${isUser ? "bubble--user" : "bubble--ai"} ${isError ? "bubble--error" : ""}`}
    >
      {!isUser && (
        <div className="bubble__avatar" aria-hidden="true">
          <SparkleIcon size={12} />
        </div>
      )}
      <div className="bubble__body">
        {message.imageDataUrl && (
          <img
            className="bubble__image"
            src={message.imageDataUrl}
            alt="board snapshot"
          />
        )}
        {message.text ? (
          <BubbleText text={message.text} />
        ) : (
          !isUser && (
            <span className="bubble__typing" aria-label="typing">
              <span />
              <span />
              <span />
            </span>
          )
        )}
        {message.drawActions && message.drawActions.length > 0 && (
          <div className="bubble__actions-tag">
            ✎ drew {message.drawActions.length} thing
            {message.drawActions.length === 1 ? "" : "s"} on the board
          </div>
        )}
      </div>
    </li>
  );
}

function BubbleText({ text }: { text: string }) {
  /* keep it simple: render paragraphs separated by blank lines,
   * inline code with backticks, bold with **x** */
  const paragraphs = text.split(/\n{2,}/);
  return (
    <div className="bubble__text">
      {paragraphs.map((p, i) => (
        <p key={i}>{renderInline(p)}</p>
      ))}
    </div>
  );
}

function renderInline(s: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(s)) !== null) {
    if (m.index > last) parts.push(s.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("`")) {
      parts.push(<code key={i++}>{tok.slice(1, -1)}</code>);
    } else {
      parts.push(<strong key={i++}>{tok.slice(2, -2)}</strong>);
    }
    last = m.index + tok.length;
  }
  if (last < s.length) parts.push(s.slice(last));
  return parts;
}
