# ChalkAI

A brutalist-soft whiteboard + AI tutor for students. Draw a problem, ask
a question, and the tutor can both **see** what you drew and **draw on**
your board to walk you through the next step.

```
+-----------------------------+---------------------+
| pen · eraser · lasso · text |  Tutor              |
|                             |  ─────              |
|                             |  user: how do I     |
|       whiteboard            |       solve this?   |
|       (rough.js)            |  ┌──── board ────┐  |
|                             |  │   [snapshot]  │  |
|                             |  └───────────────┘  |
|                             |  tutor: try...      |
|                             |  ✎ drew 2 things    |
|                             |                     |
|                             |  [ask a question…]  |
+-----------------------------+---------------------+
   Claude Code · DeepSeek · OpenCode Go (model dropdown)
```

## Run

```bash
npm install
npm run dev
```

Then open http://localhost:8000. Click the gear in the top bar to add an
API key.

## Use

1. **Pick a tool** on the left rail — pen, eraser, lasso, or text.
2. **Draw** on the board. (Pen is selected by default.)
3. **Pick a model** in the top bar. Claude Code, DeepSeek, or OpenCode Go
   — each has its own API key.
4. **Type a question** in the chat on the right. The current board
   snapshot is attached automatically.
5. The tutor replies with text **and** draws on your board in the
   terracotta accent color. The "Clear AI" button removes everything the
   AI drew without touching your own strokes.

### Keyboard

- `P` pen · `E` eraser · `L` lasso · `T` text
- `⌘/Ctrl-Z` undo
- `Esc` close modal

## Providers

| Provider       | Base URL                       | Models                                                 |
| -------------- | ------------------------------ | ------------------------------------------------------ |
| Claude Code    | `https://api.anthropic.com`    | Opus 4.8, Sonnet 4.6 (1M ctx), Haiku 4.5               |
| DeepSeek       | `https://api.deepseek.com`     | Chat (V3), Reasoner (R1) — *text only*                 |
| OpenCode Go    | `https://api.opencode.ai/v1`*  | M3, Kimi K2.6, GLM 4.6, Qwen 3                         |

\* Configurable in Settings.

### CORS

Most LLM APIs expect to be called from a server. This app calls them
directly from the browser. **Anthropic supports direct browser access**
(`anthropic-dangerous-direct-browser-access` header). **DeepSeek and
OpenCode Go** generally work too, but if you see a CORS error in the
console, you may need a small proxy.

The system prompt asks the model to end every reply with a JSON block of
drawing commands. If the model can't draw, it returns `{"draw":[]}`.

## Architecture

```
src/
├── main.tsx                 entry
├── App.tsx                  app shell
├── types.ts                 shared types (BoardElement, ChatMessage, …)
├── styles/
│   ├── tokens.css           OKLCH palette + fonts + spacing
│   ├── global.css           reset + primitives
│   └── app.css              component styles
├── state/
│   └── store.ts             zustand store
├── lib/
│   ├── storage.ts           localStorage (api keys, prefs)
│   ├── canvas/
│   │   ├── render.ts        rough.js + 2D rendering
│   │   └── coords.ts        client→canvas mapping
│   └── ai/
│       ├── providers.ts     provider configs
│       ├── systemPrompt.ts  the system prompt
│       ├── parseResponse.ts JSON draw-block parser
│       └── dispatch.ts      fetch + SSE streaming
└── components/
    ├── TopBar.tsx
    ├── ModelSwitcher.tsx
    ├── SettingsModal.tsx
    ├── ToolRail.tsx
    ├── Whiteboard.tsx       canvas + drawing
    ├── ChatPanel.tsx        messages + composer
    └── icons.tsx            inline SVG icons
```

### Board model

The board is a logical `1200 × 800` canvas. The `<canvas>` element is
scaled by CSS to fit its container. Mouse coordinates are translated
back to the logical system before storing. This means the AI draws in
the same coordinate system regardless of the user's screen size.

Elements are stored as a flat array of typed unions:

- `stroke` — freehand pen path
- `text` — text label
- `rect` — outline rectangle (with optional fill)
- `arrow` — line + arrowhead
- `circle` — outline circle (with optional fill)

Each element has a `source: "user" | "ai"`. The "Clear AI" button
filters by source.

### AI tool format

The model is prompted to end its reply with a JSON block:

```json
{
  "draw": [
    { "action": "text", "x": 100, "y": 100, "text": "step 1", "size": 24 },
    { "action": "arrow", "from": [100, 200], "to": [200, 300], "color": "#d65a3e" }
  ]
}
```

The client parses the last `{"draw": ...}` block in the response (in a
code fence or raw), converts it to `BoardElement[]`, and appends to the
board with `source: "ai"`.

## Stack

- React 18 + TypeScript + Vite 5
- zustand (state)
- roughjs (hand-drawn strokes/shapes)
- Bricolage Grotesque + Inter + JetBrains Mono (Google Fonts)

No backend. No external services except the three LLM providers and
Google Fonts.

## Design notes

- **brutalist-soft** — heavy borders (2-3px), warm cream paper, dark
  warm ink, terracotta accent. Slight 2-4px radii on small elements
  (buttons, inputs), sharp corners on panels.
- **No italic headers** — all display type is upright.
- **No invented metrics, logos, or testimonials.**
- **All colors via tokens** — every color in the app references
  `var(--color-*)` from `tokens.css`.
- **Mobile layout** — the two-pane workbench collapses to a vertical
  stack (tool rail as a horizontal strip, canvas, chat) below 900px.
